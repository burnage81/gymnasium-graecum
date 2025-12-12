import React, { useState, useCallback } from 'react';
import { BookOpen, GraduationCap, ChevronRight, RefreshCw, Send, ArrowLeft, Award, Info, Search, Library } from 'lucide-react';
import { Difficulty, ExerciseType, ExerciseData, EvaluationResult, AppState, StudyTopic, WordAnalysis } from './types';
import { generateExercise, evaluateAnswer, generateStudyMaterial } from './services/geminiService';
import { Button, Card, LoadingSpinner, Badge } from './components/UIComponents';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    screen: 'home',
    difficulty: Difficulty.BEGINNER,
    exerciseType: ExerciseType.VOCABULARY,
    studyTopic: StudyTopic.GRAMMAR,
    currentExercise: null,
    currentStudyMaterial: null,
    userAnswer: '',
    evaluation: null,
    selectedWord: null,
    loading: false,
    error: null,
  });

  const handleStartExercise = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const exercise = await generateExercise(state.difficulty, state.exerciseType);
      setState(prev => ({
        ...prev,
        screen: 'exercise',
        currentExercise: exercise,
        loading: false,
        userAnswer: '',
        evaluation: null,
        selectedWord: null
      }));
    } catch (err) {
      setState(prev => ({ ...prev, loading: false, error: (err as Error).message }));
    }
  }, [state.difficulty, state.exerciseType]);

  const handleStartStudy = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const material = await generateStudyMaterial(state.difficulty, state.studyTopic);
      setState(prev => ({
        ...prev,
        screen: 'study',
        currentStudyMaterial: material,
        loading: false
      }));
    } catch (err) {
      setState(prev => ({ ...prev, loading: false, error: (err as Error).message }));
    }
  }, [state.difficulty, state.studyTopic]);

  const handleSubmitAnswer = useCallback(async () => {
    if (!state.currentExercise || !state.userAnswer.trim()) return;

    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await evaluateAnswer(state.currentExercise, state.userAnswer);
      setState(prev => ({
        ...prev,
        screen: 'result',
        evaluation: result,
        loading: false
      }));
    } catch (err) {
      setState(prev => ({ ...prev, loading: false, error: (err as Error).message }));
    }
  }, [state.currentExercise, state.userAnswer]);

  const handleWordClick = (word: string) => {
    // Basic normalization to find the word in the analysis list
    // This removes common punctuation for lookup but keeps the original for display logic if needed
    if (!state.currentExercise?.analysis) return;

    // Try exact match first, then clean match
    const cleanClick = word.replace(/[.,;·\s]+$/, ''); 
    
    const analysis = state.currentExercise.analysis.find(w => 
      w.word === cleanClick || w.word.replace(/[.,;·\s]+$/, '') === cleanClick
    );

    if (analysis) {
      setState(prev => ({ ...prev, selectedWord: analysis }));
    }
  };

  const resetToHome = () => {
    setState(prev => ({ ...prev, screen: 'home', userAnswer: '', evaluation: null, currentExercise: null, currentStudyMaterial: null, selectedWord: null, error: null }));
  };

  const nextExercise = () => {
    handleStartExercise();
  };

  const refreshStudy = () => {
    handleStartStudy();
  };

  // --- RENDER HELPERS ---

  const renderHeader = () => (
    <header className="bg-greek-primary text-greek-paper shadow-lg sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={resetToHome}>
          <div className="p-2 bg-white/10 rounded-full">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-wide">Gymnasium</h1>
            <p className="text-xs text-amber-200/80 uppercase tracking-widest">Graecum</p>
          </div>
        </div>
        {state.screen !== 'home' && (
          <Button variant="outline" onClick={resetToHome} className="!py-1 !px-3 text-sm border-amber-200/30 text-amber-100 hover:bg-white/10 hover:text-white hover:border-white">
            <ArrowLeft size={16} /> Home
          </Button>
        )}
      </div>
    </header>
  );

  const renderHome = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-serif text-greek-primary pt-8">Benvenuto allo Gymnasium</h2>
        <p className="text-greek-accent/70 max-w-lg mx-auto text-lg">
          Impara la struttura della lingua: analizza i testi, studia le regole e mettiti alla prova.
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
            <Award className="text-greek-secondary" />
            <h3 className="text-xl font-bold text-greek-primary">Seleziona Livello</h3>
        </div>
        <div className="flex flex-wrap gap-3">
            {Object.values(Difficulty).map((level) => (
                <button
                key={level}
                onClick={() => setState(prev => ({ ...prev, difficulty: level }))}
                className={`flex-1 min-w-[120px] px-4 py-3 rounded-lg border-2 transition-all text-center ${
                    state.difficulty === level 
                    ? 'border-greek-primary bg-greek-paper text-greek-primary font-bold shadow-sm' 
                    : 'border-transparent bg-stone-100 hover:bg-stone-200 text-stone-600'
                }`}
                >
                {level}
                </button>
            ))}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Exercise Section */}
        <Card className="p-6 space-y-4 border-l-4 border-l-greek-primary">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="text-greek-primary" />
            <h3 className="text-xl font-bold text-greek-primary">Esercizi Pratici</h3>
          </div>
          <p className="text-sm text-stone-500">Mettiti alla prova con traduzioni e analisi di testi.</p>
          <div className="space-y-2">
            {Object.values(ExerciseType).map((type) => (
              <button
                key={type}
                onClick={() => setState(prev => ({ ...prev, exerciseType: type }))}
                className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                  state.exerciseType === type 
                    ? 'border-greek-primary bg-stone-50 text-greek-primary font-bold' 
                    : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-600'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <Button onClick={handleStartExercise} fullWidth disabled={state.loading}>
             Inizia Esercizio <ChevronRight size={18} />
          </Button>
        </Card>

        {/* Study Section */}
        <Card className="p-6 space-y-4 border-l-4 border-l-greek-secondary">
          <div className="flex items-center gap-3 mb-2">
            <Library className="text-greek-secondary" />
            <h3 className="text-xl font-bold text-greek-secondary">Modalità Studio</h3>
          </div>
          <p className="text-sm text-stone-500">Ripassa regole grammaticali e amplia il vocabolario.</p>
          <div className="space-y-2">
            {Object.values(StudyTopic).map((topic) => (
              <button
                key={topic}
                onClick={() => setState(prev => ({ ...prev, studyTopic: topic }))}
                className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                  state.studyTopic === topic 
                    ? 'border-greek-secondary bg-stone-50 text-greek-secondary font-bold' 
                    : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-600'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
          <Button onClick={handleStartStudy} variant="secondary" fullWidth disabled={state.loading}>
             Genera Dispensa <BookOpen size={18} />
          </Button>
        </Card>
      </div>
    </div>
  );

  const renderWordAnalysisCard = (wordData: WordAnalysis) => (
    <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-greek-accent text-white p-4 rounded-lg shadow-xl text-left text-sm animate-in zoom-in-95 duration-200">
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-greek-accent rotate-45"></div>
        <div className="relative z-10">
            <div className="flex justify-between items-baseline border-b border-white/20 pb-2 mb-2">
                <span className="font-greek text-xl font-bold">{wordData.word}</span>
                <span className="italic text-amber-300 font-greek">{wordData.lemma}</span>
            </div>
            <div className="space-y-1">
                <p className="text-white/90"><span className="text-amber-500/80 uppercase text-xs font-bold mr-1">Morfologia:</span> {wordData.morphology}</p>
                <p className="text-white/90"><span className="text-amber-500/80 uppercase text-xs font-bold mr-1">Significato:</span> {wordData.translation}</p>
            </div>
        </div>
    </div>
  );

  const renderExercise = () => {
    if (!state.currentExercise) return null;

    // Tokenize text for interactivity, preserving punctuation logic
    const words = state.currentExercise.greekText.split(' ');

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-300">
        <div className="flex justify-between items-center text-sm text-stone-500">
          <Badge color="amber">{state.difficulty}</Badge>
          <Badge color="blue">{state.exerciseType}</Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card className="p-8 md:p-12 text-center bg-greek-paper border-greek-secondary/20 relative min-h-[300px] flex flex-col justify-center">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-greek-secondary to-transparent opacity-50"></div>
                    
                    <div className="mb-6 flex justify-center items-center gap-2 text-greek-secondary text-sm">
                        <Search size={16} />
                        <span>Clicca sulle parole per analizzarle</span>
                    </div>
                    
                    <div className="font-serif text-3xl md:text-4xl lg:text-5xl text-greek-primary mb-8 leading-relaxed font-greek flex flex-wrap justify-center gap-x-3 gap-y-2">
                    {words.map((word, index) => (
                        <div key={index} className="relative group inline-block">
                            <span 
                                onClick={() => handleWordClick(word)}
                                className={`cursor-pointer transition-all border-b-2 border-transparent hover:border-greek-secondary/50 hover:bg-greek-secondary/5 px-1 rounded
                                    ${state.selectedWord?.word === word.replace(/[.,;·\s]+$/, '') ? 'bg-greek-secondary/10 border-greek-secondary' : ''}
                                `}
                            >
                                {word}
                            </span>
                            {/* Hover tooltip for desktop, click needed for mobile or persistent view */}
                        </div>
                    ))}
                    </div>

                    {state.selectedWord && renderWordAnalysisCard(state.selectedWord)}

                    <div className="flex flex-col gap-2 items-center justify-center text-sm text-stone-600 bg-white/50 p-4 rounded-lg inline-block mx-auto max-w-lg mt-auto">
                        <div className="flex items-center gap-2">
                            <Info size={14} />
                            <span className="font-semibold">Indizio:</span> {state.currentExercise.contextOrHint}
                        </div>
                    </div>
                </Card>

                <div className="space-y-4">
                    <textarea
                        value={state.userAnswer}
                        onChange={(e) => setState(prev => ({ ...prev, userAnswer: e.target.value }))}
                        placeholder="Dopo aver analizzato il testo, scrivi qui la tua traduzione..."
                        className="w-full p-4 rounded-xl border-2 border-stone-200 focus:border-greek-primary focus:ring-0 text-lg resize-none min-h-[120px] shadow-inner bg-white"
                        autoFocus
                    />
                    
                    <Button 
                        onClick={handleSubmitAnswer} 
                        disabled={state.loading || !state.userAnswer.trim()} 
                        fullWidth
                        className="text-lg py-4"
                    >
                        {state.loading ? 'Valutazione in corso...' : 'Invia Traduzione'}
                        {!state.loading && <Send size={18} />}
                    </Button>
                </div>
            </div>

            {/* Side Panel for Analysis (Desktop) or just informational area */}
            <div className="lg:col-span-1">
                <Card className="h-full p-6 bg-stone-50 border-stone-200">
                    <h3 className="font-bold text-greek-primary mb-4 flex items-center gap-2">
                        <Info size={18} /> Analisi Rapida
                    </h3>
                    {state.selectedWord ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div>
                                <label className="text-xs uppercase font-bold text-stone-400">Parola</label>
                                <p className="font-greek text-2xl text-greek-accent">{state.selectedWord.word}</p>
                            </div>
                            <div>
                                <label className="text-xs uppercase font-bold text-stone-400">Lemma</label>
                                <p className="font-greek text-xl text-greek-secondary">{state.selectedWord.lemma}</p>
                            </div>
                            <div>
                                <label className="text-xs uppercase font-bold text-stone-400">Morfologia</label>
                                <p className="text-stone-700">{state.selectedWord.morphology}</p>
                            </div>
                            <div>
                                <label className="text-xs uppercase font-bold text-stone-400">Significato Base</label>
                                <p className="text-stone-700 italic">{state.selectedWord.translation}</p>
                            </div>
                            <div className="pt-4 border-t border-stone-200">
                                <p className="text-xs text-stone-500">
                                    Nota: Questa è la forma base. Il significato nella frase potrebbe variare leggermente in base al contesto.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="text-stone-400 text-center py-12 italic">
                            Clicca su una parola del testo greco per visualizzare qui l'analisi morfologica e il significato.
                        </div>
                    )}
                </Card>
            </div>
        </div>
      </div>
    );
  };

  const renderStudyMode = () => {
    if (!state.currentStudyMaterial) return null;
    
    // Simple markdown-like rendering for the study material
    // In a real app, use a markdown library. Here we just split by lines and style headers.
    const lines = state.currentStudyMaterial.split('\n');

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4">
             <div className="flex justify-between items-center text-sm text-stone-500">
                <Badge color="green">{state.difficulty}</Badge>
                <Badge color="blue">{state.studyTopic}</Badge>
            </div>

            <Card className="p-8 md:p-12 bg-white min-h-[60vh]">
                <div className="prose prose-stone max-w-none">
                    {lines.map((line, i) => {
                        if (line.startsWith('# ')) return <h1 key={i} className="text-3xl font-serif text-greek-primary mb-6 border-b pb-2">{line.replace('# ', '')}</h1>;
                        if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-serif text-greek-secondary mt-8 mb-4">{line.replace('## ', '')}</h2>;
                        if (line.startsWith('### ')) return <h3 key={i} className="text-xl font-bold text-stone-800 mt-6 mb-3">{line.replace('### ', '')}</h3>;
                        if (line.startsWith('- ')) return <li key={i} className="ml-4 text-stone-700 mb-1 list-disc">{line.replace('- ', '')}</li>;
                        if (line.trim() === '') return <br key={i} />;
                        return <p key={i} className="mb-2 text-stone-700 leading-relaxed">{line}</p>;
                    })}
                </div>
            </Card>

            <div className="flex justify-center">
                 <Button onClick={refreshStudy} variant="secondary">
                    Genera Nuovo Materiale <RefreshCw size={18} />
                 </Button>
            </div>
        </div>
    );
  };

  const renderResult = () => {
    if (!state.evaluation || !state.currentExercise) return null;
    const isSuccess = state.evaluation.score >= 70;

    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-bottom-8 duration-500">
        
        <div className={`p-1 rounded-2xl bg-gradient-to-r ${isSuccess ? 'from-green-400 to-emerald-600' : 'from-orange-400 to-red-600'}`}>
            <Card className="p-8 relative overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-stone-100 pb-6">
                    <div>
                        <h2 className={`text-2xl font-bold ${isSuccess ? 'text-green-700' : 'text-red-700'}`}>
                            {isSuccess ? 'Risultato Analisi' : 'Feedback'}
                        </h2>
                        <p className="text-stone-500">Accuratezza Traduzione: <span className="font-bold text-greek-primary text-xl">{state.evaluation.score}/100</span></p>
                    </div>
                    {isSuccess ? 
                        <div className="bg-green-100 p-3 rounded-full"><Award size={32} className="text-green-600" /></div> : 
                        <div className="bg-red-100 p-3 rounded-full"><BookOpen size={32} className="text-red-600" /></div>
                    }
                </div>

                <div className="space-y-6">
                    <div>
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-bold mb-1">Testo Originale</p>
                        <p className="font-serif text-2xl text-greek-primary font-greek">{state.currentExercise.greekText}</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-stone-50 p-4 rounded-lg border border-stone-200">
                            <p className="text-xs uppercase tracking-wider text-stone-400 font-bold mb-2">La tua traduzione</p>
                            <p className="text-stone-800 italic">"{state.userAnswer}"</p>
                        </div>
                        <div className="bg-greek-paper p-4 rounded-lg border border-greek-secondary/20">
                            <p className="text-xs uppercase tracking-wider text-greek-secondary font-bold mb-2">Traduzione Ideale</p>
                            <p className="text-greek-primary font-semibold">"{state.evaluation.correctTranslation}"</p>
                        </div>
                    </div>

                    <div className="space-y-2 pt-2">
                         <h4 className="font-bold text-greek-primary flex items-center gap-2">
                            <Info size={16} /> Spiegazione Strutturale
                        </h4>
                        <p className="text-stone-700 leading-relaxed">{state.evaluation.explanation}</p>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <h4 className="font-bold text-blue-900 text-sm mb-1">Approfondimento Grammaticale</h4>
                        <p className="text-blue-800 text-sm">{state.evaluation.grammarNotes}</p>
                    </div>
                </div>
            </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
             <Button variant="secondary" onClick={resetToHome}>
                Torna alla Home
             </Button>
             <Button onClick={nextExercise} className="shadow-lg shadow-greek-primary/20">
                Nuovo Esercizio <RefreshCw size={18} />
             </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-12 font-sans bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
      {renderHeader()}
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        {state.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex justify-between items-center">
                <span>{state.error}</span>
                <button onClick={() => setState(prev => ({ ...prev, error: null }))} className="text-red-500 font-bold hover:text-red-700">&times;</button>
            </div>
        )}

        {state.loading && (state.screen !== 'home') ? (
           <LoadingSpinner text={state.screen === 'study' ? "Componendo la dispensa..." : "L'Oracolo sta consultando le pergamene..."} />
        ) : (
          <>
            {state.screen === 'home' && renderHome()}
            {state.screen === 'exercise' && renderExercise()}
            {state.screen === 'study' && renderStudyMode()}
            {state.screen === 'result' && renderResult()}
          </>
        )}
      </main>
    </div>
  );
};

export default App;