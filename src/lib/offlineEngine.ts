import { ALL_QUESTIONS } from '../data/questions';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import { BRAIN_TEASERS, FLASHCARDS } from '../data/flashcardsAndTeasers';
import {
  DISEASE_SUBJECTIVE_BANK,
  getSubjectiveTemplateForModule,
} from '../data/subjectiveTemplates';
import {
  AssignmentGradingResult,
  BrainTeaser,
  ExamPaper,
  Flashcard,
  ObjectiveQuestion,
  RubricCriterion,
  StudyRecommendation,
  SubjectiveAssignment,
  SubjectiveExamQuestion,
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
  'give', 'given', 'gives', 'patient', 'patients', 'management', 'clinical', 'assessment', 'plan',
  'family', 'medicine', 'care', 'appropriate', 'including', 'identify', 'identifies', 'explain',
  'explains', 'list', 'lists', 'describe', 'describes', 'outline', 'outlines', 'state', 'states',
  'discuss', 'based', 'within', 'during', 'over', 'more', 'cites', 'cite', 'addresses', 'address',
  'checks', 'check', 'ensures', 'ensure', 'initiates', 'initiate', 'starts', 'start',
]);

const CLINICAL_SYNONYMS: Record<string, string[]> = {
  hypertension: ['bp', 'blood pressure', 'antihypertensive', 'amlodipine', 'lisinopril', 'losartan', 'thiazide', 'nifedipine', 'labetalol', 'hydralazine', 'nicardipine'],
  diabetes: ['glucose', 'hba1c', 'hyperglycaemia', 'hyperglycemia', 'insulin', 'metformin', 'dka', 'ketones', 'fpg', 'dextrose'],
  genogram: ['pedigree', '3-generation', 'three generation', 'three-generation', 'index patient', 'proband', 'household', 'symbol', 'double square', 'double circle'],
  asthma: ['bronchodilator', 'salbutamol', 'ipratropium', 'saba', 'ics', 'inhaled corticosteroid', 'pefr', 'spirometry', 'wheeze', 'hydrocortisone', 'magnesium sulfate'],
  malaria: ['artemether', 'lumefantrine', 'artesunate', 'rdt', 'parasitaemia', 'plasmodium', 'cerebral malaria', 'falciparum'],
  tuberculosis: ['hrze', 'rifampicin', 'isoniazid', 'ethambutol', 'pyrazinamide', 'sputum', 'genexpert', 'afb'],
  counselling: ['counsel', 'counselling', 'counseling', 'educate', 'education', 'adherence', 'lifestyle', 'diet', 'follow-up', 'followup'],
  referral: ['specialist', 'secondary', 'tertiary', 'sbar', 'consultant', 'hospital', 'escalate', 'transfer'],
  contraception: ['ecp', 'levonorgestrel', 'iud', 'cu-iud', 'implant', 'birth spacing', 'family planning'],
  safety: ['red flag', 'red flags', 'warning signs', 'return', 'emergency', 'deterioration'],
  antibiotic: ['antibiotics', 'amoxicillin', 'ceftriaxone', 'azithromycin', 'doxycycline', 'metronidazole', 'ciprofloxacin', 'penicillin', 'ampicillin', 'gentamicin', 'meropenem', 'co-amoxiclav'],
  fluid: ['normal saline', '0.9% nacl', 'nacl', 'ringer', 'rehydration', 'ors', 'resomal', 'resuscitation', 'dehydration', 'crystalloid'],
  uterotonic: ['oxytocin', 'ergometrine', 'misoprostol', 'tranexamic acid', 'txa', 'bimanual', 'massage', 'atony'],
  palliative: ['morphine', 'hydromorphone', 'opioid', 'lactulose', 'paracentesis', 'hospice', 'bereavement', 'fica', 'spiritual'],
  spikes: ['setting', 'perception', 'invitation', 'knowledge', 'empathy', 'strategy', 'summary', 'collusion'],
  eclampsia: ['magnesium sulfate', 'mgso4', 'pritchard', 'zuspan', 'calcium gluconate', 'patellar', 'clonus'],
  obstruction: ['caesarean', 'c-section', 'bandl', 'moulding', 'caput', 'partograph', 'action line', 'catheter'],
  abcde: ['airway', 'breathing', 'circulation', 'disability', 'exposure', 'suction', 'jaw thrust', 'cervical spine', 'chest tube', 'thoracostomy'],
  anaphylaxis: ['adrenaline', 'epinephrine', 'stridor', 'urticaria', 'biphasic', 'hydrocortisone', 'chlorphenamine'],
  hypoglycaemia: ['hypoglycemia', '10% dextrose', 'dextrose', 'glucose'],
  kwashiorkor: ['sam', 'severe acute malnutrition', 'f-75', 'f75', 'oedema', 'edema', 'muac', 'resomal'],
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasTermWithBoundary(normalizedText: string, term: string): boolean {
  const clean = term.trim().toLowerCase();
  if (!clean) return false;
  const startBoundary = /^[a-z0-9]/.test(clean) ? '\\b' : '';
  const endBoundary = /[a-z0-9]$/.test(clean) ? '\\b' : '';
  const re = new RegExp(`${startBoundary}${escapeRegExp(clean)}${endBoundary}`, 'i');
  return re.test(normalizedText);
}

function findTermMatchIndex(normalizedText: string, term: string): number {
  const clean = term.trim().toLowerCase();
  if (!clean) return -1;
  const startBoundary = /^[a-z0-9]/.test(clean) ? '\\b' : '';
  const endBoundary = /[a-z0-9]$/.test(clean) ? '\\b' : '';
  const re = new RegExp(`${startBoundary}${escapeRegExp(clean)}${endBoundary}`, 'i');
  const m = re.exec(normalizedText);
  return m ? m.index : -1;
}

const NEGATION_CONTEXT_RE =
  /\b(no|not|never|avoid|avoiding|avoided|contraindicated|contraindication|stop|stopping|stopped|withhold|withholding|without|do\s+not|don't|must\s+not|should\s+not|refrain|omit)\b/i;

function isNegatedAt(normalizedText: string, matchIndex: number): boolean {
  if (matchIndex < 0) return false;
  const prefix = normalizedText.slice(Math.max(0, matchIndex - 42), matchIndex);
  // Ignore negation from an earlier sentence
  const lastSentenceBreak = Math.max(prefix.lastIndexOf('.'), prefix.lastIndexOf('\n'), prefix.lastIndexOf(';'));
  const localPrefix = lastSentenceBreak >= 0 ? prefix.slice(lastSentenceBreak + 1) : prefix;
  return NEGATION_CONTEXT_RE.test(localPrefix);
}

function tokenizeClinical(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9./\-+% ]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[.\-]+|[.\-]+$/g, ''))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function expandClinicalToken(token: string): string[] {
  const expanded = new Set<string>([token]);
  for (const [root, syns] of Object.entries(CLINICAL_SYNONYMS)) {
    if (token === root || syns.some((s) => s === token)) {
      expanded.add(root);
      syns.forEach((s) => expanded.add(s));
    }
  }
  return Array.from(expanded);
}

/**
 * Splits a student's submission into numbered question sections when numbered markers
 * (e.g., "1.", "Q1:", "Question 2)", "(3)") are present.
 */
function parseNumberedSections(text: string): {
  hasNumberedStructure: boolean;
  sections: Record<number, string>;
} {
  const sections: Record<number, string> = {};
  const lines = text.split(/\r?\n/);
  let currentQ: number | null = null;
  const headerRegex = /^\s*(?:question\s*|task\s*|part\s*|q\s*)?\(?([1-9])\)?\s*[.):\-]\s*(.*)$/i;

  for (const line of lines) {
    const match = line.match(headerRegex);
    if (match) {
      const qNum = Number(match[1]);
      if (qNum >= 1 && qNum <= 9) {
        currentQ = qNum;
        const remainder = (match[2] || '').trim();
        sections[qNum] = sections[qNum]
          ? `${sections[qNum]}\n${remainder}`.trim()
          : remainder;
        continue;
      }
    }
    if (currentQ !== null) {
      sections[currentQ] = sections[currentQ]
        ? `${sections[currentQ]}\n${line}`.trim()
        : line.trim();
    }
  }

  // Fallback for inline "1. ... 2. ... 3. ..." on a single line
  if (Object.keys(sections).length === 0) {
    const inlineMatches = Array.from(text.matchAll(/(?:^|\s)(?:q(?:uestion)?\s*)?([1-9])[.)]\s+/gi));
    if (inlineMatches.length >= 1) {
      for (let i = 0; i < inlineMatches.length; i++) {
        const m = inlineMatches[i];
        const qNum = Number(m[1]);
        const start = (m.index ?? 0) + m[0].length;
        const end = i + 1 < inlineMatches.length ? (inlineMatches[i + 1].index ?? text.length) : text.length;
        const chunk = text.slice(start, end).trim();
        if (chunk) {
          sections[qNum] = sections[qNum] ? `${sections[qNum]} ${chunk}` : chunk;
        }
      }
    }
  }

  const numberedKeys = Object.keys(sections).map(Number);
  return {
    hasNumberedStructure: numberedKeys.length >= 1,
    sections,
  };
}

function extractCheckpoints(criterion: RubricCriterion): string[] {
  if (criterion.keyPoints && criterion.keyPoints.length > 0) {
    return criterion.keyPoints.map((k) => k.trim()).filter(Boolean);
  }
  const rawClauses = criterion.guidance
    .split(/[;+]+|,\s+(?![^()]*\))/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);
  return rawClauses.length > 0 ? rawClauses : [criterion.guidance || criterion.criterion];
}

function evaluateCheckpoint(checkpoint: string, normalizedCandidate: string): {
  matched: boolean;
  negatedError: boolean;
  matchedTerms: string[];
} {
  const tokens = tokenizeClinical(checkpoint);
  if (tokens.length === 0) {
    return { matched: false, negatedError: false, matchedTerms: [] };
  }

  // Extract explicit clinical numbers/dosages/percentages if present (e.g., 25%, 50%, 10%, 0.5, 14, 3.0)
  const numericTokens = tokens.filter((t) => /^\d/.test(t));
  const wordTokens = tokens.filter((t) => !/^\d/.test(t) && t.length >= 3);
  const checkTokens = wordTokens.length > 0 ? wordTokens : tokens;

  let hits = 0;
  let negatedHits = 0;
  const matchedTerms: string[] = [];

  for (const tok of checkTokens) {
    const variants = expandClinicalToken(tok);
    let foundIdx = -1;
    let matchedWord = tok;

    for (const v of variants) {
      const idx = findTermMatchIndex(normalizedCandidate, v);
      if (idx >= 0) {
        foundIdx = idx;
        matchedWord = v;
        break;
      }
    }

    if (foundIdx >= 0) {
      if (isNegatedAt(normalizedCandidate, foundIdx) && !/\b(avoid|never|contraindicated|stop|without|not)\b/i.test(checkpoint)) {
        negatedHits += 1;
      } else {
        hits += 1;
        if (matchedTerms.length < 3) matchedTerms.push(matchedWord);
      }
    }
  }

  // Also credit matched numeric values (e.g., 25%, 50%, 20-25%, 100, 0.1)
  for (const numTok of numericTokens) {
    if (hasTermWithBoundary(normalizedCandidate, numTok)) {
      hits += 0.75;
    }
  }

  const requiredHits =
    checkTokens.length <= 2
      ? checkTokens.length
      : Math.max(2, Math.ceil(checkTokens.length * 0.42));

  const isNegatedError = negatedHits > 0 && hits < requiredHits;
  return {
    matched: hits >= requiredHits,
    negatedError: isNegatedError,
    matchedTerms,
  };
}

function detectTrapErrors(avoidErrors: string[] | undefined, normalizedTarget: string): string[] {
  if (!avoidErrors || avoidErrors.length === 0 || !normalizedTarget.trim()) return [];
  const triggered: string[] = [];

  for (const trap of avoidErrors) {
    const trapTokens = tokenizeClinical(trap).filter((t) => t.length >= 3);
    if (trapTokens.length === 0) continue;

    let trapHits = 0;
    let trapFirstIdx = -1;

    for (const tok of trapTokens) {
      const idx = findTermMatchIndex(normalizedTarget, tok);
      if (idx >= 0) {
        trapHits += 1;
        if (trapFirstIdx < 0 || idx < trapFirstIdx) {
          trapFirstIdx = idx;
        }
      }
    }

    const isSafelyNegated =
      trapFirstIdx >= 0 && isNegatedAt(normalizedTarget, trapFirstIdx);

    const needed = trapTokens.length <= 2 ? trapTokens.length : Math.ceil(trapTokens.length * 0.65);
    if (trapHits >= needed && !isSafelyNegated) {
      triggered.push(trap);
    }
  }

  return triggered;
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
  const normalizedFull = combinedText.toLowerCase();
  const totalWords = combinedText.split(/\s+/).filter(Boolean).length;

  const rubric: RubricCriterion[] =
    input.rubric.length > 0
      ? input.rubric
      : [
          {
            questionNumber: 1,
            criterion: 'Clinical Assessment, Management & Holistic Family Care',
            maxMarks: input.maxMarks,
            guidance: input.modelAnswer || input.questionPrompt,
          },
        ];

  const hasVisualOnlyEvidence =
    combinedText.length < 40 && visualAttachmentNotes.length > 0;

  const { hasNumberedStructure, sections } = parseNumberedSections(combinedText);

  const strengths: string[] = [];
  const missedPoints: string[] = [];
  const falseClaims: string[] = [];
  const skippedQuestions: string[] = [];

  const criteriaBreakdown = rubric.map((item, idx) => {
    const qNum = item.questionNumber ?? idx + 1;
    const checkpoints = extractCheckpoints(item);

    // If the student numbered answers (e.g. "1. ... 2. ..."), bind Question N strictly to section N
    // so answering Q1/Q2 never leaks marks into skipped Q3/Q4.
    const sectionText = hasNumberedStructure ? (sections[qNum] || '').trim() : combinedText;
    const targetWords = sectionText.split(/\s+/).filter(Boolean).length;
    const normalizedTarget = sectionText.toLowerCase();

    if (hasVisualOnlyEvidence) {
      const provisional = Math.min(Math.round((item.maxMarks * 0.5) * 2) / 2, item.maxMarks);
      missedPoints.push(`${item.criterion}: verify all steps against the Marking Scheme (${item.guidance})`);
      return {
        criterion: item.criterion,
        marksAwarded: provisional,
        maxMarks: item.maxMarks,
        comment: `Provisional offline cap (50%) for visual/scanned upload (${visualAttachmentNotes.join(', ')}). Offline mode cannot read handwriting/diagrams directly; verify all ${checkpoints.length} steps: ${checkpoints.join('; ')}.`,
      };
    }

    if (totalWords < 4 || (hasNumberedStructure && targetWords < 2)) {
      const skipLabel = `${item.criterion}: skipped (0/${item.maxMarks} marks).`;
      skippedQuestions.push(skipLabel);
      missedPoints.push(`${item.criterion}: ${checkpoints.join('; ')}`);
      return {
        criterion: item.criterion,
        marksAwarded: 0,
        maxMarks: item.maxMarks,
        comment: `Skipped — 0/${item.maxMarks} marks. Required steps: ${checkpoints.join('; ')}`,
      };
    }

    let solvedCount = 0;
    const solvedDescriptions: string[] = [];
    const missedSteps: string[] = [];
    const negatedErrors: string[] = [];

    for (const cp of checkpoints) {
      const res = evaluateCheckpoint(cp, normalizedTarget);
      if (res.matched) {
        solvedCount += 1;
        solvedDescriptions.push(cp);
      } else {
        missedSteps.push(cp);
        if (res.negatedError) {
          negatedErrors.push(`Contradicted/negated required step: "${cp}"`);
        }
      }
    }

    const trapErrors = detectTrapErrors(item.avoidErrors, normalizedTarget);
    const allErrorsForCriterion = [
      ...negatedErrors,
      ...trapErrors.map((t) => `Incorrect/unsafe assertion matching "${t}"`),
    ];

    for (const errText of allErrorsForCriterion) {
      falseClaims.push(`${item.criterion} — ${errText}. Correct standard: ${item.guidance}`);
    }

    // Strict proportional scoring against total checkpoints (ZERO 1.15x boost, ZERO 10-token cap)
    const checkpointRatio = checkpoints.length > 0 ? solvedCount / checkpoints.length : 0;
    let rawMarks = item.maxMarks * checkpointRatio;

    // Deduct 0.5–1.0 mark per false/unsafe claim so wrong facts actively reduce the score
    if (allErrorsForCriterion.length > 0) {
      const penaltyPerError = Math.max(0.5, Math.min(1, Math.round((item.maxMarks * 0.2) * 2) / 2));
      rawMarks = Math.max(0, rawMarks - allErrorsForCriterion.length * penaltyPerError);
    }

    let marksAwarded = Math.min(Math.max(Math.round(rawMarks * 2) / 2, 0), item.maxMarks);

    // Hard 100% guard: never award full marks if any step was missed or any false claim occurred
    if ((missedSteps.length > 0 || allErrorsForCriterion.length > 0) && marksAwarded >= item.maxMarks) {
      marksAwarded = Math.max(0, item.maxMarks - 0.5);
    }

    if (solvedCount === 0 && allErrorsForCriterion.length === 0) {
      skippedQuestions.push(`${item.criterion}: no required steps addressed (0/${item.maxMarks} marks).`);
    }

    if (solvedCount > 0) {
      strengths.push(
        `${item.criterion} (${marksAwarded}/${item.maxMarks}): covered ${solvedCount}/${checkpoints.length} step${checkpoints.length === 1 ? '' : 's'}.`
      );
    }

    if (missedSteps.length > 0) {
      missedPoints.push(`${item.criterion} — Missed step(s): ${missedSteps.join(' | ')}`);
    }

    const parts: string[] = [
      `Earned ${marksAwarded}/${item.maxMarks} marks (${solvedCount}/${checkpoints.length} marking-scheme steps).`,
    ];
    if (missedSteps.length > 0) {
      parts.push(`Skipped/missed: ${missedSteps.join('; ')}.`);
    }
    if (allErrorsForCriterion.length > 0) {
      parts.push(`False/unsafe claim penalty: ${allErrorsForCriterion.join('; ')}.`);
    }

    return {
      criterion: item.criterion,
      marksAwarded,
      maxMarks: item.maxMarks,
      comment: parts.join(' '),
    };
  });

  const rubricSumMax = criteriaBreakdown.reduce((s, c) => s + c.maxMarks, 0) || input.maxMarks;
  let totalScore = Math.min(
    Math.max(
      Math.round(criteriaBreakdown.reduce((s, c) => s + c.marksAwarded, 0) * 2) / 2,
      0
    ),
    rubricSumMax
  );

  // Global 100% safety guard
  if (
    totalScore >= rubricSumMax &&
    (skippedQuestions.length > 0 || falseClaims.length > 0 || missedPoints.length > 0 || hasVisualOnlyEvidence)
  ) {
    totalScore = Math.max(0, rubricSumMax - 0.5);
  }

  const percentage = Math.round((totalScore / rubricSumMax) * 100);
  const passed = percentage >= 50;

  // Build instructive factor-based summary remark
  const summaryParts: string[] = [];
  if (hasVisualOnlyEvidence) {
    summaryParts.push(
      `Offline mode logged your visual/scanned upload (${visualAttachmentNotes.join(', ')}) with a provisional 50% cap (${totalScore}/${rubricSumMax}) because handwritten/image content requires online AI vision to read directly.`
    );
  } else {
    summaryParts.push(
      `Scored ${totalScore}/${rubricSumMax} (${percentage}% — ${passed ? 'PASS' : 'NEEDS REVIEW'}).`
    );
    if (skippedQuestions.length > 0) {
      summaryParts.push(
        `${skippedQuestions.length} section${skippedQuestions.length === 1 ? ' was' : 's were'} skipped or had 0 matched steps.`
      );
    }
    if (missedPoints.length > 0 && skippedQuestions.length === 0) {
      summaryParts.push(
        `Partial steps were omitted in ${missedPoints.length} rubric section${missedPoints.length === 1 ? '' : 's'}.`
      );
    }
    if (falseClaims.length > 0) {
      summaryParts.push(
        `Detected ${falseClaims.length} false or unsafe clinical claim${falseClaims.length === 1 ? '' : 's'} (marks deducted with corrections below).`
      );
    }
    if (skippedQuestions.length === 0 && missedPoints.length === 0 && falseClaims.length === 0) {
      summaryParts.push('All required marking-scheme steps were accurately addressed with zero unsafe errors.');
    }
  }

  // Silence unused variable lint if normalizedFull was helpful for future diagnostics
  void normalizedFull;

  return {
    score: totalScore,
    maxMarks: rubricSumMax,
    percentage,
    passed,
    overallFeedback: summaryParts.join(' '),
    criteriaBreakdown,
    strengths:
      strengths.length > 0
        ? strengths.slice(0, 6)
        : ['No valid marking-scheme checkpoints were satisfied in this submission.'],
    missedPoints:
      missedPoints.length > 0
        ? missedPoints.slice(0, 8)
        : [],
    ...(falseClaims.length > 0 ? { falseClaims: falseClaims.slice(0, 8) } : {}),
    ...(skippedQuestions.length > 0 ? { skippedQuestions: skippedQuestions.slice(0, 8) } : {}),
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

export function scrambleQuestionOptions(
  base: ObjectiveQuestion,
  overrideId?: string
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
    ...(overrideId ? { id: overrideId } : {}),
    options,
    correctIndex: newCorrectIndex,
    wrongExplanations,
  };
}

export function scrambleBrainTeaserOptions(bt: BrainTeaser): BrainTeaser {
  const indices = shuffleWithMap([0, 1, 2, 3]);
  const options = indices.map((i) => bt.options[i]) as [string, string, string, string];
  const newCorrectIndex = indices.indexOf(bt.correctIndex) as 0 | 1 | 2 | 3;
  const wrongExplanations: Record<number, string> = {};
  indices.forEach((origIdx, newIdx) => {
    if (newIdx !== newCorrectIndex) {
      wrongExplanations[newIdx] =
        bt.wrongExplanations[origIdx] ||
        `Option ${['A', 'B', 'C', 'D'][newIdx]} is not the right clinical trap resolution.`;
    }
  });

  return {
    ...bt,
    options,
    correctIndex: newCorrectIndex,
    wrongExplanations,
  };
}

function createPermutedQuestion(
  base: ObjectiveQuestion,
  uidSuffix: string
): ObjectiveQuestion {
  return scrambleQuestionOptions(base, `offline-q-${base.moduleId}-${Date.now()}-${uidSuffix}`);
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

export function generateCustomBoardExamOffline(excludeExamTitles: string[] = []): ExamPaper {
  const objectiveQuestions = shuffleWithMap(ALL_QUESTIONS)
    .slice(0, 20)
    .map((q, idx) => createPermutedQuestion(q, `ex-${idx}-${Math.random().toString(36).slice(2, 5)}`));

  // Pick 2 distinct disease templates from different modules for Paper II MEQs
  const excludedSet = new Set(excludeExamTitles.map((s) => s.toLowerCase()));
  const shuffledBank = shuffleWithMap(DISEASE_SUBJECTIVE_BANK);
  const pickedTemplates: typeof DISEASE_SUBJECTIVE_BANK = [];
  const usedModules = new Set<string>();

  for (const tpl of shuffledBank) {
    if (pickedTemplates.length >= 2) break;
    if (!usedModules.has(tpl.moduleId) && !excludedSet.has(tpl.title.toLowerCase())) {
      pickedTemplates.push(tpl);
      usedModules.add(tpl.moduleId);
    }
  }
  while (pickedTemplates.length < 2 && shuffledBank.length > pickedTemplates.length) {
    const next = shuffledBank.find((t) => !pickedTemplates.includes(t));
    if (!next) break;
    pickedTemplates.push(next);
  }

  const subjectiveQuestions: SubjectiveExamQuestion[] = pickedTemplates.map((tpl, idx) => ({
    id: `custom-meq-${tpl.moduleId}-${Date.now()}-${idx}`,
    moduleId: tpl.moduleId,
    title: `MEQ ${idx + 1}: ${tpl.diseaseTag}`,
    maxMarks: tpl.maxMarks,
    scenario: tpl.clinicalScenario,
    prompt: tpl.prompt,
    rubric: tpl.rubric,
    modelAnswer: tpl.modelAnswer,
  }));

  const diseaseNames = pickedTemplates.map((t) => t.diseaseTag).join(' & ');
  return {
    id: `exam-custom-${Date.now()}`,
    title: `Generated Board Mock — ${diseaseNames}`,
    yearLabel: 'Auto-Generated Mock',
    boardBody: 'Faculty of Family Medicine · Custom Simulation',
    description: `Fresh combined exam following official board format: 20 mixed Paper I MCQs (75% weight) and 2 disease-varied Paper II MEQs (${diseaseNames}, 25% weight) with full marking schemes.`,
    durationMinutes: 60,
    passMarkPercent: 50,
    objectiveQuestions,
    subjectiveQuestions,
  };
}

export function generateStudyItemsOffline(params: {
  moduleId: string;
  moduleTitle: string;
  subtopic?: string;
  assignmentType?: string;
  excludeTitles?: string[];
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

    if (!isMixed && results.length < count) {
      const fcQs = buildModuleQuizFromFlashcards(
        params.moduleId,
        params.subtopic || '',
        Math.min(count - results.length, 4)
      );
      results.push(...fcQs);
    }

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

  // kind === 'assignment' — pull distinct disease template modeled on the original preamble + marking scheme format
  const mod = getModuleById(params.moduleId);
  const format = (params.assignmentType || 'Modified Essay (MEQ)') as SubjectiveAssignment['type'];
  const tpl = getSubjectiveTemplateForModule(mod.id, format, params.excludeTitles || []);

  if (tpl) {
    const isDuplicateTitle = (params.excludeTitles || []).some(
      (t) => t.trim().toLowerCase() === tpl.title.trim().toLowerCase()
    );
    // If all module templates were already generated once, pick a fresh disease from a related module
    // OR add a distinct variant suffix so the learner keeps seeing varied cases
    const id = `offline-assign-${mod.id}-${Date.now()}`;
    const assignment: SubjectiveAssignment = {
      id,
      moduleId: tpl.moduleId,
      title: isDuplicateTitle ? `${tpl.title} (Variant Case)` : tpl.title,
      type: format || tpl.defaultType,
      curriculumRef: tpl.curriculumRef,
      estimatedMinutes: tpl.estimatedMinutes,
      maxMarks: tpl.maxMarks,
      clinicalScenario: tpl.clinicalScenario,
      prompt: tpl.prompt,
      rubric: tpl.rubric,
      modelAnswer: tpl.modelAnswer,
    };
    return { items: [assignment] };
  }

  // Fallback for unexpected moduleId
  const topicFocus = params.subtopic || mod.subtopics[0] || mod.title;
  const skillFocus = mod.clinicalSkills[0] || 'Focused physical examination & care coordination';
  const fallbackAssignment: SubjectiveAssignment = {
    id: `offline-assign-${mod.id}-${Date.now()}`,
    moduleId: mod.id,
    title: `${format}: ${mod.shortTitle} — ${topicFocus.slice(0, 50)}`,
    type: format,
    curriculumRef: `${mod.code} ${mod.title}`,
    estimatedMinutes: 30,
    maxMarks: 20,
    clinicalScenario: `A 44-year-old patient presents to your district Family Medicine clinic with an acute complication involving ${topicFocus}. Vital signs show mild distress and the accompanying relative asks about immediate stabilization and long-term household care.`,
    prompt: `1. List your prioritized diagnosis, top differentials, and red flags to exclude. (4 marks)\n2. Specify targeted history, examination (${skillFocus}), and essential investigations. (6 marks)\n3. Outline definitive first-line management with safe dosing and contraindications. (6 marks)\n4. Formulate a family-centred counselling, safety-netting, and follow-up plan. (4 marks)`,
    rubric: [
      {
        questionNumber: 1,
        criterion: 'Q1: Differential Diagnosis & Red-Flag Exclusion',
        maxMarks: 4,
        guidance: `Prioritizes primary ${mod.shortTitle} diagnosis and rules out acute life threats.`,
        keyPoints: [
          `Identifies primary diagnosis within ${topicFocus}`,
          'Excludes urgent life-threatening red-flag differentials',
        ],
        avoidErrors: ['ignore red flags or unstable vitals'],
      },
      {
        questionNumber: 2,
        criterion: 'Q2: Focused Assessment, Skill & Investigations',
        maxMarks: 6,
        guidance: `Applies ${skillFocus} and orders targeted baseline investigations.`,
        keyPoints: [
          `Performs focused examination including ${skillFocus}`,
          'Orders targeted baseline laboratory/imaging investigations',
        ],
        avoidErrors: ['order untargeted shotgun panels delaying urgent care'],
      },
      {
        questionNumber: 3,
        criterion: 'Q3: Evidence-Based Management & Safe Prescribing',
        maxMarks: 6,
        guidance: 'Initiates guideline first-line therapy with safe dosing and checks contraindications.',
        keyPoints: [
          'Initiates evidence-based first-line pharmacological and non-pharmacological treatment',
          'Checks drug contraindications, renal/hepatic safety, or SBAR referral criteria',
        ],
        avoidErrors: ['prescribe contraindicated medication without safety check'],
      },
      {
        questionNumber: 4,
        criterion: 'Q4: Biopsychosocial Context & Follow-Up',
        maxMarks: 4,
        guidance: 'Engages family support, educates on adherence, and gives clear safety-netting.',
        keyPoints: [
          'Engages family/household support and checks adherence barriers',
          'Gives specific red-flag return precautions and scheduled continuity follow-up',
        ],
        avoidErrors: ['discharge without safety-netting or follow-up'],
      },
    ],
    modelAnswer: `1. Prioritize ${topicFocus} and exclude immediate life threats. 2. Perform focused exam (${skillFocus}) + targeted baseline investigations. 3. Start guideline first-line therapy checking contraindications and referral criteria. 4. Engage family, provide red-flag return safety-netting, and schedule follow-up.`,
  };

  return { items: [fallbackAssignment] };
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
