
import React, { useState } from 'react';
import { Page, Question, SearchResult } from './types';
import { QUESTIONS, COLORS } from './constants';
import { searchQuestion } from './services/geminiService';
import QuestionModal from './components/QuestionModal';
import DailyChallenge from './components/DailyChallenge';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.HOME);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showInputModal, setShowInputModal] = useState<{ type: 'NAME' | 'SCHOOL', question: Question } | null>(null);
  const [inputValue, setInputValue] = useState('');

  const handleQuestionClick = async (q: Question) => {
    if (q.requiresInput) {
      setShowInputModal({ type: q.requiresInput, question: q });
      return;
    }
    
    setLoading(true);
    setSelectedQuestion(q.text);
    const result = await searchQuestion(q.text);
    setSearchResult(result);
    setLoading(false);
  };

  const handleInputSubmit = async () => {
    if (!showInputModal || !inputValue.trim()) return;
    
    const { question, type } = showInputModal;
    const finalPrompt = type === 'NAME' 
      ? `כמה אנשים בעולם קוראים להם בשם ${inputValue}? תן הערכה מבוססת מחקר.`
      : `כמה תלמידים לומדים בבית הספר "${inputValue}"? אם אין נתון מדויק, תן הערכה כללית על בתי ספר דומים.`;

    setLoading(true);
    setSelectedQuestion(question.text.replace('שלך', `"${inputValue}"`));
    setShowInputModal(null);
    setInputValue('');
    
    const result = await searchQuestion(finalPrompt);
    setSearchResult(result);
    setLoading(false);
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Navigation Top Right */}
      <nav className="fixed top-6 right-6 z-40 flex gap-4">
        <button 
          onClick={() => setCurrentPage(Page.HOME)}
          className={`px-6 py-3 rounded-full font-black shadow-lg transition-all transform hover:scale-105 active:scale-95 border-4 border-white ${currentPage === Page.HOME ? 'bg-blue-600 text-white' : 'bg-white text-blue-600'}`}
        >
          דף הבית
        </button>
        <button 
          onClick={() => setCurrentPage(Page.DAILY_CHALLENGE)}
          className={`px-6 py-3 rounded-full font-black shadow-lg transition-all transform hover:scale-105 active:scale-95 border-4 border-white ${currentPage === Page.DAILY_CHALLENGE ? 'bg-pink-600 text-white' : 'bg-white text-pink-600'}`}
        >
          אתגר יומי
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow pt-24 pb-12">
        {currentPage === Page.HOME ? (
          <div className="container mx-auto px-6">
            <header className="text-center mb-16 animate-bounce-slow">
              <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 mb-6 drop-shadow-sm">
                משחק השאלות!
              </h1>
              <p className="text-2xl font-bold text-gray-700">בחר שאלה ונגלה את התשובה...</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {QUESTIONS.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => handleQuestionClick(q)}
                  className={`
                    p-8 rounded-[2.5rem] shadow-xl text-white text-2xl font-black text-right 
                    transition-all duration-300 transform hover:scale-105 hover:-rotate-1 active:scale-95
                    border-8 border-white/50 backdrop-blur-sm
                    flex flex-col justify-between min-h-[180px]
                    ${COLORS[i % COLORS.length]}
                  `}
                >
                  <span className="leading-tight">{q.text}</span>
                  <div className="self-end bg-white/30 rounded-full p-2">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <DailyChallenge />
        )}
      </main>

      {/* Search Result Modal */}
      {(loading || searchResult) && (
        <QuestionModal 
          question={selectedQuestion || ""} 
          result={searchResult} 
          loading={loading}
          onClose={() => { setSearchResult(null); setSelectedQuestion(null); }}
        />
      )}

      {/* Input Request Modal */}
      {showInputModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
            <h2 className="text-3xl font-black text-gray-800 mb-6 text-center">
              {showInputModal.type === 'NAME' ? 'מה השם שלך?' : 'מה שם בית הספר?'}
            </h2>
            <input 
              autoFocus
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInputSubmit()}
              className="w-full p-6 text-2xl border-4 border-blue-200 rounded-2xl mb-8 focus:border-blue-500 focus:outline-none text-center font-bold"
              placeholder="כתוב כאן..."
            />
            <div className="flex gap-4">
              <button 
                onClick={handleInputSubmit}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-4 rounded-2xl text-xl font-black shadow-lg transition-transform active:scale-95"
              >
                חפש! 🔍
              </button>
              <button 
                onClick={() => { setShowInputModal(null); setInputValue(''); }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-4 rounded-2xl text-xl font-black transition-transform active:scale-95"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="py-8 text-center text-gray-500 font-bold opacity-75">
        נוצר באהבה למשחק השאלות הגדול © 2024
      </footer>
    </div>
  );
};

export default App;
