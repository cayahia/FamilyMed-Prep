import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  FileText,
  Image as ImageIcon,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { SUBJECTIVE_ASSIGNMENTS } from '../data/assignments';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import { AssignmentGradingResult, AssignmentSubmission, SubjectiveAssignment } from '../types';
import {
  ApiValidationError,
  generateStudyItemsOffline,
  gradeSubjectiveOffline,
  parseApiJsonResponse,
} from '../lib/offlineEngine';
import { formatReadableError } from '../lib/firebase';

const ACCEPTED_MIME_EXT = '.jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.txt,.md';
const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const ASSIGNMENT_FORMATS = [
  'Modified Essay (MEQ)',
  'Longitudinal Case Study',
  'Family Genogram',
  'Referral & Care Plan',
  'Logbook Reflection',
] as const;

export const AssignmentsView: React.FC = () => {
  const {
    profile,
    recordAssignmentSubmission,
    addCustomAssignments,
    isAppOfflineMode,
  } = useStudy();
  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>(SUBJECTIVE_ASSIGNMENTS[0].id);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showRubric, setShowRubric] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestSubmission, setLatestSubmission] = useState<AssignmentSubmission | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-generate verified subjective assignment state
  const [genModuleId, setGenModuleId] = useState<string>('adult-med');
  const [genFormat, setGenFormat] = useState<(typeof ASSIGNMENT_FORMATS)[number]>('Modified Essay (MEQ)');
  const [generatingAssign, setGeneratingAssign] = useState(false);
  const [genAssignError, setGenAssignError] = useState<string | null>(null);

  const allAssignments = useMemo(
    () => [...profile.customAssignments, ...SUBJECTIVE_ASSIGNMENTS],
    [profile.customAssignments]
  );

  const filteredAssignments = useMemo(() => {
    if (moduleFilter === 'ALL') return allAssignments;
    return allAssignments.filter((a) => a.moduleId === moduleFilter);
  }, [allAssignments, moduleFilter]);

  const activeAssignment: SubjectiveAssignment = useMemo(() => {
    return (
      allAssignments.find((a) => a.id === selectedId) ||
      filteredAssignments[0] ||
      allAssignments[0]
    );
  }, [allAssignments, filteredAssignments, selectedId]);

  const activeModule = getModuleById(activeAssignment.moduleId);

  const assignmentHistory = useMemo(
    () => profile.assignmentSubmissions.filter((s) => s.assignmentId === activeAssignment.id),
    [activeAssignment.id, profile.assignmentSubmissions]
  );

  const handleSelectAssignment = (id: string) => {
    setSelectedId(id);
    setTypedAnswer('');
    setFiles([]);
    setErrorMsg(null);
    setLatestSubmission(null);
  };

  const handleGenerateAssignment = async () => {
    setGeneratingAssign(true);
    setGenAssignError(null);
    try {
      const targetMod = getModuleById(genModuleId);
      const excludeTitles = allAssignments
        .filter((a) => a.moduleId === targetMod.id)
        .map((a) => a.title);
      let created: SubjectiveAssignment[] = [];

      if (isAppOfflineMode) {
        created = generateStudyItemsOffline({
          moduleId: targetMod.id,
          moduleTitle: `${targetMod.code} ${targetMod.title}`,
          subtopic: targetMod.subtopics[0] || '',
          assignmentType: genFormat,
          excludeTitles,
          kind: 'assignment',
          count: 1,
        }).items as SubjectiveAssignment[];
      } else {
        try {
          const res = await fetch('/api/generate-study-items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              moduleId: targetMod.id,
              moduleTitle: `${targetMod.code} ${targetMod.title}`,
              subtopic: targetMod.subtopics[0] || '',
              assignmentType: genFormat,
              excludeTitles,
              kind: 'assignment',
              count: 1,
            }),
          });
          const data = await parseApiJsonResponse(res, 'Could not auto-generate verified assignment.');
          created = Array.isArray(data.items) ? (data.items as SubjectiveAssignment[]) : [];
        } catch (err) {
          if (err instanceof ApiValidationError) {
            throw err;
          }
          created = generateStudyItemsOffline({
            moduleId: targetMod.id,
            moduleTitle: `${targetMod.code} ${targetMod.title}`,
            subtopic: targetMod.subtopics[0] || '',
            assignmentType: genFormat,
            excludeTitles,
            kind: 'assignment',
            count: 1,
          }).items as SubjectiveAssignment[];
        }
      }

      if (created.length === 0) {
        throw new Error('The medical board auditor did not accept the draft assignment. Please retry.');
      }
      await addCustomAssignments(created);
      if (moduleFilter !== 'ALL' && moduleFilter !== targetMod.id) {
        setModuleFilter('ALL');
      }
      handleSelectAssignment(created[0].id);
    } catch (err) {
      setGenAssignError(formatReadableError(err, 'Unable to generate assignment.'));
    } finally {
      setGeneratingAssign(false);
    }
  };

  const handleFilesAdded = (incoming: FileList | null) => {
    if (!incoming) return;
    setErrorMsg(null);
    const next = [...files];
    for (const f of Array.from(incoming)) {
      if (next.length >= MAX_FILES) {
        setErrorMsg(`Maximum ${MAX_FILES} files allowed per submission.`);
        break;
      }
      if (f.size > MAX_FILE_BYTES) {
        setErrorMsg(`"${f.name}" exceeds the 10 MB per-file limit.`);
        continue;
      }
      const already = next.some((ex) => ex.name === f.name && ex.size === f.size);
      if (!already) next.push(f);
    }
    setFiles(next);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedAnswer.trim() && files.length === 0) {
      setErrorMsg('Please type your clinical response or upload at least one file (JPG, PNG, PDF, Word, or TXT).');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      let grading: AssignmentGradingResult;
      let uploadedFileNames: string[] = files.map((f) => f.name);

      if (isAppOfflineMode) {
        const offlineRes = await gradeSubjectiveOffline({
          typedAnswer: typedAnswer.trim(),
          questionTitle: activeAssignment.title,
          clinicalScenario: activeAssignment.clinicalScenario,
          questionPrompt: activeAssignment.prompt,
          modelAnswer: activeAssignment.modelAnswer,
          maxMarks: activeAssignment.maxMarks,
          rubric: activeAssignment.rubric,
          files,
        });
        uploadedFileNames = offlineRes.uploadedFileNames;
        grading = offlineRes;
      } else {
        const formData = new FormData();
        formData.append('typedAnswer', typedAnswer.trim());
        formData.append('questionTitle', activeAssignment.title);
        formData.append('clinicalScenario', activeAssignment.clinicalScenario);
        formData.append('questionPrompt', activeAssignment.prompt);
        formData.append('modelAnswer', activeAssignment.modelAnswer);
        formData.append('maxMarks', String(activeAssignment.maxMarks));
        formData.append('rubric', JSON.stringify(activeAssignment.rubric));
        for (const f of files) {
          formData.append('files', f);
        }

        try {
          const res = await fetch('/api/grade-subjective', {
            method: 'POST',
            body: formData,
          });

          const data = await parseApiJsonResponse(res, 'Automatic marking failed. Please try again.');

          uploadedFileNames = Array.isArray(data.uploadedFileNames)
            ? (data.uploadedFileNames as string[])
            : files.map((f) => f.name);
          grading = {
            score: Number(data.score) || 0,
            maxMarks: Number(data.maxMarks) || activeAssignment.maxMarks,
            percentage: Number(data.percentage) || 0,
            passed: Boolean(data.passed),
            overallFeedback: typeof data.overallFeedback === 'string' ? data.overallFeedback : '',
            criteriaBreakdown: Array.isArray(data.criteriaBreakdown) ? data.criteriaBreakdown : [],
            strengths: Array.isArray(data.strengths) ? data.strengths : [],
            missedPoints: Array.isArray(data.missedPoints) ? data.missedPoints : [],
            ...(Array.isArray(data.falseClaims) && data.falseClaims.length > 0
              ? { falseClaims: data.falseClaims.map(String) }
              : {}),
            ...(Array.isArray(data.skippedQuestions) && data.skippedQuestions.length > 0
              ? { skippedQuestions: data.skippedQuestions.map(String) }
              : {}),
            modelAnswerSummary:
              typeof data.modelAnswerSummary === 'string' && data.modelAnswerSummary
                ? data.modelAnswerSummary
                : activeAssignment.modelAnswer,
            ...(data.extractedAttachmentSummary
              ? { extractedAttachmentSummary: String(data.extractedAttachmentSummary) }
              : {}),
          };
        } catch (err) {
          if (err instanceof ApiValidationError) {
            throw err;
          }
          const offlineRes = await gradeSubjectiveOffline({
            typedAnswer: typedAnswer.trim(),
            questionTitle: activeAssignment.title,
            clinicalScenario: activeAssignment.clinicalScenario,
            questionPrompt: activeAssignment.prompt,
            modelAnswer: activeAssignment.modelAnswer,
            maxMarks: activeAssignment.maxMarks,
            rubric: activeAssignment.rubric,
            files,
          });
          uploadedFileNames = offlineRes.uploadedFileNames;
          grading = offlineRes;
        }
      }

      const submission: AssignmentSubmission = {
        id: `assign-${Date.now()}`,
        assignmentId: activeAssignment.id,
        assignmentTitle: activeAssignment.title,
        moduleId: activeAssignment.moduleId,
        typedAnswer: typedAnswer.trim(),
        uploadedFileNames,
        submittedAt: new Date().toISOString(),
        grading,
      };

      await recordAssignmentSubmission(submission);
      setLatestSubmission(submission);
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Unable to grade assignment.'));
    } finally {
      setSubmitting(false);
    }
  };

  const displayedResult = latestSubmission || assignmentHistory[0] || null;

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Subjective Clinical Assignments
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Type your answers or attach files (JPG, PNG, PDF, DOC/DOCX, TXT) for step-by-step rubric marking.
          </p>
        </div>

        <div className="shrink-0">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            aria-label="Filter assignments by module"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Curriculum Modules ({allAssignments.length})</option>
            {CURRICULUM_MODULES.filter((m) =>
              allAssignments.some((a) => a.moduleId === m.id)
            ).map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} {m.shortTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Compact Auto-Generate Subjective Assignment Bar */}
      <div className="rounded-2xl border border-blue-500/30 bg-white dark:bg-[#161E2E] p-3.5 sm:px-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-blue-500 shrink-0" />
            <span>Generate Fresh Clinical Case</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={genModuleId}
              onChange={(e) => setGenModuleId(e.target.value)}
              aria-label="Select module for new assignment"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              {CURRICULUM_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} {m.shortTitle}
                </option>
              ))}
            </select>

            <select
              value={genFormat}
              onChange={(e) => setGenFormat(e.target.value as (typeof ASSIGNMENT_FORMATS)[number])}
              aria-label="Select assignment format"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              {ASSIGNMENT_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void handleGenerateAssignment()}
              disabled={generatingAssign}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {generatingAssign ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generate Assignment</span>
                </>
              )}
            </button>
          </div>
        </div>

        {genAssignError && (
          <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-500 break-words [overflow-wrap:anywhere] overflow-hidden">
            {genAssignError}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Assignment List */}
        <div className="lg:col-span-4 space-y-2.5">
          {filteredAssignments.map((assign) => {
            const mod = getModuleById(assign.moduleId);
            const pastSubs = profile.assignmentSubmissions.filter((s) => s.assignmentId === assign.id);
            const bestPct =
              pastSubs.length > 0 ? Math.max(...pastSubs.map((s) => s.grading.percentage)) : null;
            const isSelected = assign.id === activeAssignment.id;

            return (
              <button
                key={assign.id}
                onClick={() => handleSelectAssignment(assign.id)}
                className={`w-full text-left rounded-xl border p-4 transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/10 dark:bg-[#16232D]'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {mod.code} {mod.shortTitle}
                  </span>
                  <span className="text-slate-400 tabular-nums">{assign.maxMarks} marks</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {assign.title}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{assign.type}</span>
                  {bestPct !== null ? (
                    <span className={`font-bold tabular-nums ${bestPct >= 50 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      Best: {bestPct}%
                    </span>
                  ) : (
                    <span>Not submitted</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Assignment Workspace */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <ClipboardList className="h-3.5 w-3.5" />
                  <span>{activeAssignment.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeModule.code} {activeModule.shortTitle}</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {activeAssignment.title}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activeAssignment.curriculumRef}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#111724] px-3 py-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-500" />
                  ~{activeAssignment.estimatedMinutes} min
                </span>
                <span className="rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 font-bold">
                  {activeAssignment.maxMarks} Marks
                </span>
              </div>
            </div>

            {/* Clinical Scenario */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4 sm:p-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Clinical Scenario
              </div>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {activeAssignment.clinicalScenario}
              </p>
            </div>

            {/* Tasks / Prompt */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Candidate Tasks
              </div>
              <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {activeAssignment.prompt}
              </div>
            </div>

            {/* Expandable Official Marking Scheme */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowRubric((s) => !s)}
                className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-[#111724] text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              >
                <span>Official Marking Scheme ({activeAssignment.maxMarks} Marks Total)</span>
                {showRubric ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {showRubric && (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {activeAssignment.rubric.map((r, idx) => (
                    <div key={idx} className="px-4 py-3 text-xs space-y-1.5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="font-bold text-slate-900 dark:text-white">{r.criterion}</div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0 tabular-nums">
                          {r.maxMarks} marks
                        </span>
                      </div>
                      <div className="text-slate-600 dark:text-slate-400">{r.guidance}</div>
                      {r.keyPoints && r.keyPoints.length > 0 && (
                        <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {r.keyPoints.map((kp, kIdx) => (
                            <li key={kIdx}>{kp}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submission Form */}
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Written / Typed Clinical Response
                </label>
                <textarea
                  rows={7}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder="Answer numbered questions clearly (1., 2., 3...) so every step is credited accurately..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Sleek Supporting Files Upload Row */}
              <div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFilesAdded(e.dataTransfer.files);
                  }}
                  className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#111724] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-emerald-500/60 transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={ACCEPTED_MIME_EXT}
                    onChange={(e) => handleFilesAdded(e.target.files)}
                    className="hidden"
                  />
                  <div className="flex items-center gap-3 min-w-0">
                    <Upload className="h-4 w-4 text-emerald-500 shrink-0" />
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        Attach files (optional):
                      </span>{' '}
                      JPG, PNG, PDF, DOC/DOCX, TXT (max 5 files, 10 MB each)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-[#161E2E] border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 shrink-0 self-start sm:self-auto"
                  >
                    Choose Files
                  </button>
                </div>

                {files.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    {files.map((file, idx) => {
                      const isImg = file.type.startsWith('image/');
                      return (
                        <div
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] px-3.5 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isImg ? (
                              <ImageIcon className="h-4 w-4 text-blue-500 shrink-0" />
                            ) : (
                              <FileText className="h-4 w-4 text-emerald-500 shrink-0" />
                            )}
                            <span className="font-medium text-slate-800 dark:text-slate-200 break-all">
                              {file.name}
                            </span>
                            <span className="text-slate-400 shrink-0 tabular-nums">
                              ({(file.size / 1024).toFixed(0)} KB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            aria-label={`Remove ${file.name}`}
                            className="text-slate-400 hover:text-rose-500 p-1 shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500 flex items-start gap-2 overflow-hidden">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Marking Assignment...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit for Automatic Marking</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Graded Scorecard Result */}
          {displayedResult && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                    {latestSubmission ? 'Latest Graded Result' : 'Most Recent Saved Submission'}
                  </span>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    Examiner Scorecard · {new Date(displayedResult.submittedAt).toLocaleDateString()}
                  </h3>
                  {displayedResult.uploadedFileNames.length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Attachments evaluated: {displayedResult.uploadedFileNames.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right tabular-nums">
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                      {displayedResult.grading.percentage}%
                    </div>
                    <div
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        displayedResult.grading.passed ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {displayedResult.grading.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {displayedResult.grading.score}/{displayedResult.grading.maxMarks} Marks (
                        {displayedResult.grading.passed ? 'PASS' : 'REVIEW'})
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-blue-500/30 bg-blue-500/8 dark:bg-[#102347] p-4 text-xs sm:text-sm text-slate-800 dark:text-blue-100 leading-relaxed">
                <div className="font-bold text-blue-600 dark:text-blue-300 mb-1">
                  Senior Examiner Feedback
                </div>
                {displayedResult.grading.overallFeedback}
                {displayedResult.grading.extractedAttachmentSummary && (
                  <div className="mt-2 pt-2 border-t border-blue-500/20 text-xs text-slate-600 dark:text-blue-200">
                    <strong>Attachment Review:</strong> {displayedResult.grading.extractedAttachmentSummary}
                  </div>
                )}
              </div>

              {/* Criterion Breakdown */}
              {displayedResult.grading.criteriaBreakdown.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Rubric Breakdown
                  </div>
                  {displayedResult.grading.criteriaBreakdown.map((c, i) => {
                    const pct = c.maxMarks > 0 ? Math.round((c.marksAwarded / c.maxMarks) * 100) : 0;
                    return (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-slate-900 dark:text-white">{c.criterion}</span>
                          <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {c.marksAwarded}/{c.maxMarks} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{c.comment}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Skipped Questions & False/Unsafe Claims Diagnostics */}
              {displayedResult.grading.skippedQuestions &&
                displayedResult.grading.skippedQuestions.length > 0 && (
                  <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-[#111724] p-4">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                      Skipped Questions (0 Marks Awarded)
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {displayedResult.grading.skippedQuestions.map((sq, idx) => (
                        <li key={idx}>{sq}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {displayedResult.grading.falseClaims &&
                displayedResult.grading.falseClaims.length > 0 && (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
                    <div className="text-xs font-bold text-amber-700 dark:text-amber-300 mb-1.5">
                      False or Unsafe Clinical Claims (Marks Deducted)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-800 dark:text-amber-100 list-disc pl-4">
                      {displayedResult.grading.falseClaims.map((fc, idx) => (
                        <li key={idx}>{fc}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Strengths & Missed Points */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4">
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                    Clinical Strengths
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                    {(displayedResult.grading.strengths.length > 0
                      ? displayedResult.grading.strengths
                      : ['Attempted clinical structure.']
                    ).map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 p-4">
                  <div className="text-xs font-bold text-rose-600 dark:text-rose-400 mb-2">
                    Skipped Steps & Missed Points
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                    {(displayedResult.grading.missedPoints.length > 0
                      ? displayedResult.grading.missedPoints
                      : ['No major omissions identified.']
                    ).map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Model Answer Summary */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Board-Standard Model Answer
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {displayedResult.grading.modelAnswerSummary}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
