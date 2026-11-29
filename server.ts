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

      let rubricList: Array<{ criterion: string; maxMarks: number; guidance: string }> = [];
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
        .map((r, i) => `${i + 1}. ${r.criterion} (Max ${r.maxMarks} marks): ${r.guidance}`)
        .join('\n');

      const gradingInstructions = `You are a Senior Examiner for the Faculty of Family Medicine Membership Programme (board certification).
Mark the candidate's subjective submission fairly, rigorously, and constructively against the official curriculum rubric.

ASSIGNMENT / QUESTION: ${questionTitle}
MAXIMUM MARKS: ${maxMarks}
CLINICAL SCENARIO:
${clinicalScenario}

CANDIDATE PROMPT:
${questionPrompt}

OFFICIAL MARKING RUBRIC:
${rubricText || `Total ${maxMarks} marks covering clinical accuracy, diagnostic reasoning, safe management, and holistic family/community context.`}

REFERENCE MODEL ANSWER:
${modelAnswer}

CANDIDATE TYPED RESPONSE:
${typedAnswer || '(No typed text provided; inspect attached document/image files carefully.)'}

${extractedTextBlocks.length > 0 ? `EXTRACTED TEXT FROM UPLOADED DOCUMENTS:\n${extractedTextBlocks.join('\n\n')}` : ''}

Strict Marking Rules:
- Inspect any attached images (handwritten notes, genograms, ECG/clinical plans) and PDFs/Word text thoroughly.
- ZERO-HALLUCINATION CREDIT: Only award marks for concepts the candidate actually wrote or clearly illustrated. Never invent or assume unspoken points. Award 0 marks for blank, off-topic, or clinically dangerous/contraindicated answers on a criterion.
- Award exact marks (in 0.5-mark increments max) per rubric criterion so criteriaBreakdown sums EXACTLY to total score out of ${maxMarks}.
- Set passed = true only if percentage >= 50.
- Highlight genuine clinical strengths, specific missed points or unsafe clinical errors, and summarize the board-standard model answer clearly.`;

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
              overallFeedback: { type: Type.STRING, description: 'Constructive examiner feedback summary.' },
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
                  : 'Evaluated against rubric criterion.',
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
      const boundedScore =
        sanitizedBreakdown.length > 0 && rubricMaxSum === maxMarks
          ? Math.min(Math.max(Math.round(criteriaSum * 2) / 2, 0), maxMarks)
          : Math.min(Math.max(Math.round((Number(graded.score) || 0) * 2) / 2, 0), maxMarks);

      const percentage = Math.round((boundedScore / maxMarks) * 100);

      res.json({
        score: boundedScore,
        maxMarks,
        percentage,
        passed: percentage >= 50,
        overallFeedback: graded.overallFeedback || 'Submission evaluated against Family Medicine Membership criteria.',
        criteriaBreakdown: sanitizedBreakdown,
        strengths: Array.isArray(graded.strengths) ? graded.strengths : [],
        missedPoints: Array.isArray(graded.missedPoints) ? graded.missedPoints : [],
        modelAnswerSummary: graded.modelAnswerSummary || modelAnswer,
        extractedAttachmentSummary:
          graded.extractedAttachmentSummary || (fileNames.length > 0 ? `Evaluated files: ${fileNames.join(', ')}` : undefined),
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
            const correctIndex = Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3);
            const wrongExplanations: Record<number, string> = {};
            if (correctIndex !== 0) wrongExplanations[0] = q.wrongExplanation0 || 'This option does not address the primary clinical priority.';
            if (correctIndex !== 1) wrongExplanations[1] = q.wrongExplanation1 || 'This option is less appropriate for this presentation.';
            if (correctIndex !== 2) wrongExplanations[2] = q.wrongExplanation2 || 'This option does not align with board guidelines.';
            if (correctIndex !== 3) wrongExplanations[3] = q.wrongExplanation3 || 'This option is incorrect for the given findings.';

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
              options: [q.option0, q.option1, q.option2, q.option3] as [string, string, string, string],
              correctIndex,
              wrongExplanations,
              correctExplanation: q.correctExplanation,
              clinicalPearl: q.clinicalPearl || 'Review core guideline algorithms.',
            };
          });

        res.json({ items });
        return;
      } else if (kind === 'assignment') {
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
                  criterion: { type: Type.STRING },
                  maxMarks: { type: Type.INTEGER },
                  guidance: { type: Type.STRING },
                },
              },
            },
            modelAnswer: { type: Type.STRING },
            isValid: { type: Type.BOOLEAN },
          },
        };

        const draftAssignPrompt = `You are a Senior Examiner for the Faculty of Family Medicine Membership Programme.
Create 1 realistic, clinically rigorous subjective assignment for medical trainees.
Module: ${moduleTitle} (id: ${moduleId})
Assignment Format: ${assignmentType} (choose one exact format label from: "Modified Essay (MEQ)", "Longitudinal Case Study", "Family Genogram", "Referral & Care Plan", "Logbook Reflection")
${subtopic ? `Focus Topic: ${subtopic}` : ''}

Requirements (ZERO CLINICAL MISTAKES):
- Rich realistic patient vignette with exact vitals, labs, and family/community context.
- Structured numbered prompt (3–4 clear sub-tasks).
- 3 to 4 rubric criteria whose maxMarks sum EXACTLY to total maxMarks (between 20 and 30).
- Comprehensive, medically accurate modelAnswer aligned with WHO / GCPS / standard guidelines.`;

        const draftRes = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: draftAssignPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: assignSchema,
          },
        });

        const auditAssignPrompt = `Audit this Family Medicine subjective assignment for clinical accuracy, guideline concordance, safe dosing, and arithmetic consistency (verify that rubric criterion maxMarks sum EXACTLY to total maxMarks). Fix any error and set isValid = true.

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
          ? parsed.rubric.map((r: { criterion?: string; maxMarks?: number; guidance?: string }) => ({
              criterion: r.criterion || 'Clinical Assessment & Management',
              maxMarks: Math.max(1, Number(r.maxMarks) || 5),
              guidance: r.guidance || 'Demonstrates safe, evidence-based clinical reasoning.',
            }))
          : [{ criterion: 'Clinical Management', maxMarks: 20, guidance: 'Accurate diagnosis and holistic care plan.' }];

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
