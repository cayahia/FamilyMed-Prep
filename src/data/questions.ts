import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';
import { ObjectiveQuestion } from '../types';

export const ALL_QUESTIONS: ObjectiveQuestion[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
];

export function getQuestionsByModule(
  moduleId: string,
  customQuestions: ObjectiveQuestion[] = []
): ObjectiveQuestion[] {
  return [...ALL_QUESTIONS, ...customQuestions].filter((q) => q.moduleId === moduleId);
}
