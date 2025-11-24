import React from 'react';
import { GameState, GameMode } from '../types';
import { Swords, Zap, Skull, BookOpen, Crown, Smartphone } from 'lucide-react';

interface Props {
  onStart: (mode: GameMode) => void;
  gameState: GameState;
  score: number;
}

export const Menu: React.FC<Props> = ({ onStart, gameState, score }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 relative overflow-hidden p-4">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 text-9xl font-serif">CET</div>
        <div className="absolute bottom-20 right-20 text-9xl font-serif">4</div>
      </div>

      <div className="z-10 text-center space-y-8 animate-fade-in-up w-full max-w-md">
        <div className="space-y-2">
           <div className="flex justify-center mb-6">
             <div className="bg-gradient-to-br from-orange-500 to-red-600 p-5 rounded-2xl shadow-[0_0_40px_rgba(249,115,22,0.4)] rotate-3">
               <Swords size={64} className="text-white drop-shadow-lg" />
             </div>
           </div>
          <h1 className="text-5xl font-black text-white drop-shadow-xl tracking-tighter">
            单词<span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">大乱斗</span>
          </h1>
          <p className="text-lg text-slate-400 font-medium tracking-widest uppercase">CET-4 Vocabulary Saga</p>
        </div>

        {gameState === GameState.MENU && (
          <div className="space-y-4 w-full px-4">
            <button
              onClick={() => onStart(GameMode.STORY)}
              className="w-full group relative px-8 py-5 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-xl text-white font-bold text-xl shadow-lg hover:shadow-blue-500/30 hover:-translate-y-1 transition-all duration-200 active:scale-95 border border-blue-500/30"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-3">
                  <BookOpen className="group-hover:text-blue-300 transition-colors" />
                  <span>闯关练习</span>
                </span>
                <span className="text-xs bg-blue-900/50 px-2 py-1 rounded text-blue-200">基础</span>
              </div>
            </button>

            <button
              onClick={() => onStart(GameMode.ARENA)}
              className="w-full group relative px-8 py-5 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl text-white font-bold text-xl shadow-lg hover:shadow-orange-500/30 hover:-translate-y-1 transition-all duration-200 active:scale-95 border border-orange-500/30"
            >
              <div className="flex items-center justify-between">
                 <span className="flex items-center gap-3">
                  <Swords className="group-hover:text-yellow-300 transition-colors animate-pulse" />
                  <span>排位对战</span>
                </span>
                <span className="text-xs bg-red-900/50 px-2 py-1 rounded text-red-200">PvP</span>
              </div>
              <div className="absolute top-0 right-0 -mt-2 -mr-2 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-yellow-500"></span>
              </div>
            </button>
            
            <div className="mt-8 pt-6 border-t border-slate-800 text-slate-500 text-sm flex flex-col items-center gap-2">
               <Smartphone size={16} />
               <span>安卓用户：点击浏览器菜单 "添加到主屏幕" 即可安装</span>
            </div>
          </div>
        )}

        {(gameState === GameState.DEFEAT || gameState === GameState.VICTORY) && (
          <div className="bg-slate-900/90 backdrop-blur-xl p-8 rounded-2xl border border-slate-700 shadow-2xl w-full">
            <div className="mb-8">
               {gameState === GameState.VICTORY ? (
                   <Crown size={56} className="text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
               ) : (
                   <Skull size={56} className="text-slate-500 mx-auto mb-4" />
               )}
              <h2 className={`text-4xl font-black ${gameState === GameState.VICTORY ? 'text-yellow-400' : 'text-slate-400'}`}>
                {gameState === GameState.VICTORY ? '大获全胜' : '战斗失败'}
              </h2>
              <div className="mt-6 p-4 bg-slate-800 rounded-lg">
                <p className="text-slate-400 text-sm uppercase">Final Score</p>
                <p className="text-4xl font-mono text-white tracking-widest">{score}</p>
              </div>
            </div>
            <div className="grid gap-3">
              <button
                onClick={() => onStart(GameMode.ARENA)}
                className="w-full py-4 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl font-bold text-white transition-all hover:scale-[1.02]"
              >
                再战一局
              </button>
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3 bg-transparent hover:bg-slate-800 rounded-xl font-medium text-slate-400 transition-colors"
              >
                返回主页
              </button>
            </div>
          </div>
        )}
        
        {gameState === GameState.API_KEY_ERROR && (
           <div className="text-red-400 bg-red-950/50 p-6 rounded-xl border border-red-500/30 backdrop-blur-sm">
             <h3 className="font-bold text-lg mb-2">服务不可用</h3>
             <p className="text-sm">未检测到 API Key，无法连接到 Gemini 题库。</p>
           </div>
        )}
      </div>
    </div>
  );
};
