
import React, { useState } from 'react';
import { CountryData, CultureInfo } from '../types';

interface CountryModalProps {
  country: CountryData;
  info: CultureInfo | null;
  loading: boolean;
  onClose: () => void;
  onReward: (amount: number) => void;
  role: 'user' | 'admin';
  onUpdateInfo: (info: CultureInfo) => void;
}

const CountryModal: React.FC<CountryModalProps> = ({ country, info, loading, onClose, onReward, role, onUpdateInfo }) => {
  const [step, setStep] = useState<'discover' | 'quiz' | 'result'>('discover');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<CultureInfo | null>(null);

  const handleQuizSubmit = () => {
    if (selectedOption === null || !info) return;
    const correct = selectedOption === info.quiz.answerIndex;
    setIsCorrect(correct);
    setStep('result');
    if (correct) {
      onReward(10); // 정답 시 10만원 지급
    }
  };

  const startEditing = () => {
    if (info) {
      setEditData({ ...info });
      setIsEditing(true);
    }
  };

  const saveEdit = () => {
    if (editData) {
      onUpdateInfo(editData);
      setIsEditing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-300 border-8 border-[#8B5E3C]">
        
        {/* 상단 헤더: 국가 정보 */}
        <div className="bg-[#FEF5D4] p-8 text-[#3D3321] relative border-b-4 border-[#8B5E3C]/20">
          {!loading && step === 'discover' && (
            <div className="absolute top-6 right-6 flex gap-2">
              {role === 'admin' && !isEditing && (
                <button 
                  onClick={startEditing}
                  className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-all shadow-lg"
                  title="편집"
                >
                  <i className="fas fa-edit"></i>
                </button>
              )}
              <button 
                onClick={onClose}
                className="bg-white/50 hover:bg-white p-2 rounded-full transition-all border border-[#8B5E3C]/20"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
          <div className="flex items-center gap-6">
             <div className="text-6xl drop-shadow-md">{country.emoji}</div>
             <div>
                <h2 className="text-3xl font-black tracking-tight">{country.nativeName}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-[#8B5E3C] text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">{country.name}</span>
                  <span className="text-xs font-bold text-[#8B5E3C]">{country.cityName}</span>
                </div>
             </div>
          </div>
        </div>
        
        <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar bg-white">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-20 h-20 border-8 border-[#8B5E3C]/10 border-t-[#8B5E3C] rounded-full animate-spin mb-6"></div>
              <p className="text-[#8B5E3C] font-black text-xl animate-pulse">현지 가이드와 연결 중...</p>
              <p className="text-slate-400 text-sm mt-2">문화 정보를 수집하고 있습니다.</p>
            </div>
          ) : info ? (
            <>
              {/* 1단계: 문화 탐구 */}
              {step === 'discover' && (
                <div className="space-y-6">
                  {isEditing && editData ? (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-200">
                        <label className="block text-[10px] font-black text-blue-800 uppercase mb-1">인사말</label>
                        <input 
                          value={editData.greeting}
                          onChange={(e) => setEditData({...editData, greeting: e.target.value})}
                          className="w-full bg-white border-2 border-blue-100 rounded-xl px-3 py-2 font-bold text-blue-900"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200">
                          <label className="block text-[10px] font-black text-orange-800 uppercase mb-1">랜드마크</label>
                          <input 
                            value={editData.landmark}
                            onChange={(e) => setEditData({...editData, landmark: e.target.value})}
                            className="w-full bg-white border border-orange-100 rounded-lg px-2 py-1 text-sm font-bold"
                          />
                        </div>
                        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
                          <label className="block text-[10px] font-black text-emerald-800 uppercase mb-1">대표 음식</label>
                          <input 
                            value={editData.traditionalFood}
                            onChange={(e) => setEditData({...editData, traditionalFood: e.target.value})}
                            className="w-full bg-white border border-emerald-100 rounded-lg px-2 py-1 text-sm font-bold"
                          />
                        </div>
                      </div>
                      <div className="bg-[#FDFBF2] p-4 rounded-2xl border-2 border-[#D1C7A3]">
                        <label className="block text-[10px] font-black text-[#8B5E3C] uppercase mb-2">흥미로운 사실들</label>
                        {editData.interestingFacts.map((fact, idx) => (
                          <input 
                            key={idx}
                            value={fact}
                            onChange={(e) => {
                              const newFacts = [...editData.interestingFacts];
                              newFacts[idx] = e.target.value;
                              setEditData({...editData, interestingFacts: newFacts});
                            }}
                            className="w-full bg-white border border-[#D1C7A3]/30 rounded-lg px-3 py-2 text-sm font-bold mb-2"
                          />
                        ))}
                      </div>
                      <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200">
                        <label className="block text-[10px] font-black text-purple-800 uppercase mb-1">에티켓</label>
                        <textarea 
                          value={editData.etiquette}
                          onChange={(e) => setEditData({...editData, etiquette: e.target.value})}
                          className="w-full bg-white border border-purple-100 rounded-lg px-3 py-2 text-sm font-bold h-20"
                        />
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => setIsEditing(false)} className="flex-1 bg-slate-200 text-slate-500 font-black py-3 rounded-xl">취소</button>
                        <button onClick={saveEdit} className="flex-[2] bg-blue-500 text-white font-black py-3 rounded-xl shadow-lg">저장하기</button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="bg-blue-50 p-5 rounded-2xl border-2 border-blue-100 relative overflow-hidden">
                        <div className="absolute top-[-10px] right-[-10px] text-blue-100 text-6xl opacity-20">
                          <i className="fas fa-quote-right"></i>
                        </div>
                        <h3 className="font-black text-blue-800 text-sm mb-2 flex items-center gap-2">
                           <i className="fas fa-handshake"></i> 현지 인사말
                        </h3>
                        <p className="text-2xl font-black text-blue-900">"{info.greeting}"</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                          <h3 className="font-bold text-orange-800 text-[10px] uppercase mb-1">랜드마크</h3>
                          <p className="font-black text-orange-900 text-sm leading-tight">{info.landmark}</p>
                        </div>
                        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                          <h3 className="font-bold text-emerald-800 text-[10px] uppercase mb-1">대표 음식</h3>
                          <p className="font-black text-emerald-900 text-sm leading-tight">{info.traditionalFood}</p>
                        </div>
                      </div>

                      <div className="bg-[#FDFBF2] p-5 rounded-2xl border-2 border-[#D1C7A3]">
                        <h3 className="font-black text-[#8B5E3C] mb-4 flex items-center gap-2">
                          <i className="fas fa-book-open"></i> 흥미로운 문화 사실
                        </h3>
                        <ul className="space-y-4">
                          {info.interestingFacts.map((fact, idx) => (
                            <li key={idx} className="text-slate-700 text-sm flex gap-3 leading-snug items-start">
                              <span className="w-5 h-5 bg-[#8B5E3C] text-white text-[10px] flex-shrink-0 flex items-center justify-center rounded-full font-black">{idx + 1}</span>
                              {fact}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 flex items-start gap-3">
                        <i className="fas fa-info-circle text-purple-400 mt-1"></i>
                        <div>
                          <h3 className="font-black text-purple-800 text-[10px] uppercase tracking-wider">에티켓 주의사항</h3>
                          <p className="text-purple-700 text-sm leading-tight mt-1">{info.etiquette}</p>
                        </div>
                      </div>

                      <button 
                        onClick={() => setStep('quiz')}
                        className="w-full bg-[#8B5E3C] hover:bg-[#5C3D27] text-white font-black py-5 rounded-2xl transition-all shadow-[0_8px_0_rgb(61,51,33)] active:translate-y-[4px] active:shadow-[0_4px_0_rgb(61,51,33)] flex items-center justify-center gap-3 text-lg"
                      >
                        <i className="fas fa-gamepad"></i>
                        문화 퀴즈 풀기 (보상: 10만원)
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 2단계: 퀴즈 */}
              {step === 'quiz' && (
                <div className="space-y-8 py-4">
                  <div className="text-center">
                    <span className="bg-red-100 text-red-600 px-4 py-1 rounded-full text-xs font-black mb-4 inline-block animate-bounce">QUIZ TIME!</span>
                    <h3 className="text-2xl font-black text-[#3D3321] leading-tight mt-2 italic">
                      "{info.quiz.question}"
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {info.quiz.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedOption(idx)}
                        className={`p-5 rounded-2xl border-4 text-left font-black transition-all group flex items-center gap-4 ${
                          selectedOption === idx 
                            ? 'bg-[#8B5E3C] border-[#5C3D27] text-white scale-[1.02] shadow-lg' 
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-[#D1C7A3]'
                        }`}
                      >
                        <span className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-black border-2 ${
                          selectedOption === idx ? 'bg-white text-[#8B5E3C] border-white' : 'bg-slate-200 text-slate-500 border-slate-300'
                        }`}>
                          {idx + 1}
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>

                  <button 
                    onClick={handleQuizSubmit}
                    disabled={selectedOption === null}
                    className={`w-full font-black py-5 rounded-2xl transition-all text-xl shadow-lg ${
                      selectedOption === null 
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                        : 'bg-red-500 text-white hover:bg-red-600 shadow-[0_8px_0_rgb(185,28,28)] active:translate-y-[4px] active:shadow-[0_4px_0_rgb(185,28,28)]'
                    }`}
                  >
                    정답 제출하기
                  </button>
                </div>
              )}

              {/* 3단계: 결과 */}
              {step === 'result' && (
                <div className="flex flex-col items-center py-10 text-center animate-in zoom-in duration-500">
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center text-5xl mb-8 shadow-2xl ${
                    isCorrect ? 'bg-yellow-100 text-yellow-600 border-8 border-yellow-400' : 'bg-slate-100 text-slate-400 border-8 border-slate-300'
                  }`}>
                    <i className={`fas ${isCorrect ? 'fa-coins' : 'fa-heart-broken'}`}></i>
                  </div>
                  
                  <h3 className={`text-4xl font-black mb-4 ${isCorrect ? 'text-[#8B5E3C]' : 'text-slate-500'}`}>
                    {isCorrect ? '정답입니다!' : '오답입니다...'}
                  </h3>
                  
                  <p className="text-slate-500 font-bold text-lg mb-10 max-w-xs leading-relaxed">
                    {isCorrect 
                      ? '당신은 진정한 문화 전문가군요! 탐험 보상금을 획득했습니다.' 
                      : '아쉽네요! 문화 탐험에 더 집중해야겠어요. 보상금을 받지 못했습니다.'}
                  </p>

                  {isCorrect ? (
                    <div className="space-y-4 w-full max-w-sm mb-10">
                      <div className="bg-yellow-400 text-[#8B5E3C] rounded-2xl p-6 flex items-center gap-6 shadow-[0_10px_0_rgb(202,138,4)]">
                         <div className="bg-white/40 w-16 h-16 rounded-full flex items-center justify-center text-3xl">
                            <i className="fas fa-plus"></i>
                         </div>
                         <div className="text-left">
                            <p className="text-xs font-black text-[#8B5E3C]/80 uppercase">REWARD ACQUIRED</p>
                            <p className="text-3xl font-black">100,000 원</p>
                         </div>
                      </div>
                      
                      <div className="bg-white border-4 border-[#8B5E3C] rounded-2xl p-4 shadow-xl flex items-center gap-4 animate-bounce">
                        <div className="text-3xl">{country.emoji}</div>
                        <div className="text-left">
                          <p className="text-[10px] font-black text-[#8B5E3C] uppercase tracking-widest">New Culture Card</p>
                          <p className="text-lg font-black text-[#3D3321]">{country.nativeName} 카드 획득!</p>
                        </div>
                        <div className="ml-auto text-yellow-500">
                          <i className="fas fa-star"></i>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-100 text-slate-400 rounded-2xl p-6 flex items-center gap-6 mb-10 w-full max-w-sm border-2 border-dashed border-slate-300">
                       <div className="bg-slate-200 w-16 h-16 rounded-full flex items-center justify-center text-3xl">
                          <i className="fas fa-times"></i>
                       </div>
                       <div className="text-left">
                          <p className="text-xs font-black text-slate-400 uppercase">NO REWARD</p>
                          <p className="text-3xl font-black">0 원</p>
                       </div>
                    </div>
                  )}

                  <button 
                    onClick={onClose}
                    className="w-full bg-[#3D3321] text-white font-black py-5 rounded-2xl hover:bg-black transition-all shadow-xl text-lg"
                  >
                    여행 계속하기
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
               <i className="fas fa-wifi text-4xl text-red-500 mb-4 animate-pulse"></i>
               <p className="font-black text-red-600">통신 상태가 좋지 않습니다.<br/>다시 시도해 주세요.</p>
               <button onClick={onClose} className="mt-8 bg-[#8B5E3C] text-white px-8 py-3 rounded-xl font-black">닫기</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CountryModal;
