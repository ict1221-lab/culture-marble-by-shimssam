
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (id: string, pw: string) => boolean;
  onClose: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onClose }) => {
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(id, pw)) {
      onClose();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
      <div className="bg-white rounded-[2.5rem] border-8 border-[#3D3321] shadow-2xl max-w-sm w-full p-8 animate-in zoom-in duration-300">
        <div className="text-center mb-8">
          <div className="bg-[#8B5E3C] text-white w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-4 shadow-xl transform -rotate-6">
            <i className="fas fa-user-shield"></i>
          </div>
          <h2 className="text-2xl font-black text-[#3D3321]">관리자 로그인</h2>
          <p className="text-slate-400 text-sm font-bold mt-1">콘텐츠 편집 권한을 획득하세요</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-[#8B5E3C] uppercase tracking-widest mb-1 ml-1">Admin ID</label>
            <input
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="w-full bg-slate-50 border-4 border-slate-100 rounded-2xl px-5 py-3 font-black text-[#3D3321] focus:outline-none focus:border-[#8B5E3C] transition-all"
              placeholder="아이디를 입력하세요"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-[#8B5E3C] uppercase tracking-widest mb-1 ml-1">Password</label>
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="w-full bg-slate-50 border-4 border-slate-100 rounded-2xl px-5 py-3 font-black text-[#3D3321] focus:outline-none focus:border-[#8B5E3C] transition-all"
              placeholder="비밀번호를 입력하세요"
            />
          </div>

          {error && (
            <p className="text-red-500 text-xs font-black text-center animate-shake">
              아이디 또는 비밀번호가 일치하지 않습니다.
            </p>
          )}

          <div className="flex gap-3 pt-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 text-slate-400 font-black py-4 rounded-2xl hover:bg-slate-200 transition-all"
            >
              취소
            </button>
            <button 
              type="submit"
              className="flex-[2] bg-[#8B5E3C] text-white font-black py-4 rounded-2xl shadow-[0_6px_0_rgb(61,51,33)] hover:bg-[#5C3D27] active:translate-y-[2px] active:shadow-[0_4px_0_rgb(61,51,33)] transition-all"
            >
              로그인
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
