import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Difficulty, ExerciseType, ExerciseData, EvaluationResult, StudyTopic } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const EXERCISE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    greekText: {
      type: Type.STRING,
      description: "The Ancient Greek word, phrase, or sentence to be translated.",
    },
    contextOrHint: {
      type: Type.STRING,
      description: "A brief hint in Italian (e.g., 'nominativo singolare', 'aoristo', or context of the sentence).",
    },
    grammaticalFocus: {
      type: Type.STRING,
      description: "The specific grammatical rule being tested.",
    },
    analysis: {
      type: Type.ARRAY,
      description: "A detailed list of every word in the greekText with its analysis.",
      items: {
        type: Type.OBJECT,
        properties: {
            word: { type: Type.STRING, description: "The exact word form as it appears in the greekText." },
            lemma: { type: Type.STRING, description: "The dictionary base form (lemma)." },
            morphology: { type: Type.STRING, description: "Morphological analysis (Case, Number, Gender, Tense, Mood, etc.) in Italian." },
            translation: { type: Type.STRING, description: "The basic Italian translation of the lemma (not context dependent)." }
        },
        required: ["word", "lemma", "morphology", "translation"]
      }
    }
  },
  required: ["greekText", "contextOrHint", "grammaticalFocus", "analysis"],
};

const EVALUATION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    isCorrect: {
      type: Type.BOOLEAN,
      description: "True if the user's translation is substantially correct.",
    },
    score: {
      type: Type.NUMBER,
      description: "A score from 0 to 100 based on accuracy.",
    },
    correctTranslation: {
      type: Type.STRING,
      description: "The correct Italian translation.",
    },
    explanation: {
      type: Type.STRING,
      description: "Detailed feedback on the user's error or praise for correctness.",
    },
    grammarNotes: {
      type: Type.STRING,
      description: "A deep dive into the grammar of the Greek text.",
    },
  },
  required: ["isCorrect", "score", "correctTranslation", "explanation", "grammarNotes"],
};

export const generateExercise = async (
  difficulty: Difficulty,
  type: ExerciseType
): Promise<ExerciseData> => {
  const prompt = `
    Agisci come un esperto professore di Greco Antico. Genera un esercizio di traduzione dal Greco Antico all'Italiano.
    
    Livello: ${difficulty}
    Tipo di Esercizio: ${type}
    
    È FONDAMENTALE fornire l'analisi morfologica dettagliata per OGNI parola della frase nell'array 'analysis'.
    
    Specifiche per livello:
    - Principiante: Parole singole, articoli, frasi nominali semplici.
    - Intermedio: Frasi complete, aoristo, imperfetto, participi.
    - Avanzato: Periodi complessi, autori classici.

    Restituisci solo il JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: EXERCISE_SCHEMA,
        systemInstruction: "Sei un tutor di greco antico preciso. L'analisi parola per parola è cruciale.",
      },
    });

    const data = JSON.parse(response.text || '{}');
    
    return {
      ...data,
      difficulty,
      type,
    };
  } catch (error) {
    console.error("Error generating exercise:", error);
    throw new Error("Impossibile generare l'esercizio. Riprova.");
  }
};

export const evaluateAnswer = async (
  exercise: ExerciseData,
  userAnswer: string
): Promise<EvaluationResult> => {
  const prompt = `
    Analizza la traduzione dello studente.
    
    Testo Greco Originale: "${exercise.greekText}"
    
    Traduzione dello studente (in Italiano): "${userAnswer}"
    
    Valuta la correttezza della traduzione e fornisci un feedback dettagliato.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: EVALUATION_SCHEMA,
      },
    });

    return JSON.parse(response.text || '{}') as EvaluationResult;
  } catch (error) {
    console.error("Error evaluating answer:", error);
    throw new Error("Impossibile valutare la risposta. Riprova.");
  }
};

export const generateStudyMaterial = async (
  difficulty: Difficulty,
  topic: StudyTopic
): Promise<string> => {
  const prompt = `
    Sei un professore di Greco Antico. Genera una dispensa di studio in formato Markdown (usa titoli, elenchi puntati, tabelle se necessario).
    
    Livello: ${difficulty}
    Argomento: ${topic}
    
    Se Grammatica: Spiega 2-3 regole chiave adatte a questo livello con esempi in greco e traduzione.
    Se Vocabolario: Fornisci una lista di 10-15 parole frequenti per questo livello con paradigma (se applicabile) e traduzione.
    
    Sii chiaro, accademico ma accessibile.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Impossibile generare il materiale di studio.";
  } catch (error) {
    console.error("Error generating study material:", error);
    throw new Error("Errore nella generazione del materiale di studio.");
  }
};