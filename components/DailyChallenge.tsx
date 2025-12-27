
import React, { useState, useEffect } from 'react';
import { QUESTIONS, COLORS } from '../constants';
import { DailyChallengeState, Question } from '../types';
import { getDailyChallengeData } from '../services/geminiService';

const DAILY_COOLDOWN = 24 * 60 * 60 * 1000;

const DailyChallenge: React.FC = () => {
  const [state, setState] = useState<DailyChallengeState>({
    lastPlayed: null,
    currentQuestion: null,
    aiAnswer: '',
    isCorrect: false,
    status: 'PENDING',
    realAnswer: ''
  });
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('dailyChallenge');
    if (saved) {
      const parsed = JSON.parse(saved);
      const diff = Date.now() - parsed.lastPlayed;
      if (diff < DAILY_COOLDOWN) {
        setTimeLeft(DAILY_COOLDOWN - diff);
      }
    }

    const timer = setInterval(() => {
      if (timeLeft && timeLeft > 0) {
        setTimeLeft(prev => prev ? prev - 1000 : null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleCardClick = async (q: Question) => {
    if (timeLeft !== null && timeLeft > 0) return;
    
    setLoading(true);
    const data = await getDailyChallengeData(q.text);
    setState({
      ...state,
      currentQuestion: q,
      aiAnswer: data.aiAnswer,
      isCorrect: data.isCorrect,
      realAnswer: data.realAnswer,
      status: 'PENDING'
    });
    setLoading(false);
  };

  const handleChoice = (choice: boolean) => {
    const isWin = (choice === state.isCorrect);
    const newState = {
      ...state,
      status: choice ? 'CHOSEN_TRUE' as const : 'CHOSEN_FALSE' as const,
      lastPlayed: Date.now()
    };
    setState(newState);
    localStorage.setItem('dailyChallenge', JSON.stringify({ lastPlayed: Date.now() }));
    setTimeLeft(DAILY_COOLDOWN);
  };

  const formatTime = (ms: number) => {
    const h = Math.floor(ms / (1000 * 60 * 60));
    const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((ms % (1000 * 60)) / 1000);
    return `${h} שעות, ${m} דקות ו-${s} שניות`;
  };

  if (timeLeft !== null && timeLeft > 0 && state.status === 'PENDING') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md border-4 border-yellow-400">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">האתגר היומי כבר בוצע!</h2>
          <p className="text-lg text-gray-600 mb-6">חזור אלינו בעוד:</p>
          <div className="text-2xl font-black text-blue-600 bg-blue-50 py-3 px-6 rounded-full inline-block">
            {formatTime(timeLeft)}
          </div>
        </div>
      </div>
    );
  }

  if (state.currentQuestion) {
    const isDone = state.status !== 'PENDING';
    const won = (state.status === 'CHOSEN_TRUE' && state.isCorrect) || (state.status === 'CHOSEN_FALSE' && !state.isCorrect);

    return (
      <div className="max-w-2xl mx-auto py-10 px-4">
        <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden border-8 border-white">
          <div className="p-8 bg-gradient-to-br from-indigo-500 to-purple-700 text-white text-center">
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">שאלה מהקלפים</h3>
            <h2 className="text-3xl font-black leading-tight">{state.currentQuestion.text}</h2>
          </div>
          
          <div className="p-10 text-center">
            <p className="text-gray-500 font-bold mb-4">התשובה המוצעת:</p>
            <div className="text-2xl font-bold text-gray-800 mb-10 p-6 bg-gray-50 rounded-2xl italic shadow-inner">
              "{state.aiAnswer}"
            </div>

            {!isDone ? (
              <div className="flex gap-4 justify-center">
                <button 
                  onClick={() => handleChoice(true)}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-4 rounded-2xl text-2xl font-black shadow-lg transition-transform hover:scale-105 active:scale-95"
                >
                  נכון! ✅
                </button>
                <button 
                  onClick={() => handleChoice(false)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-4 rounded-2xl text-2xl font-black shadow-lg transition-transform hover:scale-105 active:scale-95"
                >
                  לא נכון! ❌
                </button>
              </div>
            ) : (
              <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                <div className={`p-6 rounded-2xl text-center text-white text-3xl font-black shadow-xl ${won ? 'bg-green-500' : 'bg-red-500'}`}>
                  {won ? 'צדקת! 🎉' : 'טעית... 😢'}
                </div>
                
                <div className="text-right p-6 bg-blue-50 border-2 border-blue-200 rounded-2xl">
                  <h4 className="font-black text-blue-800 text-xl mb-3">התשובה הנכונה:</h4>
                  <p className="text-blue-900 text-lg leading-relaxed">{state.realAnswer}</p>
                </div>

                <p className="text-gray-500 font-bold">חזור מחר לאתגר נוסף!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="text-center mb-12">
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-4">אתגר יומי</h2>
        <p className="text-xl text-gray-600 font-medium">בחר קלף אחד וגלה אם התשובה שלי נכונה או שקרית!</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {QUESTIONS.slice(0, 8).map((q, i) => (
          <button
            key={q.id}
            onClick={() => handleCardClick(q)}
            disabled={loading}
            className={`
              aspect-[2/3] rounded-3xl shadow-xl transition-all duration-300 transform 
              hover:rotate-3 hover:-translate-y-4 hover:shadow-2xl active:scale-95
              flex items-center justify-center p-6 border-8 border-white
              ${COLORS[i % COLORS.length]} text-white group relative overflow-hidden
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="text-6xl font-black opacity-30 select-none">?</span>
            <div className="absolute bottom-6 left-6 right-6 text-center">
              <div className="w-full h-1 bg-white/30 rounded-full mb-2"></div>
              <span className="text-xs font-bold tracking-tighter uppercase opacity-80">לחץ לבחירה</span>
            </div>
          </button>
        ))}
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center">
          <div className="bg-white p-10 rounded-3xl shadow-2xl flex flex-col items-center">
            <div className="w-16 h-16 border-8 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <p className="text-2xl font-black text-gray-800">מכין את האתגר...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyChallenge;
