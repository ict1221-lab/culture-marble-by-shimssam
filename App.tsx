
import React, { useState, useEffect, useCallback } from 'react';
import { BOARD_COUNTRIES, BOARD_SIZE } from './constants';
import { PlayerState, CultureInfo, CountryData, ChatMessage, UserRole } from './types';
import { fetchCultureData } from './services/geminiService';
import Dice from './components/Dice';
import CountryModal from './components/CountryModal';
import Chat from './components/Chat';
import Login from './components/Login';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [player, setPlayer] = useState<PlayerState>({
    position: 15, // START 위치
    money: 100, // 초기 자금 100만원
    visitedCountries: []
  });
  
  const [isRolling, setIsRolling] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentCountryInfo, setCurrentCountryInfo] = useState<CultureInfo | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [gameMessage, setGameMessage] = useState<string | null>(null);

  // Admin & Chat States
  const [role, setRole] = useState<UserRole>('user');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [customCultureData, setCustomCultureData] = useState<Record<string, CultureInfo>>({});
  const [lastMilestone, setLastMilestone] = useState(100);

  // 자산 마일스톤 체크
  useEffect(() => {
    const milestones = [200, 300, 400, 500, 1000];
    const currentMoney = player.money;
    
    const reached = milestones.filter(m => currentMoney >= m && m > lastMilestone);
    if (reached.length > 0) {
      const highest = Math.max(...reached);
      setGameMessage(`🎊 축하합니다! 자산 ${highest}만원을 돌파했습니다! 🎊`);
      setLastMilestone(highest);
      setTimeout(() => setGameMessage(null), 4000);
    }
  }, [player.money, lastMilestone]);

  const handleLogin = (id: string, pw: string) => {
    if (id === 'ict1221' && pw === 'Epaldks0!') {
      setRole('admin');
      setIsLoggedIn(true);
      setGameMessage("🔐 관리자 계정으로 로그인되었습니다.");
      setTimeout(() => setGameMessage(null), 3000);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setRole('user');
    setIsLoggedIn(false);
    setGameMessage("🔓 로그아웃되었습니다.");
    setTimeout(() => setGameMessage(null), 3000);
  };

  const handleSendMessage = async (text: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: role === 'admin' ? 'admin' : 'user',
      text,
      timestamp: Date.now()
    };

    setChatMessages(prev => [...prev, newMessage]);

    if (role === 'user') {
      // AI Guide Response
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `You are a friendly "Culture Guide" for a world travel game. 
          The user is asking: "${text}". 
          Provide a helpful, concise answer in Korean about world cultures or the game.`,
        });
        
        const guideMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'guide',
          text: response.text || "죄송합니다. 답변을 생성하지 못했습니다.",
          timestamp: Date.now()
        };
        setChatMessages(prev => [...prev, guideMsg]);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const updateCountryInfo = (info: CultureInfo) => {
    const country = BOARD_COUNTRIES[player.position];
    setCustomCultureData(prev => ({
      ...prev,
      [country.name]: info
    }));
    setCurrentCountryInfo(info);
    setGameMessage(`✅ ${country.nativeName} 정보가 수정되었습니다.`);
    setTimeout(() => setGameMessage(null), 2000);
  };

  const movePlayer = useCallback(async (steps: number) => {
    setIsRolling(true);
    let currentSteps = 0;
    let currentPos = player.position;
    
    const moveStep = () => {
      if (currentSteps < steps) {
        currentPos = (currentPos + 1) % BOARD_SIZE;
        
        // 출발지(15번) 통과 시 처리
        let extraMoney = 0;
        if (currentPos === 15) {
          extraMoney = 5;
          setGameMessage("🚩 출발지를 통과했습니다! 문화자금 5만원 획득!");
          setTimeout(() => setGameMessage(null), 2000);
        }

        setPlayer(prev => ({
          ...prev,
          position: currentPos,
          money: prev.money + extraMoney
        }));
        
        currentSteps++;
        setTimeout(moveStep, 300);
      } else {
        setIsRolling(false);
        handleLanding(currentPos);
      }
    };

    setTimeout(moveStep, 300);
  }, [player.position]);

  const handleLanding = async (finalPosition: number) => {
    const country = BOARD_COUNTRIES[finalPosition];
    if (country.isSpecial) {
       if (country.specialType === 'flight') {
         setGameMessage("✈️ 비행기를 탔어요! 한번 더 주사위를 굴리세요.");
         setTimeout(() => setGameMessage(null), 3000);
         return;
       } else if (country.specialType === 'fund') {
         setGameMessage("💰 축하합니다! 문화기금 5만원을 획득하였습니다.");
         handleReward(5);
         setTimeout(() => setGameMessage(null), 3000);
         return;
       } else if (country.specialType === 'jail') {
         // 그린란드 무인도: 문화 탐구 모달을 띄우기 위해 return하지 않고 진행
         setGameMessage("🧊 무인도 그린란드에 도착했습니다!");
         setTimeout(() => setGameMessage(null), 2000);
       } else if (country.specialType === 'key') {
         // 컬쳐열쇠: 랜덤 국가로 이동
         const countryIndices = BOARD_COUNTRIES
           .map((c, i) => ({ isSpecial: c.isSpecial, index: i }))
           .filter(c => !c.isSpecial)
           .map(c => c.index);
         
         const randomIndex = countryIndices[Math.floor(Math.random() * countryIndices.length)];
         const targetCountry = BOARD_COUNTRIES[randomIndex];
         
         setGameMessage(`🔑 컬쳐열쇠! ${targetCountry.nativeName}(으)로 이동하였습니다.`);
         
         setTimeout(() => {
           setPlayer(prev => ({ ...prev, position: randomIndex }));
           setGameMessage(null);
           handleLanding(randomIndex);
         }, 2000);
         return;
       } else {
         return;
       }
    }

    setModalOpen(true);
    setIsLoadingInfo(true);
    try {
      // 관리자가 수정한 데이터가 있으면 그것을 사용, 없으면 AI 호출
      if (customCultureData[country.name]) {
        setCurrentCountryInfo(customCultureData[country.name]);
      } else {
        const info = await fetchCultureData(country.name);
        setCurrentCountryInfo(info);
      }
      
      setPlayer(prev => ({
        ...prev,
        visitedCountries: prev.visitedCountries.includes(country.name) 
          ? prev.visitedCountries 
          : [...prev.visitedCountries, country.name]
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingInfo(false);
    }
  };

  const handleReward = (amount: number) => {
    setPlayer(prev => ({
      ...prev,
      money: prev.money + amount
    }));
  };

  const handleDiceRoll = (value: number) => {
    movePlayer(value);
  };

  const closeModal = () => {
    setModalOpen(false);
    setCurrentCountryInfo(null);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF2] flex flex-col items-center p-4 md:p-8 font-sans text-[#3D3321]">
      {/* 상단 헤더: 자금 정보 강조 */}
      <header className="max-w-6xl w-full flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-b-4 border-[#8B5E3C]/10 pb-6">
        <div>
          <h1 className="text-5xl font-black flex items-center gap-4">
            <span className="bg-[#8B5E3C] text-white p-3 rounded-2xl shadow-2xl transform -rotate-3">
              <i className="fas fa-globe-asia"></i>
            </span>
            컬쳐마블
          </h1>
          <p className="text-[#8B5E3C] font-black mt-2 text-sm md:text-base bg-[#FEF5D4] px-3 py-1 rounded-full inline-block">주사위로 배우는 세계 문화와 자산 관리</p>
        </div>
        
        <div className="flex gap-4">
          {isLoggedIn ? (
            <button 
              onClick={handleLogout}
              className="bg-red-500 text-white px-6 py-2 rounded-full font-black text-xs shadow-lg hover:bg-red-600 transition-all flex items-center gap-2"
            >
              <i className="fas fa-sign-out-alt"></i> ADMIN LOGOUT
            </button>
          ) : (
            <button 
              onClick={() => setShowLogin(true)}
              className="bg-[#3D3321] text-white px-6 py-2 rounded-full font-black text-xs shadow-lg hover:bg-black transition-all flex items-center gap-2"
            >
              <i className="fas fa-lock"></i> ADMIN LOGIN
            </button>
          )}
          <div className="bg-white shadow-[0_10px_0_rgb(209,199,163)] border-4 border-[#8B5E3C]/20 rounded-[2rem] px-8 py-4 flex items-center gap-6">
            <div className="bg-yellow-400 text-white w-14 h-14 flex items-center justify-center rounded-2xl shadow-inner border-2 border-yellow-500 animate-pulse">
              <i className="fas fa-coins text-2xl"></i>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-black tracking-widest">나의 보유 자산</p>
              <p className="text-3xl font-black text-[#8B5E3C]">
                {player.money.toLocaleString()} <span className="text-base font-bold text-slate-500">만원</span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 게임 영역 */}
      <main className="flex-1 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">
        
        {/* 보드판 */}
        <div className="relative aspect-square bg-[#8B5E3C] border-[12px] border-[#3D3321] rounded-[3rem] shadow-[0_30px_60px_rgba(0,0,0,0.4)] p-3 overflow-hidden grid grid-cols-6 grid-rows-6 gap-1.5">
          
          {/* 중앙 영역 (지도 및 배너) */}
          <div className="col-start-2 col-end-6 row-start-2 row-end-6 relative flex flex-col items-center justify-between z-10 p-6 border-4 border-white/20 rounded-3xl overflow-hidden bg-[#E8DCC4]">
             {/* 세계 지도 배경 */}
             <div className="absolute inset-0 z-0">
                <img 
                   src="https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1000&q=80" 
                   className="w-full h-full object-cover opacity-50 grayscale"
                   alt="World Map"
                />
             </div>

             {/* 상단 두루마리 배너 */}
             <div className="relative z-10 w-full max-w-md mt-2">
                <div className="bg-[#C5A070] border-t-2 border-b-6 border-[#3D3321] shadow-2xl py-4 px-8 rounded-xl transform -rotate-1 whitespace-nowrap">
                   <h2 className="text-center font-black text-white text-2xl md:text-3xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
                     주사위로 떠나는 세계 탐험
                   </h2>
                </div>
                <div className="absolute -left-3 top-2 bottom-2 w-6 bg-[#A38258] rounded-full border-2 border-[#3D3321]/30"></div>
                <div className="absolute -right-3 top-2 bottom-2 w-6 bg-[#A38258] rounded-full border-2 border-[#3D3321]/30"></div>
             </div>

             {/* 중앙 주사위 및 콤파스 */}
             <div className="relative z-10 flex flex-col items-center">
                {gameMessage && (
                  <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-max bg-red-500 text-white px-6 py-3 rounded-2xl font-black shadow-2xl animate-bounce z-50 border-2 border-white">
                    {gameMessage}
                  </div>
                )}
                <div className="p-4 bg-white/30 backdrop-blur-md rounded-[2.5rem] border-2 border-white/50 shadow-2xl">
                   <Dice onRoll={handleDiceRoll} isRolling={isRolling} />
                </div>
                <div className="mt-6 flex flex-col items-center gap-2">
                   <i className="fas fa-compass text-6xl text-[#3D3321] animate-spin-slow"></i>
                   <div className="bg-[#3D3321] text-white px-6 py-2 rounded-full font-black text-xs uppercase tracking-[0.3em] shadow-lg">
                     {isRolling ? "탐험 중..." : "START EXPLORING"}
                   </div>
                </div>
             </div>

             {/* 하단 두루마리 배너 */}
             <div className="relative z-10 w-full max-w-sm mb-2">
                <div className="bg-[#D2B48C] border-t-6 border-b-2 border-[#3D3321] shadow-2xl py-5 px-10 rounded-2xl transform rotate-1 whitespace-nowrap">
                   <h2 className="text-center font-black text-[#3D3321] text-2xl md:text-3xl tracking-tight">
                     컬쳐마블 세계 여행
                   </h2>
                </div>
                <div className="absolute -left-4 top-3 bottom-3 w-8 bg-[#C5A070] rounded-full border-2 border-[#3D3321]/50"></div>
                <div className="absolute -right-4 top-3 bottom-3 w-8 bg-[#C5A070] rounded-full border-2 border-[#3D3321]/50"></div>
             </div>
          </div>

          {/* 보드판 칸 렌더링 */}
          {BOARD_COUNTRIES.slice(0, 6).map((country, idx) => (
             <Cell key={idx} country={country} index={idx} playerPosition={player.position} visited={player.visitedCountries.includes(country.name)} className={`col-start-${idx + 1} row-start-1`} />
          ))}
          
          {BOARD_COUNTRIES.slice(6, 10).map((country, idx) => (
             <Cell key={idx + 6} country={country} index={idx + 6} playerPosition={player.position} visited={player.visitedCountries.includes(country.name)} className={`col-start-6 row-start-${idx + 2}`} />
          ))}

          {BOARD_COUNTRIES.slice(10, 16).map((country, idx) => (
             <Cell key={idx + 10} country={country} index={idx + 10} playerPosition={player.position} visited={player.visitedCountries.includes(country.name)} className={`col-start-${6 - idx} row-start-6`} />
          ))}

          {BOARD_COUNTRIES.slice(16, 20).map((country, idx) => (
             <Cell key={idx + 16} country={country} index={idx + 16} playerPosition={player.position} visited={player.visitedCountries.includes(country.name)} className={`col-start-1 row-start-${5 - idx}`} />
          ))}
        </div>

        {/* 우측 사이드바: 상태 정보 */}
        <div className="flex flex-col gap-8">
          <div className="bg-white p-8 rounded-[2.5rem] border-4 border-[#D1C7A3]/30 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10 text-8xl">
                <i className="fas fa-id-card"></i>
             </div>
             <h3 className="text-xl font-black text-[#3D3321] mb-6 flex items-center gap-3 relative z-10">
               <i className="fas fa-clone text-[#8B5E3C]"></i>
               획득한 컬쳐 카드
             </h3>
             <div className="space-y-4 max-h-[350px] overflow-y-auto pr-3 custom-scrollbar relative z-10">
                {player.visitedCountries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 opacity-30">
                    <i className="fas fa-plane-departure text-4xl mb-3"></i>
                    <p className="text-sm font-black italic">여행을 떠나 카드를 모으세요!</p>
                  </div>
                ) : (
                  [...player.visitedCountries].reverse().map((name, idx) => {
                    const country = BOARD_COUNTRIES.find(c => c.name === name);
                    return (
                      <div key={idx} className="flex items-center gap-4 p-4 bg-[#FDFBF2] rounded-2xl border-2 border-[#D1C7A3]/40 hover:border-[#8B5E3C] transition-all group shadow-sm">
                        <div className="text-2xl group-hover:scale-110 transition-transform">{country?.emoji}</div>
                        <div className="flex flex-col">
                          <span className="font-black text-sm text-[#3D3321]">{country?.nativeName}</span>
                          <span className="text-[9px] text-[#8B5E3C] font-bold uppercase">{country?.name}</span>
                        </div>
                        <div className="ml-auto bg-[#8B5E3C] text-white text-[9px] font-black px-3 py-1 rounded-full shadow-inner">COLLECTED</div>
                      </div>
                    );
                  })
                )}
             </div>
          </div>

          <div className="bg-[#3D3321] p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden">
             <div className="absolute top-[-20px] left-[-20px] w-32 h-32 bg-white/5 rounded-full"></div>
             <h3 className="font-black mb-3 flex items-center gap-3 text-xl">
                <i className="fas fa-chart-line text-yellow-400"></i>
                글로벌 달성도
             </h3>
             <p className="text-white/60 text-xs font-bold leading-relaxed mb-6 uppercase tracking-wider">
               세계 여러 나라의 문화를 탐험하며 당신의 지식을 자산으로 바꾸세요!
             </p>
             <div className="flex items-center justify-between text-[11px] font-black text-white/40 mb-3">
                <span className="flex items-center gap-2">
                   <i className="fas fa-flag"></i> VISITED COUNTRIES
                </span>
                <span className="text-yellow-400">{player.visitedCountries.length} / {BOARD_COUNTRIES.filter(c => !c.isSpecial).length}</span>
             </div>
             <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-yellow-600 to-yellow-300 transition-all duration-1000 shadow-[0_0_20px_rgba(250,204,21,0.5)]" 
                  style={{ width: `${(player.visitedCountries.length / BOARD_COUNTRIES.filter(c => !c.isSpecial).length) * 100}%` }}
                ></div>
             </div>
          </div>
        </div>
      </main>

      {/* 문화 탐구 및 퀴즈 모달 */}
      {modalOpen && (
        <CountryModal 
          country={BOARD_COUNTRIES[player.position]} 
          info={currentCountryInfo}
          loading={isLoadingInfo}
          onClose={closeModal}
          onReward={handleReward}
          role={role}
          onUpdateInfo={updateCountryInfo}
        />
      )}

      {/* 채팅창 */}
      <Chat 
        role={role} 
        messages={chatMessages} 
        onSendMessage={handleSendMessage} 
      />

      {/* 로그인 모달 */}
      {showLogin && (
        <Login 
          onLogin={handleLogin} 
          onClose={() => setShowLogin(false)} 
        />
      )}

      <style>{`
        .animate-spin-slow {
          animation: spin 15s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #8B5E3C;
          border-radius: 10px;
          border: 2px solid #f1f1f1;
        }
      `}</style>
    </div>
  );
};

interface CellProps {
  country: CountryData;
  index: number;
  playerPosition: number;
  visited: boolean;
  className: string;
}

const Cell: React.FC<CellProps> = ({ country, index, playerPosition, visited, className }) => {
  const isPlayerHere = playerPosition === index;
  
  if (country.isSpecial) {
    return (
      <div className={`${className} ${country.color} rounded-2xl border-2 border-black/20 flex flex-col items-center justify-center p-1.5 relative shadow-sm overflow-hidden group`}>
        <span className="text-2xl md:text-3xl mb-1 group-hover:scale-110 transition-transform drop-shadow-sm">{country.emoji}</span>
        <span className="text-[10px] md:text-xs font-black text-[#3D3321] text-center leading-none uppercase tracking-tighter">{country.nativeName}</span>
        <span className="text-[8px] font-bold text-[#8B5E3C] mt-1 opacity-70 tracking-tighter uppercase">{country.cityName}</span>
        
        {isPlayerHere && (
           <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/20 backdrop-blur-[1px]">
              <div className="bg-[#8B5E3C] text-white rounded-full w-9 h-9 flex items-center justify-center shadow-2xl border-2 border-white animate-bounce">
                <i className="fas fa-map-pin text-sm"></i>
              </div>
           </div>
        )}
      </div>
    );
  }

  return (
    <div className={`${className} bg-[#FEF5D4] rounded-2xl border-4 border-black/5 relative flex flex-col items-center shadow-lg overflow-hidden group transition-all duration-300 hover:translate-y-[-2px] hover:shadow-xl`}>
       
       <div className="w-full h-[22%] bg-gradient-to-b from-[#F9EAB8] to-[#FEF5D4] flex items-center justify-center border-b border-black/5">
          <span className="text-sm group-hover:scale-125 transition-transform">{country.emoji}</span>
       </div>

       <div className="text-center px-1 mt-2">
         <span className="text-[11px] md:text-[12px] font-black text-[#3D3321] block leading-none tracking-tight">
           {country.nativeName}
         </span>
         <span className="text-[7px] md:text-[8px] font-bold text-[#3D3321]/40 uppercase tracking-widest block mt-1">
           {country.name}
         </span>
       </div>

       <div className="flex-1 flex items-center justify-center w-full px-2 py-1">
          <img 
            src={`https://flagcdn.com/w80/${country.code}.png`} 
            className="max-w-[85%] max-h-[18px] shadow-sm border border-black/10 rounded-sm" 
            alt={country.name} 
          />
       </div>

       <div className="w-full text-center bg-[#8B5E3C] py-1">
          <span className="text-[9px] font-black text-white/90 tracking-tighter uppercase">
            {country.cityName}
          </span>
       </div>

       {/* 이미 방문하여 퀴즈 통과한 곳 표시 */}
       {visited && !isPlayerHere && (
         <div className="absolute top-1 right-1">
            <i className="fas fa-certificate text-yellow-500 text-[12px] drop-shadow-md animate-pulse"></i>
         </div>
       )}

       {/* 플레이어 토큰 위치 */}
       {isPlayerHere && (
         <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/30 backdrop-blur-[1px]">
            <div className="bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-[0_4px_0_rgb(185,28,28)] border-2 border-white animate-bounce">
              <i className="fas fa-walking text-sm"></i>
            </div>
         </div>
       )}
    </div>
  );
};

export default App;
