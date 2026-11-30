import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import mammoth from 'mammoth';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max per uploaded document/image
    files: 5,
  },
});

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);

interface UploadedTextResult {
  inlineParts: Array<{ inlineData: { mimeType: string; data: string } }>;
  extractedTextBlocks: string[];
  fileNames: string[];
}

async function processUploadedFiles(files: Express.Multer.File[]): Promise<UploadedTextResult> {
  const inlineParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];
  const extractedTextBlocks: string[] = [];
  const fileNames: string[] = [];

  for (const file of files) {
    const safeName = file.originalname.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
    if (file.buffer.length === 0) {
      throw new Error(`Uploaded file "${safeName}" is empty (0 bytes). Please upload a valid file.`);
    }
    fileNames.push(safeName);
    const ext = path.extname(safeName).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (ALLOWED_IMAGE_MIMES.has(mime) || ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      const normalizedMime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      inlineParts.push({
        inlineData: {
          mimeType: ALLOWED_IMAGE_MIMES.has(mime) ? mime : normalizedMime,
          data: file.buffer.toString('base64'),
        },
      });
    } else if (mime === 'application/pdf' || ext === '.pdf') {
      inlineParts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: file.buffer.toString('base64'),
        },
      });
    } else if (
      ext === '.docx' ||
      mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      try {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        const text = (result.value || '').trim().slice(0, 25000);
        extractedTextBlocks.push(`[Word Document: ${safeName}]\n${text || '(No readable text extracted)'}`);
      } catch {
        extractedTextBlocks.push(`[Word Document: ${safeName}] (Binary Word file uploaded; could not parse XML text cleanly)`);
      }
    } else if (ext === '.doc' || mime === 'application/msword') {
      // Legacy .doc binary: extract readable ASCII/UTF-8 text runs safely
      const rawPrintable = file.buffer
        .toString('utf8')
        .replace(/[^\x20-\x7E\n\r\t]+/g, ' ')
        .replace(/\s{3,}/g, ' ')
        .trim()
        .slice(0, 15000);
      extractedTextBlocks.push(`[Legacy Word Document: ${safeName}]\n${rawPrintable}`);
    } else if (mime.startsWith('text/') || ['.txt', '.md', '.csv', '.rtf'].includes(ext)) {
      extractedTextBlocks.push(`[Text File: ${safeName}]\n${file.buffer.toString('utf8').slice(0, 25000)}`);
    } else {
      throw new Error(`Unsupported file format for "${safeName}". Accepted formats: JPG, PNG, WebP, PDF, DOC, DOCX, TXT.`);
    }
  }

  return { inlineParts, extractedTextBlocks, fileNames };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'familymed-prep' });
  });

  // 1. Automatic Marking for Subjective Assignments & Exam Paper 2 (supports text + images + PDF + Word)
  app.post('/api/grade-subjective', upload.array('files', 5), async (req: Request, res: Response) => {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      const typedAnswer = typeof req.body.typedAnswer === 'string' ? req.body.typedAnswer.trim() : '';
      const questionTitle = typeof req.body.questionTitle === 'string' ? req.body.questionTitle.slice(0, 250) : 'Family Medicine Subjective Case';
      const clinicalScenario = typeof req.body.clinicalScenario === 'string' ? req.body.clinicalScenario.slice(0, 6000) : '';
      const questionPrompt = typeof req.body.questionPrompt === 'string' ? req.body.questionPrompt.slice(0, 4000) : '';
      const modelAnswer = typeof req.body.modelAnswer === 'string' ? req.body.modelAnswer.slice(0, 6000) : '';
      const maxMarks = Math.min(Math.max(Number(req.body.maxMarks) || 20, 1), 200);

      let rubricList: Array<{
        questionNumber?: number;
        criterion: string;
        maxMarks: number;
        guidance: string;
        keyPoints?: string[];
        avoidErrors?: string[];
      }> = [];
      try {
        if (typeof req.body.rubric === 'string') {
          const parsed = JSON.parse(req.body.rubric);
          if (Array.isArray(parsed)) rubricList = parsed.slice(0, 12);
        }
      } catch {
        rubricList = [];
      }

      if (!typedAnswer && files.length === 0) {
        res.status(400).json({ error: 'Please type your clinical response or upload at least one file (JPG, PNG, PDF, Word, or TXT).' });
        return;
      }

      const { inlineParts, extractedTextBlocks, fileNames } = await processUploadedFiles(files);

      const ai = getGeminiClient();

      const rubricText = rubricList
        .map((r, i) => {
          const qNum = r.questionNumber ?? i + 1;
          const kpText =
            Array.isArray(r.keyPoints) && r.keyPoints.length > 0
              ? `\n   Marking-Scheme Steps (all required for full marks):\n   - ${r.keyPoints.join('\n   - ')}`
              : '';
          const avoidText =
            Array.isArray(r.avoidErrors) && r.avoidErrors.length > 0
              ? `\n   False/Unsafe Traps to Penalize if Claimed:\n   - ${r.avoidErrors.join('\n   - ')}`
              : '';
          return `Question/Criterion ${qNum}: ${r.criterion} (Max ${r.maxMarks} marks)\n   Guidance: ${r.guidance}${kpText}${avoidText}`;
        })
        .join('\n\n');

      const gradingInstructions = `You are a Senior Examiner for the Faculty of Family Medicine Membership Programme (board certification).
Mark the candidate's subjective submission STRICTLY, transparently, and constructively against the official marking scheme.

ASSIGNMENT / QUESTION: ${questionTitle}
MAXIMUM MARKS: ${maxMarks}
CLINICAL PREAMBLE / SCENARIO:
${clinicalScenario}

CANDIDATE NUMBERED QUESTIONS:
${questionPrompt}

OFFICIAL MARKING SCHEME:
${rubricText || `Total ${maxMarks} marks covering clinical accuracy, diagnostic reasoning, safe management, and holistic family/community context.`}

REFERENCE MODEL ANSWER:
${modelAnswer}

CANDIDATE TYPED RESPONSE:
${typedAnswer || '(No typed text provided; inspect attached document/image files carefully.)'}

${extractedTextBlocks.length > 0 ? `EXTRACTED TEXT FROM UPLOADED DOCUMENTS:\n${extractedTextBlocks.join('\n\n')}` : ''}

STRICT FACTOR-BASED MARKING RULES (MANDATORY):
1. INSPECT EVERY NUMBERED QUESTION AND EVERY STEP INDIVIDUALLY:
   - Check which questions (Q1, Q2, Q3...) the candidate actually answered vs skipped.
   - If a numbered question is skipped or left unanswered, you MUST award 0 marks for that criterion, state "Skipped Question" in its comment, and add it to skippedQuestions.
2. STEP-BY-STEP PROPORTIONAL CREDIT:
   - Within each answered question, verify each required Marking-Scheme Step (keyPoint). If the candidate solves 2 out of 4 steps, award ~50% of that criterion's marks (rounded to 0.5 marks) — NEVER award full marks when steps are omitted.
3. FALSE / WRONG / UNSAFE CLAIMS PENALTY:
   - If the candidate states something medically false, contradicts a required step (e.g., withholding indicated insulin/antibiotics/adrenaline), or commits any listed False/Unsafe Trap affirmatively (rather than warning to avoid it), DEDUCT 0.5 to 1.0 mark on that criterion (minimum 0), explain clearly WHY it is wrong in falseClaims, and NEVER award full marks on that criterion.
4. ZERO 100% INFLATION GUARD:
   - NEVER award 100% (${maxMarks}/${maxMarks}) unless EVERY numbered question, EVERY required marking-scheme step, and ZERO false/unsafe claims are verified in what the candidate explicitly wrote or illustrated.
5. EDUCATIONAL LEARNING REMARKS:
   - In criteriaBreakdown[i].comment, clearly state how many steps were solved, which steps were skipped/missed, and any false statements corrected.
   - In overallFeedback, summarize total marks earned based on correct answers, skipped questions/steps, and false claims so the student learns exactly how to improve.
   - Set passed = true only if percentage >= 50.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
        ...inlineParts,
        { text: gradingInstructions },
      ];

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER, description: 'Total marks awarded.' },
              maxMarks: { type: Type.NUMBER, description: 'Maximum possible marks.' },
              percentage: { type: Type.NUMBER, description: 'Rounded percentage 0-100.' },
              passed: { type: Type.BOOLEAN, description: 'True if percentage >= 50.' },
              overallFeedback: { type: Type.STRING, description: 'Constructive examiner feedback explaining exact marks, skipped items, and corrections.' },
              criteriaBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    criterion: { type: Type.STRING },
                    marksAwarded: { type: Type.NUMBER },
                    maxMarks: { type: Type.NUMBER },
                    comment: { type: Type.STRING },
                  },
                },
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missedPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              falseClaims: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Any wrong, contradictory, or unsafe claims written by the candidate with brief correction.',
              },
              skippedQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Any numbered questions or sections completely skipped by the candidate.',
              },
              modelAnswerSummary: { type: Type.STRING },
              extractedAttachmentSummary: {
                type: Type.STRING,
                description: 'Brief summary of what was read from uploaded files/images, if any.',
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}')
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const graded = JSON.parse(rawText || '{}');

      const falseClaims: string[] = Array.isArray(graded.falseClaims)
        ? graded.falseClaims.filter((x: unknown) => typeof x === 'string' && x.trim().length > 0).slice(0, 8)
        : [];
      const skippedQuestions: string[] = Array.isArray(graded.skippedQuestions)
        ? graded.skippedQuestions.filter((x: unknown) => typeof x === 'string' && x.trim().length > 0).slice(0, 8)
        : [];
      const missedPoints: string[] = Array.isArray(graded.missedPoints)
        ? graded.missedPoints.filter((x: unknown) => typeof x === 'string' && x.trim().length > 0).slice(0, 8)
        : [];

      // Reconcile criteriaBreakdown deterministically so rubric rows and total score ALWAYS match
      const rawBreakdown: Array<{
        criterion?: string;
        marksAwarded?: number;
        maxMarks?: number;
        comment?: string;
      }> = Array.isArray(graded.criteriaBreakdown) ? graded.criteriaBreakdown : [];

      const sanitizedBreakdown =
        rubricList.length > 0
          ? rubricList.map((r, idx) => {
              const matched =
                rawBreakdown.find(
                  (c) =>
                    typeof c.criterion === 'string' &&
                    c.criterion.trim().toLowerCase() === r.criterion.trim().toLowerCase()
                ) || rawBreakdown[idx];
              const rawAwarded = Number(matched?.marksAwarded);
              const clamped = Number.isFinite(rawAwarded)
                ? Math.min(Math.max(Math.round(rawAwarded * 2) / 2, 0), r.maxMarks)
                : 0;
              return {
                criterion: r.criterion,
                marksAwarded: clamped,
                maxMarks: r.maxMarks,
                comment: typeof matched?.comment === 'string' && matched.comment.trim()
                  ? matched.comment.trim()
                  : `Awarded ${clamped}/${r.maxMarks} marks based on marking-scheme steps.`,
              };
            })
          : rawBreakdown.map((c) => {
              const cMax = Math.max(Number(c.maxMarks) || 1, 1);
              const rawAwarded = Number(c.marksAwarded);
              const clamped = Number.isFinite(rawAwarded)
                ? Math.min(Math.max(Math.round(rawAwarded * 2) / 2, 0), cMax)
                : 0;
              return {
                criterion: String(c.criterion || 'Criterion'),
                marksAwarded: clamped,
                maxMarks: cMax,
                comment: String(c.comment || ''),
              };
            });

      const rubricMaxSum = sanitizedBreakdown.reduce((s, c) => s + c.maxMarks, 0);
      const criteriaSum = sanitizedBreakdown.reduce((s, c) => s + c.marksAwarded, 0);
      let boundedScore =
        sanitizedBreakdown.length > 0 && rubricMaxSum === maxMarks
          ? Math.min(Math.max(Math.round(criteriaSum * 2) / 2, 0), maxMarks)
          : Math.min(Math.max(Math.round((Number(graded.score) || 0) * 2) / 2, 0), maxMarks);

      // Guard against accidental 100% when omissions or false claims were recorded
      if (
        boundedScore >= maxMarks &&
        (falseClaims.length > 0 || skippedQuestions.length > 0 || missedPoints.length > 0)
      ) {
        boundedScore = Math.max(0, maxMarks - 0.5);
      }

      const percentage = Math.round((boundedScore / maxMarks) * 100);

      res.json({
        score: boundedScore,
        maxMarks,
        percentage,
        passed: percentage >= 50,
        overallFeedback: graded.overallFeedback || 'Submission evaluated against Family Medicine Membership marking scheme.',
        criteriaBreakdown: sanitizedBreakdown,
        strengths: Array.isArray(graded.strengths) ? graded.strengths : [],
        missedPoints,
        ...(falseClaims.length > 0 ? { falseClaims } : {}),
        ...(skippedQuestions.length > 0 ? { skippedQuestions } : {}),
        modelAnswerSummary: graded.modelAnswerSummary || modelAnswer,
        ...(graded.extractedAttachmentSummary || fileNames.length > 0
          ? {
              extractedAttachmentSummary:
                graded.extractedAttachmentSummary || `Evaluated files: ${fileNames.join(', ')}`,
            }
          : {}),
        uploadedFileNames: fileNames,
      });
    } catch (error) {
      console.error('Error in /api/grade-subjective:', error);
      const message = error instanceof Error ? error.message : 'Failed to automatically mark submission.';
      res.status(500).json({ error: message });
    }
  });

  // 2. Generate & Clinically Verify Board-Style Objective MCQs, Flashcards, or Subjective Assignments
  app.post('/api/generate-study-items', async (req: Request, res: Response) => {
    try {
      const moduleId = typeof req.body.moduleId === 'string' ? req.body.moduleId.slice(0, 64) : 'adult-med';
      const moduleTitle = typeof req.body.moduleTitle === 'string' ? req.body.moduleTitle.slice(0, 150) : 'Adult Medicine';
      const subtopic = typeof req.body.subtopic === 'string' ? req.body.subtopic.slice(0, 200) : '';
      const assignmentType = typeof req.body.assignmentType === 'string' ? req.body.assignmentType.slice(0, 80) : 'Modified Essay (MEQ)';
      const kind =
        req.body.kind === 'flashcard'
          ? 'flashcard'
          : req.body.kind === 'assignment'
          ? 'assignment'
          : 'question';
      const count = Math.min(Math.max(Number(req.body.count) || 5, 1), 25);

      const ai = getGeminiClient();

      const VALID_MODULE_IDS = [
        'fm-1', 'fm-2', 'adult-med', 'geriatrics', 'urology',
        'general-surgery', 'neurosurgery', 'anaesthesia', 'emergency-trauma',
        'community-health', 'child-health', 'womens-health', 'dermatology',
        'ent', 'ophthalmology', 'mental-health', 'dentistry', 'lab-medicine', 'microbiology',
      ];

      if (kind === 'question') {
        const isMixed = moduleId === 'mixed';
        const generationPrompt = `You are a Chief Examiner for the Faculty of Family Medicine Membership Programme (GCPS / WACP / ABFM standard).
Generate ${count} high-yield Single-Best-Answer (SBA) board-exam multiple choice questions.
${isMixed
  ? `Module Scope: MIXED across all 19 official Family Medicine curriculum modules. Distribute questions across diverse moduleId values from: ${VALID_MODULE_IDS.join(', ')}.`
  : `Module: ${moduleTitle} (exact moduleId: "${moduleId}")`}
${subtopic ? `Focus Subtopic: ${subtopic}` : ''}

Strict Medical Accuracy Requirements (ZERO MISTAKES):
- Every clinical vignette must have unambiguous vital signs, units (mmol/L, mg/kg, mmHg), and patient age/sex.
- Base all diagnoses, thresholds, and first-line drugs strictly on standard evidence-based guidelines (WHO, GCPS/WACP, NICE, AHA/ESC, ADA).
- Provide exactly 4 mutually exclusive options (index 0, 1, 2, 3) with ONE unequivocally best answer at correctIndex (0-3). Do NOT use "all of the above" or "none of the above".
- Double-check drug contraindications (e.g., pregnancy, G6PD, renal failure, severe acute malnutrition) so correctIndex is 100% defensible.
- Provide specific, medically accurate wrongExplanation0..3 explaining why each distractor is wrong for this vignette.
- Provide a clear correctExplanation and a memorable clinicalPearl.`;

        const questionItemSchema = {
          type: Type.OBJECT,
          properties: {
            moduleId: { type: Type.STRING },
            subtopic: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            stem: { type: Type.STRING },
            option0: { type: Type.STRING },
            option1: { type: Type.STRING },
            option2: { type: Type.STRING },
            option3: { type: Type.STRING },
            correctIndex: { type: Type.INTEGER },
            wrongExplanation0: { type: Type.STRING },
            wrongExplanation1: { type: Type.STRING },
            wrongExplanation2: { type: Type.STRING },
            wrongExplanation3: { type: Type.STRING },
            correctExplanation: { type: Type.STRING },
            clinicalPearl: { type: Type.STRING },
            isValid: { type: Type.BOOLEAN },
          },
        };

        const draftResponse = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: generationPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: questionItemSchema,
            },
          },
        });

        const draftJson = (draftResponse.text ?? '[]').trim();

        // Pass 2: Independent Clinical Verification Audit to eliminate medical or indexing mistakes
        const auditPrompt = `You are an independent Senior Medical Board Reviewer auditing draft MCQs before publication to medical students.
Verify EVERY item in the JSON array below for:
1. Clinical & pharmacological accuracy (exact dosages, units, pregnancy/paediatric safety, emergency ABCDE order).
2. Answer key alignment: confirm correctIndex (0..3) points to the SINGLE best answer and matches correctExplanation.
3. No ambiguous/overlapping options: if two options could both be argued right, rewrite the distractor or set isValid = false.
4. Confirm wrongExplanation0..3 accurately explain why each non-correct option is wrong.
5. Ensure moduleId is ${isMixed ? `one of [${VALID_MODULE_IDS.join(', ')}]` : `"${moduleId}"`}.

Fix any subtle errors directly in the returned JSON array, and set isValid = true for verified accurate questions (or false if irredeemably flawed).

DRAFT QUESTIONS JSON:
${draftJson}`;

        const verifiedResponse = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: auditPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: questionItemSchema,
            },
          },
        });

        const parsed = JSON.parse((verifiedResponse.text ?? '[]').trim());
        const items = (Array.isArray(parsed) ? parsed : [])
          .filter((q) => q && q.isValid !== false && q.stem && q.option0 && q.option1 && q.option2 && q.option3)
          .map((q, idx) => {
            const rawCorrect = Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3);
            const rawOpts = [q.option0, q.option1, q.option2, q.option3];
            const rawWrong: Record<number, string> = {
              0: q.wrongExplanation0 || 'This option does not address the primary clinical priority.',
              1: q.wrongExplanation1 || 'This option is less appropriate for this presentation.',
              2: q.wrongExplanation2 || 'This option does not align with board guidelines.',
              3: q.wrongExplanation3 || 'This option is incorrect for the given findings.',
            };

            const order = [0, 1, 2, 3];
            for (let i = order.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [order[i], order[j]] = [order[j], order[i]];
            }

            const options = order.map((origIdx) => rawOpts[origIdx]) as [string, string, string, string];
            const correctIndex = order.indexOf(rawCorrect) as 0 | 1 | 2 | 3;
            const wrongExplanations: Record<number, string> = {};
            order.forEach((origIdx, newIdx) => {
              if (newIdx !== correctIndex) {
                wrongExplanations[newIdx] = rawWrong[origIdx];
              }
            });

            const resolvedModuleId =
              isMixed && VALID_MODULE_IDS.includes(q.moduleId)
                ? q.moduleId
                : isMixed
                ? VALID_MODULE_IDS[idx % VALID_MODULE_IDS.length]
                : moduleId;

            const diff = q.difficulty === 'Board-Hard' || q.difficulty === 'Intermediate' ? q.difficulty : 'Core';
            return {
              id: `ai-q-${resolvedModuleId}-${Date.now()}-${idx}`,
              moduleId: resolvedModuleId,
              subtopic: q.subtopic || subtopic || moduleTitle,
              difficulty: diff,
              sourceTag: 'Verified AI Board Generator',
              stem: q.stem,
              options,
              correctIndex,
              wrongExplanations,
              correctExplanation: q.correctExplanation,
              clinicalPearl: q.clinicalPearl || 'Review core guideline algorithms.',
            };
          });

        res.json({ items });
        return;
      } else if (kind === 'assignment') {
        const excludeTitles = Array.isArray(req.body.excludeTitles)
          ? (req.body.excludeTitles as unknown[]).filter((t): t is string => typeof t === 'string').slice(0, 20)
          : [];
        const assignSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            type: { type: Type.STRING },
            estimatedMinutes: { type: Type.INTEGER },
            maxMarks: { type: Type.INTEGER },
            curriculumRef: { type: Type.STRING },
            clinicalScenario: { type: Type.STRING },
            prompt: { type: Type.STRING },
            rubric: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionNumber: { type: Type.INTEGER },
                  criterion: { type: Type.STRING },
                  maxMarks: { type: Type.INTEGER },
                  guidance: { type: Type.STRING },
                  keyPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  avoidErrors: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
              },
            },
            modelAnswer: { type: Type.STRING },
            isValid: { type: Type.BOOLEAN },
          },
        };

        const draftAssignPrompt = `You are a Senior Examiner for the Faculty of Family Medicine Membership Programme.
Create 1 realistic, clinically rigorous subjective assignment following the exact official Preamble + Numbered Questions + Step-by-Step Marking Scheme pattern.
Module: ${moduleTitle} (id: ${moduleId})
Assignment Format: ${assignmentType} (choose one exact format label from: "Modified Essay (MEQ)", "Longitudinal Case Study", "Family Genogram", "Referral & Care Plan", "Logbook Reflection")
${subtopic ? `Focus Topic: ${subtopic}` : ''}
${excludeTitles.length > 0 ? `DO NOT repeat any of these existing diseases/cases — choose a DIFFERENT realistic disease, patient age, vitals, and clinical twist:\n- ${excludeTitles.join('\n- ')}` : ''}

Requirements (ZERO CLINICAL MISTAKES):
- Preamble (clinicalScenario): Rich realistic patient vignette with exact age, sex, vitals (BP, HR, RR, Temp, SpO2), labs, and family/community context.
- Numbered Prompt (prompt): 3 or 4 clear numbered questions, EACH ending with exact marks in parentheses matching the rubric criterion 1-to-1, e.g.:
  "1. ... (5 marks)\n2. ... (8 marks)\n3. ... (7 marks)"
- Marking Scheme (rubric): 3 to 4 criteria aligned 1-to-1 with questionNumber (1, 2, 3...) whose maxMarks sum EXACTLY to total maxMarks (between 15 and 30).
  - Include 2–4 explicit checkable clinical steps in keyPoints per criterion.
  - Include 1–3 common false/unsafe clinical mistakes in avoidErrors per criterion so automated marking catches unsafe answers.
- Comprehensive, medically accurate modelAnswer numbered 1, 2, 3... matching WHO / GCPS / standard guidelines.`;

        const draftRes = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: draftAssignPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: assignSchema,
          },
        });

        const auditAssignPrompt = `Audit this Family Medicine subjective assignment for clinical accuracy, guideline concordance, safe dosing, 1-to-1 alignment between prompt numbered questions "(X marks)" and rubric questionNumber/maxMarks, explicit keyPoints + avoidErrors, and exact sum of rubric maxMarks. Fix any error and set isValid = true.

DRAFT ASSIGNMENT JSON:
${(draftRes.text ?? '{}').trim()}`;

        const verifiedRes = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: auditAssignPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: assignSchema,
          },
        });

        const parsed = JSON.parse((verifiedRes.text ?? '{}').trim());
        const rubric = Array.isArray(parsed.rubric) && parsed.rubric.length > 0
          ? parsed.rubric.map((r: {
              questionNumber?: number;
              criterion?: string;
              maxMarks?: number;
              guidance?: string;
              keyPoints?: string[];
              avoidErrors?: string[];
            }, idx: number) => ({
              questionNumber: Number(r.questionNumber) || idx + 1,
              criterion: r.criterion || `Q${idx + 1}: Clinical Assessment & Management`,
              maxMarks: Math.max(1, Number(r.maxMarks) || 5),
              guidance: r.guidance || 'Demonstrates safe, evidence-based clinical reasoning.',
              ...(Array.isArray(r.keyPoints) && r.keyPoints.length > 0
                ? { keyPoints: r.keyPoints.filter((k) => typeof k === 'string' && k.trim()).slice(0, 5) }
                : {}),
              ...(Array.isArray(r.avoidErrors) && r.avoidErrors.length > 0
                ? { avoidErrors: r.avoidErrors.filter((k) => typeof k === 'string' && k.trim()).slice(0, 4) }
                : {}),
            }))
          : [{ questionNumber: 1, criterion: 'Q1: Clinical Management', maxMarks: 20, guidance: 'Accurate diagnosis and holistic care plan.' }];

        const sumMarks = rubric.reduce((acc: number, r: { maxMarks: number }) => acc + r.maxMarks, 0);
        const validTypes = [
          'Modified Essay (MEQ)',
          'Longitudinal Case Study',
          'Family Genogram',
          'Referral & Care Plan',
          'Logbook Reflection',
        ];

        const assignment = {
          id: `ai-assign-${moduleId}-${Date.now()}`,
          moduleId,
          title: parsed.title || `${moduleTitle} Clinical Case`,
          type: validTypes.includes(parsed.type) ? parsed.type : 'Modified Essay (MEQ)',
          estimatedMinutes: Math.min(Math.max(Number(parsed.estimatedMinutes) || 30, 15), 60),
          maxMarks: sumMarks,
          curriculumRef: parsed.curriculumRef || moduleTitle,
          clinicalScenario: parsed.clinicalScenario || '',
          prompt: parsed.prompt || '',
          rubric,
          modelAnswer: parsed.modelAnswer || '',
        };

        res.json({ items: [assignment] });
        return;
      } else {
        const prompt = `Generate ${count} high-yield spaced-repetition medical flashcards for Family Medicine Membership exam preparation.
Module: ${moduleTitle} (id: ${moduleId})
${subtopic ? `Focus Subtopic: ${subtopic}` : ''}
Each flashcard must be medically verified (exact doses, units, and guidelines) with a crisp prompt on the front, structured answer on the back, and a clinicalPearl.`;

        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subtopic: { type: Type.STRING },
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  clinicalPearl: { type: Type.STRING },
                },
              },
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '[]').trim());
        const items = (Array.isArray(parsed) ? parsed : []).map((f, idx) => ({
          id: `ai-fc-${moduleId}-${Date.now()}-${idx}`,
          moduleId,
          subtopic: f.subtopic || subtopic || moduleTitle,
          front: f.front,
          back: f.back,
          clinicalPearl: f.clinicalPearl,
          curriculumRef: moduleTitle,
        }));

        res.json({ items });
        return;
      }
    } catch (error) {
      console.error('Error in /api/generate-study-items:', error);
      const message = error instanceof Error ? error.message : 'Failed to generate custom study items.';
      res.status(500).json({ error: message });
    }
  });

  // 3. Personalized AI Study Recommendations based on module performance
  app.post('/api/study-recommendations', async (req: Request, res: Response) => {
    try {
      const summary = typeof req.body.summary === 'string' ? req.body.summary.slice(0, 6000) : '';
      if (!summary) {
        res.status(400).json({ error: 'Performance summary is required.' });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `You are a Family Medicine Membership Academic Coach.
Analyze this medical student's performance across the 19 Family Medicine curriculum modules and return 4 concrete, prioritized study recommendations.

STUDENT PERFORMANCE SUMMARY:
${summary}

Rules:
- Use exact valid moduleId values from the summary (e.g., fm-1, fm-2, adult-med, geriatrics, urology, general-surgery, neurosurgery, anaesthesia, emergency-trauma, community-health, child-health, womens-health, dermatology, ent, ophthalmology, mental-health, dentistry, lab-medicine, microbiology).
- priority must be one of: "high", "medium", "maintain".
- recommendedAction must be one of: "topic-quiz", "flashcards", "assignment", "exam".`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                priority: { type: Type.STRING },
                moduleId: { type: Type.STRING },
                title: { type: Type.STRING },
                reason: { type: Type.STRING },
                recommendedAction: { type: Type.STRING },
                actionLabel: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim());
      const recommendations = (Array.isArray(parsed) ? parsed : []).slice(0, 6).map((r, i) => ({
        id: `rec-${Date.now()}-${i}`,
        priority: r.priority === 'high' || r.priority === 'maintain' ? r.priority : 'medium',
        moduleId: r.moduleId || 'adult-med',
        title: r.title || 'Focus Module Review',
        reason: r.reason || 'Targeted revision recommended based on recent scores.',
        recommendedAction: ['topic-quiz', 'flashcards', 'assignment', 'exam'].includes(r.recommendedAction)
          ? r.recommendedAction
          : 'topic-quiz',
        actionLabel: r.actionLabel || 'Start Topic Drill',
      }));

      res.json({ recommendations });
    } catch (error) {
      console.error('Error in /api/study-recommendations:', error);
      const message = error instanceof Error ? error.message : 'Failed to generate personalized recommendations.';
      res.status(500).json({ error: message });
    }
  });

  // Vite middleware in development; static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use('/FamilyMed-Prep', express.static(distDir));
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FamilyMed Prep server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
