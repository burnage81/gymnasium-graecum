export enum Difficulty {
  BEGINNER = 'Principiante',
  INTERMEDIATE = 'Intermedio',
  ADVANCED = 'Avanzato',
}

export enum ExerciseType {
  VOCABULARY = 'Vocabolario',
  GRAMMAR = 'Analisi Grammaticale',
  TRANSLATION = 'Traduzione Frase',
}

export enum StudyTopic {
  GRAMMAR = 'Regole Grammaticali',
  VOCABULARY = 'Lista Vocaboli',
}

export interface WordAnalysis {
  word: string; // The word as it appears in the text
  lemma: string; // The dictionary form
  morphology: string; // e.g., "Nominativo Singolare Maschile"
  translation: string; // Basic meaning of the lemma
}

export interface ExerciseData {
  greekText: string;
  contextOrHint: string;
  grammaticalFocus: string;
  difficulty: Difficulty;
  type: ExerciseType;
  analysis: WordAnalysis[]; // List of analyzed words
}

export interface EvaluationResult {
  isCorrect: boolean;
  score: number; // 0-100
  correctTranslation: string;
  explanation: string;
  grammarNotes: string;
}

export interface AppState {
  screen: 'home' | 'exercise' | 'result' | 'study';
  difficulty: Difficulty;
  exerciseType: ExerciseType;
  studyTopic: StudyTopic;
  currentExercise: ExerciseData | null;
  currentStudyMaterial: string | null;
  userAnswer: string;
  evaluation: EvaluationResult | null;
  selectedWord: WordAnalysis | null; // For the interactive analysis
  loading: boolean;
  error: string | null;
}