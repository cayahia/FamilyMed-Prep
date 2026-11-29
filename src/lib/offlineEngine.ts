import { ALL_QUESTIONS } from '../data/questions';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import { BRAIN_TEASERS, FLASHCARDS } from '../data/flashcardsAndTeasers';
import {
  AssignmentGradingResult,
  Flashcard,
  ObjectiveQuestion,
  RubricCriterion,
  StudyRecommendation,
  SubjectiveAssignment,
  UserStudyProfile,
} from '../types';

export class ApiValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiValidationError';
  }
}

export async function parseApiJsonResponse(res: Response, fallbackMsg: string): Promise<Record<string, unknown>> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');
  const data = isJson ? ((await res.json().catch(() => ({}))) as Record<string, unknown>) : {};

  if (!res.ok) {
    const errText = typeof data.error === 'string' && data.error.trim() ? data.error.trim() : fallbackMsg;
    if (res.status === 400 && isJson && typeof data.error === 'string') {
      throw new ApiValidationError(errText);
    }
    throw new Error(errText);
  }

  if (!isJson) {
    throw new Error(fallbackMsg);
  }
  return data;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'can', 'will', 'may', 'should', 'could', 'would',
  'such', 'than', 'then', 'when', 'where', 'which', 'while', 'about', 'after', 'before',
  'between', 'each', 'both', 'all', 'any', 'only', 'also', 'must', 'per', 'use', 'using',
  'give', 'given', 'patient', 'patients', 'management', 'clinical', 'assessment', 'plan',
  'family', 'medicine', 'care', 'appropriate', 'including', 'identify', 'explain', 'list',
  'describe', 'outline', 'state', 'discuss', 'based', 'within', 'during', 'over', 'more',
]);

const CLINICAL_SYNONYMS: Record<string, string[]> = {
  hypertension: ['bp', 'blood pressure', 'antihypertensive', 'amlodipine', 'lisinopril', 'losartan', 'thiazide', 'nifedipine'],
  diabetes: ['glucose', 'hba1c', 'hyperglycaemia', 'hyperglycemia', 'insulin', 'metformin', 'dka', 'ketones', 'fpg'],
  genogram: ['pedigree', '3-generation', 'three generation', 'index patient', 'household', 'symbol', 'relationship'],
  asthma: ['bronchodilator', 'salbutamol', 'saba', 'ics', 'inhaled corticosteroid', 'pefr', 'spirometry', 'wheeze'],
  malaria: ['artemether', 'lumefantrine', 'artesunate', 'rdt', 'parasitaemia', 'plasmodium', 'act'],
  tuberculosis: ['tb', 'hrze', 'rifampicin', 'isoniazid', 'ethambutol', 'pyrazinamide', 'sputum', 'genexpert', 'afb'],
  counseling: ['counselling', 'educate', 'education', 'adherence', 'lifestyle', 'diet', 'smoking', 'follow-up', 'followup'],
  referral: ['specialist', 'secondary', 'tertiary', 'sbar', 'consultant', 'hospital', 'escalate'],
  contraception: ['ecp', 'levonorgestrel', 'iud', 'cu-iud', 'implant', 'condom', 'pregnancy'],
  safety: ['red flag', 'red flags', 'warning signs', 'return', 'emergency', 'deterioration'],
  antibiotic: ['amoxicillin', 'ceftriaxone', 'azithromycin', 'doxycycline', 'metronidazole', 'ciprofloxacin', 'penicillin'],
  fluid: ['iv', 'normal saline', 'ringer', 'rehydration', 'ors', 'resuscitation', 'dehydration'],
};

function tokenizeClinical(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9./\-+% ]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[.\-]+|[.\-]+$/g, ''))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function expandClinicalKeywords(rawTokens: string[]): string[] {
  const expanded = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    for (const [root, syns] of Object.entries(CLINICAL_SYNONYMS)) {
      if (token === root || syns.some((s) => s.includes(token) || token.includes(s))) {
        expanded.add(root);
        syns.forEach((s) => expanded.add(s));
      }
    }
  }
  return Array.from(expanded);
}

/**
 * Browser-native .docx XML extractor using Central Directory + DecompressionStream('deflate-raw')
 * so Word uploads grade cleanly 100% offline with zero Node dependencies.
 */
async function extractDocxTextOffline(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder('utf-8', { fatal: false });

  // Locate End of Central Directory (PK\x05\x06)
  let eocdOffset = -1;
  const minStart = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minStart; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) return '';

  const cdCount = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let idx = 0; idx < cdCount && cdOffset + 46 < bytes.length; idx++) {
    if (
      bytes[cdOffset] !== 0x50 ||
      bytes[cdOffset + 1] !== 0x4b ||
      bytes[cdOffset + 2] !== 0x01 ||
      bytes[cdOffset + 3] !== 0x02
    ) {
      break;
    }
    const compressionMethod = view.getUint16(cdOffset + 10, true);
    const compressedSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);

    const fileName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (fileName === 'word/document.xml' && localHeaderOffset + 30 < bytes.length) {
      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compressedSlice = bytes.slice(dataStart, dataStart + compressedSize);

      let xmlText = '';
      if (compressionMethod === 0) {
        xmlText = decoder.decode(compressedSlice);
      } else if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([compressedSlice]).stream().pipeThrough(ds);
        xmlText = await new Response(stream).text();
      }

      if (xmlText) {
        const xmlDoc = new DOMParser().parseFromString(xmlText, 'application/xml');
        const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));
        if (paragraphs.length > 0) {
          return paragraphs
            .map((p) =>
              Array.from(p.getElementsByTagNameNS('*', 't'))
                .map((t) => t.textContent || '')
                .join('')
            )
            .filter(Boolean)
            .join('\n')
            .slice(0, 25000);
        }
        return xmlText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 25000);
      }
    }
  }

  return '';
}

function extractPdfPrintableTextOffline(buffer: ArrayBuffer): string {
  const raw = new TextDecoder('latin1').decode(new Uint8Array(buffer));
  // Extract text literals inside PDF Tj/TJ text operators and readable ASCII chunks
  const literalMatches = Array.from(raw.matchAll(/\(([^()\\]{3,300})\)\s*(?:Tj|'|")/g)).map(
    (m) => m[1]
  );
  if (literalMatches.length >= 3) {
    return literalMatches
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20000);
  }
  const printableRuns = raw
    .replace(/[^\x20-\x7E\n\r]+/g, ' ')
    .replace(/\b(obj|endobj|stream|endstream|xref|trailer|startxref|Filter|FlateDecode|Font|Type|Catalog|Pages)\b/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return printableRuns.slice(0, 12000);
}

async function readImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return null;
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

export interface OfflineGradingInput {
  typedAnswer: string;
  questionTitle: string;
  clinicalScenario: string;
  questionPrompt: string;
  modelAnswer: string;
  maxMarks: number;
  rubric: RubricCriterion[];
  files: File[];
}

export async function gradeSubjectiveOffline(
  input: OfflineGradingInput
): Promise<AssignmentGradingResult & { uploadedFileNames: string[] }> {
  const typed = input.typedAnswer.trim();
  if (!typed && input.files.length === 0) {
    throw new Error(
      'Please type your clinical response or upload at least one file (JPG, PNG, PDF, Word, or TXT).'
    );
  }

  const uploadedFileNames: string[] = [];
  const extractedDocs: string[] = [];
  const visualAttachmentNotes: string[] = [];

  for (const file of input.files.slice(0, 5)) {
    if (file.size === 0) {
      throw new Error(`Uploaded file "${file.name}" is empty (0 bytes). Please upload a valid file.`);
    }
    const safeName = file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
    uploadedFileNames.push(safeName);
    const ext = safeName.includes('.') ? safeName.slice(safeName.lastIndexOf('.')).toLowerCase() : '';
    const mime = (file.type || '').toLowerCase();

    if (mime.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      const dims = await readImageDimensions(file);
      visualAttachmentNotes.push(
        dims
          ? `${safeName} (${dims.width}x${dims.height}px image)`
          : `${safeName} (image file)`
      );
    } else if (mime === 'application/pdf' || ext === '.pdf') {
      const buf = await file.arrayBuffer();
      const extracted = extractPdfPrintableTextOffline(buf);
      if (extracted.length > 40) {
        extractedDocs.push(extracted);
        visualAttachmentNotes.push(`${safeName} (PDF text extracted)`);
      } else {
        visualAttachmentNotes.push(`${safeName} (scanned/vector PDF attached)`);
      }
    } else if (
      ext === '.docx' ||
      mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const buf = await file.arrayBuffer();
      const extracted = await extractDocxTextOffline(buf).catch(() => '');
      if (extracted) {
        extractedDocs.push(extracted);
        visualAttachmentNotes.push(`${safeName} (Word DOCX extracted)`);
      } else {
        visualAttachmentNotes.push(`${safeName} (Word DOCX attached)`);
      }
    } else if (ext === '.doc' || mime === 'application/msword') {
      const buf = await file.arrayBuffer();
      const rawPrintable = new TextDecoder('utf-8', { fatal: false })
        .decode(new Uint8Array(buf))
        .replace(/[^\x20-\x7E\n\r\t]+/g, ' ')
        .replace(/\s{3,}/g, ' ')
        .trim()
        .slice(0, 15000);
      if (rawPrintable) extractedDocs.push(rawPrintable);
      visualAttachmentNotes.push(`${safeName} (Word DOC attached)`);
    } else if (mime.startsWith('text/') || ['.txt', '.md', '.csv', '.rtf'].includes(ext)) {
      const txt = (await file.text()).slice(0, 25000);
      extractedDocs.push(txt);
      visualAttachmentNotes.push(`${safeName} (Text read)`);
    } else {
      throw new Error(
        `Unsupported file format for "${safeName}". Accepted formats: JPG, PNG, WebP, PDF, DOC, DOCX, TXT.`
      );
    }
  }

  const combinedText = [typed, ...extractedDocs].join('\n').trim();
  const normalizedCandidate = combinedText.toLowerCase();
  const candidateTokens = new Set(tokenizeClinical(combinedText));

  const rubric =
    input.rubric.length > 0
      ? input.rubric
      : [
          {
            criterion: 'Clinical Assessment, Management & Holistic Family Care',
            maxMarks: input.maxMarks,
            guidance: input.modelAnswer || input.questionPrompt,
          },
        ];

  const modelSentences = input.modelAnswer
    .split(/[.!?\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  const hasVisualOnlyEvidence =
    combinedText.length < 40 && visualAttachmentNotes.length > 0;

  const strengths: string[] = [];
  const missedPoints: string[] = [];

  const criteriaBreakdown = rubric.map((item) => {
    const baseKeywords = tokenizeClinical(`${item.criterion} ${item.guidance}`);
    // Pull closely aligned modelAnswer keywords for this criterion
    const relatedModelSentences = modelSentences.filter((sent) => {
      const sentTokens = tokenizeClinical(sent);
      return sentTokens.some((t) => baseKeywords.includes(t));
    });
    const criterionTargetTokens = Array.from(
      new Set([
        ...baseKeywords,
        ...relatedModelSentences.flatMap((s) => tokenizeClinical(s)).slice(0, 18),
      ])
    );

    const expandedTargets = expandClinicalKeywords(criterionTargetTokens);
    let hits = 0;
    const matchedTerms: string[] = [];

    for (const term of criterionTargetTokens) {
      const syns = expandClinicalKeywords([term]);
      const matched =
        normalizedCandidate.includes(term) ||
        syns.some((s) => s.length >= 3 && (candidateTokens.has(s) || normalizedCandidate.includes(s)));
      if (matched) {
        hits += 1;
        if (matchedTerms.length < 4) matchedTerms.push(term);
      }
    }

    // Require minimum genuine clinical effort so zero-substance answers get 0
    const wordCount = combinedText.split(/\s+/).filter(Boolean).length;
    let ratio =
      criterionTargetTokens.length > 0 ? hits / Math.min(criterionTargetTokens.length, 10) : 0;

    if (wordCount < 6 && !hasVisualOnlyEvidence) {
      ratio = 0;
    } else if (hasVisualOnlyEvidence) {
      // Visual-only attachment (e.g., handwritten photo or scanned genogram PDF)
      // receives baseline provisional marks with explicit note to review against rubric
      ratio = 0.6;
    } else if (ratio > 0) {
      // Calibrate reward scale fairly for concise bulleted medical answers
      ratio = Math.min(1, ratio * 1.15);
    } else if (expandedTargets.some((t) => candidateTokens.has(t))) {
      ratio = 0.25;
    }

    const rawMarks = item.maxMarks * ratio;
    const marksAwarded = Math.min(Math.max(Math.round(rawMarks * 2) / 2, 0), item.maxMarks);
    const pct = item.maxMarks > 0 ? marksAwarded / item.maxMarks : 0;

    if (pct >= 0.6) {
      strengths.push(
        matchedTerms.length > 0
          ? `${item.criterion}: addressed key concepts (${matchedTerms.join(', ')}).`
          : `${item.criterion}: substantive submission evaluated.`
      );
    } else {
      missedPoints.push(`${item.criterion}: review ${item.guidance}`);
    }

    const comment =
      marksAwarded === 0
        ? `No rubric concepts detected for this section. Expected: ${item.guidance}`
        : hasVisualOnlyEvidence
        ? `Provisional offline credit recorded for uploaded attachment (${visualAttachmentNotes.join(', ')}). Verify all points in guidance: ${item.guidance}`
        : pct >= 0.75
        ? `Strong alignment with examiner rubric (${matchedTerms.join(', ') || 'core clinical points'}).`
        : `Partially addressed (${matchedTerms.join(', ') || 'some relevant concepts'}). Expand on: ${item.guidance}`;

    return {
      criterion: item.criterion,
      marksAwarded,
      maxMarks: item.maxMarks,
      comment,
    };
  });

  const rubricSumMax = criteriaBreakdown.reduce((s, c) => s + c.maxMarks, 0) || input.maxMarks;
  const totalScore = Math.min(
    Math.max(
      Math.round(criteriaBreakdown.reduce((s, c) => s + c.marksAwarded, 0) * 2) / 2,
      0
    ),
    rubricSumMax
  );
  const percentage = Math.round((totalScore / rubricSumMax) * 100);
  const passed = percentage >= 50;

  const overallFeedback = hasVisualOnlyEvidence
    ? `Offline Examiner Mode processed your uploaded file(s) (${visualAttachmentNotes.join(', ')}). Provisional score: ${totalScore}/${rubricSumMax} (${percentage}%). Compare your handwritten/diagram work directly against the rubric and model answer below.`
    : passed
    ? `Solid offline examiner assessment (${totalScore}/${rubricSumMax}, ${percentage}%). Your response captured core Family Medicine diagnostic and management criteria. Review any highlighted missed details below to push toward distinction.`
    : `Offline examiner assessment scored ${totalScore}/${rubricSumMax} (${percentage}%), below the 50% board pass threshold. Review the expected clinical criteria and board model answer below, then resubmit.`;

  return {
    score: totalScore,
    maxMarks: rubricSumMax,
    percentage,
    passed,
    overallFeedback,
    criteriaBreakdown,
    strengths:
      strengths.length > 0
        ? strengths.slice(0, 5)
        : ['Submission captured and logged offline for revision.'],
    missedPoints:
      missedPoints.length > 0
        ? missedPoints.slice(0, 6)
        : ['No major rubric omissions detected by offline marking.'],
    modelAnswerSummary: input.modelAnswer,
    ...(visualAttachmentNotes.length > 0
      ? {
          extractedAttachmentSummary: `Offline attachment handler processed: ${visualAttachmentNotes.join(', ')}`,
        }
      : {}),
    uploadedFileNames,
  };
}

function shuffleWithMap<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createPermutedQuestion(
  base: ObjectiveQuestion,
  uidSuffix: string
): ObjectiveQuestion {
  const indices = shuffleWithMap([0, 1, 2, 3]);
  const options = indices.map((i) => base.options[i]) as [string, string, string, string];
  const newCorrectIndex = indices.indexOf(base.correctIndex) as 0 | 1 | 2 | 3;
  const wrongExplanations: Record<number, string> = {};
  indices.forEach((origIdx, newIdx) => {
    if (newIdx !== newCorrectIndex) {
      wrongExplanations[newIdx] =
        base.wrongExplanations[origIdx] ||
        `Option ${['A', 'B', 'C', 'D'][newIdx]} is less appropriate than the first-line choice.`;
    }
  });

  return {
    ...base,
    id: `offline-q-${base.moduleId}-${Date.now()}-${uidSuffix}`,
    options,
    correctIndex: newCorrectIndex,
    wrongExplanations,
  };
}

function buildModuleQuizFromFlashcards(
  moduleId: string,
  subtopic: string,
  count: number
): ObjectiveQuestion[] {
  const mod = getModuleById(moduleId);
  const modCards = FLASHCARDS.filter((c) => c.moduleId === mod.id);
  const otherCards = FLASHCARDS.filter((c) => c.moduleId !== mod.id);
  const out: ObjectiveQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const card = modCards[i % Math.max(modCards.length, 1)];
    if (card) {
      const distractors = shuffleWithMap(otherCards)
        .slice(0, 3)
        .map((d) => d.back.split('\n')[0].slice(0, 140));
      const correctAns = card.back.split('\n')[0].slice(0, 140);
      const rawOptions: [string, string, string, string] = [
        correctAns,
        distractors[0] || 'Observation alone without targeted intervention',
        distractors[1] || 'Immediate empirical broad-spectrum intravenous therapy without assessment',
        distractors[2] || 'Discharge without safety-netting or scheduled follow-up',
      ];
      const base: ObjectiveQuestion = {
        id: `offline-fcq-${mod.id}-${Date.now()}-${i}`,
        moduleId: mod.id,
        subtopic: subtopic || card.subtopic,
        difficulty: i % 2 === 0 ? 'Core' : 'Intermediate',
        sourceTag: `Offline Drill · ${mod.code}`,
        stem: `Regarding ${mod.shortTitle} (${card.subtopic}): ${card.front}`,
        options: rawOptions,
        correctIndex: 0,
        wrongExplanations: {
          1: 'This option belongs to a different clinical presentation/protocol.',
          2: 'This option does not match the evidence-based Family Medicine protocol for this topic.',
          3: 'This option omits the essential first-line principle required here.',
        },
        correctExplanation: `${card.back} (${card.curriculumRef})`,
        clinicalPearl: card.clinicalPearl,
      };
      out.push(createPermutedQuestion(base, `fc-${i}-${Math.random().toString(36).slice(2, 6)}`));
    }
  }
  return out;
}

export function generateStudyItemsOffline(params: {
  moduleId: string;
  moduleTitle: string;
  subtopic?: string;
  assignmentType?: string;
  kind: 'question' | 'flashcard' | 'assignment';
  count: number;
}): {
  items: Array<ObjectiveQuestion | Flashcard | SubjectiveAssignment>;
} {
  const count = Math.min(Math.max(params.count || 5, 1), 25);

  if (params.kind === 'question') {
    const isMixed = params.moduleId === 'mixed';
    const candidatePool = isMixed
      ? shuffleWithMap(ALL_QUESTIONS)
      : shuffleWithMap(ALL_QUESTIONS.filter((q) => q.moduleId === params.moduleId));

    const results: ObjectiveQuestion[] = [];

    // 1. Add teaser-derived MCQs if matching module or mixed
    const matchingTeasers = shuffleWithMap(
      BRAIN_TEASERS.filter((t) => isMixed || t.moduleId === params.moduleId)
    );
    for (const teaser of matchingTeasers) {
      if (results.length >= count) break;
      if (teaser.options && typeof teaser.correctIndex === 'number' && teaser.options.length === 4) {
        const base: ObjectiveQuestion = {
          id: teaser.id,
          moduleId: teaser.moduleId,
          subtopic: params.subtopic || teaser.title,
          difficulty: 'Board-Hard',
          sourceTag: `Offline Drill · ${teaser.category}`,
          stem: teaser.puzzle,
          options: teaser.options as [string, string, string, string],
          correctIndex: teaser.correctIndex as 0 | 1 | 2 | 3,
          wrongExplanations: teaser.wrongExplanations || {
            0: teaser.explanation,
            1: teaser.explanation,
            2: teaser.explanation,
            3: teaser.explanation,
          },
          correctExplanation: `${teaser.options[teaser.correctIndex]} — ${teaser.explanation}`,
          clinicalPearl: teaser.explanation,
        };
        results.push(
          createPermutedQuestion(base, `bt-${results.length}-${Math.random().toString(36).slice(2, 6)}`)
        );
      }
    }

    // 2. Add flashcard-derived active-recall MCQs for the target module
    if (!isMixed && results.length < count) {
      const fcQs = buildModuleQuizFromFlashcards(
        params.moduleId,
        params.subtopic || '',
        Math.min(count - results.length, 4)
      );
      results.push(...fcQs);
    }

    // 3. Top up with fresh option-permuted variants from the verified clinical question bank
    let idx = 0;
    const pool = candidatePool.length > 0 ? candidatePool : shuffleWithMap(ALL_QUESTIONS);
    while (results.length < count && pool.length > 0) {
      const base = pool[idx % pool.length];
      results.push(
        createPermutedQuestion(base, `${idx}-${Math.random().toString(36).slice(2, 6)}`)
      );
      idx += 1;
    }

    return { items: results.slice(0, count) };
  }

  if (params.kind === 'flashcard') {
    const mod = getModuleById(params.moduleId);
    const seed = Date.now();
    const cards: Flashcard[] = [];
    const subtopics = mod.subtopics.length > 0 ? mod.subtopics : [mod.title];
    const skills = mod.clinicalSkills.length > 0 ? mod.clinicalSkills : [mod.description];

    for (let i = 0; i < count; i++) {
      const sub = subtopics[i % subtopics.length];
      const skill = skills[i % skills.length];
      const existingCard = FLASHCARDS.find(
        (c) => c.moduleId === mod.id && i === 0
      );

      if (i % 2 === 0) {
        cards.push({
          id: `offline-fc-${mod.id}-${seed}-${i}`,
          moduleId: mod.id,
          subtopic: sub.slice(0, 60),
          front: `In ${mod.code} ${mod.shortTitle}, outline the primary-care approach and key clinical checkpoints for: ${sub}`,
          back: `1) Focused history & red-flag exclusion\n2) Targeted examination & essential baseline investigations (${skill})\n3) Evidence-based first-line management + patient education\n4) Clear safety-netting & scheduled follow-up / timely referral.`,
          clinicalPearl:
            existingCard?.clinicalPearl ||
            `Always integrate biopsychosocial context and continuity of care across ${mod.shortTitle} visits.`,
          curriculumRef: `${mod.code} · Offline Board Drill`,
        });
      } else {
        cards.push({
          id: `offline-fc-${mod.id}-${seed}-${i}`,
          moduleId: mod.id,
          subtopic: skill.slice(0, 60),
          front: `What key safety steps and indications apply to the Section 8.0 clinical skill "${skill}" in ${mod.shortTitle}?`,
          back: `• Confirm clinical indication & rule out contraindications\n• Obtain informed consent & prepare sterile/calibrated equipment\n• Perform procedure systematically with patient monitoring\n• Document findings and explain post-procedure warning signs.`,
          clinicalPearl: `Practical competency mastery in ${mod.code} (${mod.rotationWeeks}w rotation) is examined in OSCE & logbooks.`,
          curriculumRef: `${mod.code} Skill #${(i % skills.length) + 1}`,
        });
      }
    }

    return { items: cards };
  }

  // kind === 'assignment'
  const mod = getModuleById(params.moduleId);
  const format = params.assignmentType || 'Modified Essay (MEQ)';
  const topicFocus = params.subtopic || mod.subtopics[0] || mod.title;
  const skillFocus = mod.clinicalSkills[0] || 'Focused physical examination & care coordination';
  const id = `offline-assign-${mod.id}-${Date.now()}`;

  const assignment: SubjectiveAssignment = {
    id,
    moduleId: mod.id,
    title: `${format}: ${mod.shortTitle} — ${topicFocus.slice(0, 55)}`,
    type: format as SubjectiveAssignment['type'],
    curriculumRef: `${mod.code} ${mod.title} (Offline Board Case)`,
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario: `A 44-year-old patient presents to your district Family Medicine outpatient clinic with a complex presentation relating to ${topicFocus} (${mod.title}). Vital signs are stable at triage, and the patient is accompanied by their spouse who expresses concern about long-term household impact, medication affordability, and whether specialist hospital admission is needed.`,
    prompt:
      format === 'Family Genogram'
        ? `1. Describe or upload a 3-generation Family Genogram capturing index patient, household boundaries, and hereditary/psychosocial risk factors. (6 marks)\n2. Outline your focused clinical assessment, red flags to exclude, and essential primary-care investigations (${skillFocus}). (6 marks)\n3. Formulate a holistic biopsychosocial management and family counselling plan. (4 marks)\n4. Specify clear follow-up intervals and specialist referral triggers. (4 marks)`
        : format === 'Referral & Care Plan'
        ? `1. Summarize the key clinical assessment and red-flag differentials from this ${mod.shortTitle} presentation. (4 marks)\n2. Write a structured SBAR-style referral summary and pre-transfer stabilization steps (${skillFocus}). (6 marks)\n3. Design the shared primary-care chronic follow-up and patient/family education plan. (6 marks)\n4. Identify preventive, adherence, and safety-netting strategies. (4 marks)`
        : format === 'Logbook Reflection'
        ? `1. Summarize the clinical encounter, key diagnostic reasoning, and practical competency applied (${skillFocus}). (4 marks)\n2. Critically evaluate what went well and any clinical or communication challenges using a structured reflection model. (6 marks)\n3. Link your management decisions to official evidence-based guidelines for ${topicFocus}. (6 marks)\n4. State 2 concrete personal learning actions for future clinic continuity. (4 marks)`
        : `1. List your top differential diagnoses and immediate red-flag exclusions for this ${mod.shortTitle} case. (4 marks)\n2. Specify targeted history, examination (${skillFocus}), and cost-effective investigations. (6 marks)\n3. Outline definitive first-line pharmacological and non-pharmacological management with safe dosing. (6 marks)\n4. Formulate a family-centred counselling, safety-netting, and follow-up plan. (4 marks)`,
    rubric: [
      {
        criterion: 'Differential Diagnosis & Red-Flag Exclusion',
        maxMarks: 4,
        guidance: `Accurately prioritize likely diagnoses in ${topicFocus} and explicitly rule out acute life-threatening differentials.`,
      },
      {
        criterion: 'Focused Assessment, Skill & Investigations',
        maxMarks: 6,
        guidance: `Integrate targeted clinical examination (${skillFocus}) and rational, cost-effective baseline laboratory/imaging tests.`,
      },
      {
        criterion: 'Evidence-Based Clinical Management & Safe Prescribing',
        maxMarks: 6,
        guidance: `Detail guideline-concordant first-line therapy, contraindications, monitoring, or structured referral/SBAR action.`,
      },
      {
        criterion: 'Biopsychosocial Context, Counselling & Follow-Up',
        maxMarks: 4,
        guidance: `Address family dynamics, adherence, patient education, red-flag return precautions, and continuity follow-up.`,
      },
    ],
    modelAnswer: `1) Clinical Assessment & Red Flags: Prioritize common ${mod.shortTitle} presentations (${topicFocus}) while actively excluding acute red flags (haemodynamic instability, sepsis, acute organ compromise, or pregnancy/drug contraindications).\n2) Investigations & Competency: Perform focused physical examination and relevant ${skillFocus}; order targeted baseline investigations rather than shotgun panels.\n3) Evidence-Based Management: Initiate guideline-concordant first-line therapy tailored to patient comorbidities, renal/hepatic function, and affordability, or prepare an SBAR referral if specialist care is indicated.\n4) Holistic Family Plan: Engage the spouse/household support, provide clear verbal and written safety-netting instructions for urgent return, and schedule continuity follow-up.`,
  };

  return { items: [assignment] };
}

export function generateRecommendationsOffline(profile: UserStudyProfile): StudyRecommendation[] {
  const recs: StudyRecommendation[] = [];

  const weakModules = CURRICULUM_MODULES.map((m) => {
    const st = profile.moduleStats[m.id];
    const pct = st && st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null;
    return { mod: m, st, pct };
  })
    .filter((x) => x.pct !== null && x.pct < 70)
    .sort((a, b) => (a.pct ?? 100) - (b.pct ?? 100));

  for (const w of weakModules.slice(0, 2)) {
    recs.push({
      id: `offline-rec-weak-${w.mod.id}-${Date.now()}`,
      priority: 'high',
      moduleId: w.mod.id,
      title: `Close Mastery Gap in ${w.mod.code} ${w.mod.shortTitle}`,
      reason: `Accuracy is ${w.pct}% (${w.st?.correct}/${w.st?.attempted}). Practice focused MCQs and review missed explanations on ${w.mod.subtopics[0] || w.mod.shortTitle}.`,
      recommendedAction: 'topic-quiz',
      actionLabel: `Drill ${w.mod.shortTitle}`,
    });
  }

  const untouched = CURRICULUM_MODULES.filter((m) => !profile.moduleStats[m.id]?.attempted);
  for (const u of untouched.slice(0, Math.max(0, 3 - recs.length))) {
    recs.push({
      id: `offline-rec-new-${u.id}-${Date.now()}`,
      priority: 'medium',
      moduleId: u.id,
      title: `Baseline Assessment: ${u.code} ${u.shortTitle}`,
      reason: `Not yet tested (${u.rotationWeeks} rotation weeks in syllabus). Take a 10-question diagnostic topic drill.`,
      recommendedAction: 'topic-quiz',
      actionLabel: 'Start Topic Quiz',
    });
  }

  if (profile.assignmentSubmissions.length === 0) {
    recs.push({
      id: `offline-rec-assign-${Date.now()}`,
      priority: 'medium',
      moduleId: 'fm-1',
      title: 'Practice Paper II Subjective Assignment',
      reason: 'Structured MEQs & Family Genograms represent 25% of Membership marks; complete and auto-mark a case.',
      recommendedAction: 'assignment',
      actionLabel: 'Open Assignments',
    });
  } else if (profile.examAttempts.length === 0) {
    recs.push({
      id: `offline-rec-exam-${Date.now()}`,
      priority: 'medium',
      moduleId: 'adult-med',
      title: 'Simulate a Full Combined Board Exam',
      reason: 'Combine Paper I Objective MCQs (75%) and Paper II Subjective MEQs (25%) under timed conditions.',
      recommendedAction: 'exam',
      actionLabel: 'Open The Exams',
    });
  }

  const dueCount = Object.values(profile.flashcardProgress).filter(
    (fp) => new Date(fp.nextReviewAt) <= new Date()
  ).length;
  recs.push({
    id: `offline-rec-fc-${Date.now()}`,
    priority: 'maintain',
    moduleId: 'emergency-trauma',
    title: dueCount > 0 ? `Clear ${dueCount} Due Spaced-Repetition Card${dueCount === 1 ? '' : 's'}` : 'Maintain Active Recall Flashcards',
    reason: 'Daily SM-2 reviews preserve acute care algorithms, drug thresholds, and red-flag criteria offline or online.',
    recommendedAction: 'flashcards',
    actionLabel: 'Review Flashcards',
  });

  return recs.slice(0, 4);
}
