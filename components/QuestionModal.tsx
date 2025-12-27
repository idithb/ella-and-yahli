
import React from 'react';
import { SearchResult } from '../types';

interface QuestionModalProps {
  question: string;
  result: SearchResult | null;
  loading: boolean;
  onClose: () => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({ question, result, loading, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-300">
        {/* Header - Fixed at top */}
        <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white shrink-0">
          <h2 className="text-2xl font-black text-center leading-tight">{question}</h2>
        </div>
        
        {/* Content Area - Scrollable */}
        <div className="p-8 overflow-y-auto flex-grow scrollbar-thin scrollbar-thumb-gray-200">
          {loading ? (
            <div className="h-40 flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-600 font-bold">מחפש תשובה...</p>
            </div>
          ) : result ? (
            <div className="space-y-6">
              <div className="text-xl text-gray-800 leading-relaxed font-bold text-center">
                {result.answer}
              </div>
              
              {result.sources.length > 0 && (
                <div className="pt-6 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-3 font-black uppercase tracking-wider">מקורות מידע:</p>
                  <div className="flex flex-col gap-2">
                    {result.sources.slice(0, 3).map((source, i) => (
                      <a 
                        key={i} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-xl transition-all border border-blue-100 truncate flex items-center gap-2 group"
                      >
                        <span className="w-2 h-2 bg-blue-400 rounded-full group-hover:scale-125 transition-transform"></span>
                        <span className="truncate">{source.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 shrink-0">
          <button 
            onClick={onClose}
            className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            סגור חלון
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionModal;
