import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PlayerStats, Enemy, WordChallenge, DamageNumber, GameMode } from '../types';
import { generateWordBatch } from '../services/geminiService';
import { GameHUD } from './GameHUD';
import { DamageText } from './DamageText';
import { Swords, User, Bot, Loader2 } from 'lucide-react';

interface Props {
  onGameOver: (score: number, win: boolean) => void;
  mode: GameMode;
}

// Configuration
const MAX_TIME_PER_WORD = 15;
const PLAYER_MAX_HP = 100;
const BASE_ENEMY_HP = 120;

export const GameScreen: React.FC<Props> = ({ onGameOver, mode }) => {
  // --- State ---
  const [loading, setLoading] = useState(true);
  const [words, setWords] = useState<WordChallenge[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  
  const [timeLeft, setTimeLeft] = useState(MAX_TIME_PER_WORD);
  
  const [player, setPlayer] = useState<PlayerStats>({
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    score: 0,
    combo: 0,
    maxCombo: 0,
    level: 1,
    rankTitle: "四级萌新"
  });

  const [enemy, setEnemy] = useState<Enemy>({
    name: "AI 考霸",
    hp: BASE_ENEMY_HP,
    maxHp: BASE_ENEMY_HP,
    image: "",
    attackSpeed: 5, // Seconds
    difficulty: 0.5
  });

  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const [screenShake, setScreenShake] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'correct' | 'wrong' | null>(null);

  // --- Refs ---
  const questionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const enemyAttackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextWordTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Initialization ---
  useEffect(() => {
    startGame();
    return () => clearAllTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearAllTimers = () => {
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    if (enemyAttackTimerRef.current) clearInterval(enemyAttackTimerRef.current);
    if (nextWordTimeoutRef.current) clearTimeout(nextWordTimeoutRef.current);
  };

  const startGame = async () => {
    setLoading(true);
    
    // Configure Enemy based on Mode
    if (mode === GameMode.ARENA) {
        setEnemy({
            name: "LV.1 单词杀手",
            hp: 200,
            maxHp: 200,
            image: "",
            attackSpeed: 4, // Aggressive
            difficulty: 0.3
        });
        setPlayer(p => ({...p, rankTitle: "青铜 III"}));
    } else {
        setEnemy({
            name: "词汇守护者",
            hp: 150,
            maxHp: 150,
            image: "",
            attackSpeed: 8, // Slow
            difficulty: 0.1
        });
    }

    const newWords = await generateWordBatch(1);
    setWords(newWords);
    setCurrentIndex(0);
    prepareQuestion(newWords[0]);
    setLoading(false);
    startTimers();
  };

  const startTimers = () => {
    // Question Countdown
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    questionTimerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          handleTimeout();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    // Enemy AI Attack Logic (Simulated PvP)
    if (mode === GameMode.ARENA) {
        if (enemyAttackTimerRef.current) clearInterval(enemyAttackTimerRef.current);
        enemyAttackTimerRef.current = setInterval(() => {
            handleEnemyAttack();
        }, enemy.attackSpeed * 1000);
    }
  };

  const prepareQuestion = (wordData: WordChallenge) => {
    if (!wordData) return;
    const allOptions = [wordData.correctMeaning, ...wordData.wrongMeanings];
    setOptions(allOptions.sort(() => Math.random() - 0.5));
    setTimeLeft(MAX_TIME_PER_WORD);
    setSelectedOption(null);
    setAnswerStatus(null);
  };

  const handleEnemyAttack = () => {
      // Enemy "answers" a question correctly against you
      if (Math.random() > 0.3) { // 70% chance to hit
          const dmg = Math.floor(10 + Math.random() * 10);
          setPlayer(prev => {
              const newHp = prev.hp - dmg;
              if (newHp <= 0) {
                 setTimeout(() => onGameOver(prev.score, false), 500);
                 clearAllTimers();
                 return { ...prev, hp: 0 };
              }
              return { ...prev, hp: newHp };
          });
          triggerShake();
          spawnDamageText(`-${dmg}`, 20, 70, '#ef4444', true); // Red damage on player
      }
  };

  const spawnDamageText = (value: string | number, x: number, y: number, color: string, isCrit: boolean = false) => {
    const id = Date.now() + Math.random();
    setDamageNumbers(prev => [...prev, { id, value, x, y, color, isCrit }]);
    setTimeout(() => {
      setDamageNumbers(prev => prev.filter(dn => dn.id !== id));
    }, 1000);
  };

  const triggerShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 500);
  };

  const handleTimeout = () => {
    handleAnswer(null, true);
  };

  const handleAnswer = (option: string | null, isTimeout: boolean = false) => {
    // Stop Question Timer but keep Enemy Attack Timer running (PvP continues!)
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    
    const currentWord = words[currentIndex];
    const isCorrect = !isTimeout && option === currentWord.correctMeaning;

    setSelectedOption(option);
    setAnswerStatus(isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      // Attack Logic
      const comboMult = 1 + (player.combo * 0.1);
      const baseDmg = 30;
      const damage = Math.floor(baseDmg * comboMult);
      const scoreGain = Math.floor(100 * comboMult + timeLeft * 10);

      setPlayer(prev => ({
        ...prev,
        score: prev.score + scoreGain,
        combo: prev.combo + 1,
        maxCombo: Math.max(prev.maxCombo, prev.combo + 1)
      }));

      setEnemy(prev => {
        const newHp = prev.hp - damage;
        spawnDamageText(damage, 80, 20, '#eab308', player.combo > 3); // Yellow damage on Enemy
        if (newHp <= 0) {
           return { ...prev, hp: 0 };
        }
        return { ...prev, hp: newHp };
      });

    } else {
      // Mistake Logic
      const selfDmg = 15;
      triggerShake();
      spawnDamageText("MISS", 50, 50, '#94a3b8');
      spawnDamageText(`-${selfDmg}`, 20, 70, '#ef4444');
      
      setPlayer(prev => {
          const newHp = prev.hp - selfDmg;
          if (newHp <= 0) {
             setTimeout(() => onGameOver(prev.score, false), 500);
             clearAllTimers();
             return { ...prev, hp: 0 };
          }
          return { ...prev, hp: newHp, combo: 0 };
      });
    }

    // Delay for next word
    nextWordTimeoutRef.current = setTimeout(() => {
      if (player.hp <= 0) return;

      if (enemy.hp <= 0) {
          // Enemy Defeated / Level Up
          handleLevelUp();
      } else {
          // Next Word
          const nextIndex = currentIndex + 1;
          if (nextIndex < words.length) {
              setCurrentIndex(nextIndex);
              prepareQuestion(words[nextIndex]);
              // Restart Question Timer
              startTimers(); 
          } else {
              // Batch finished but enemy alive? Generate more words!
              fetchMoreWords();
          }
      }
    }, 1200);
  };

  const handleLevelUp = async () => {
      // Heal Player
      const heal = 30;
      setPlayer(prev => ({ 
          ...prev, 
          hp: Math.min(prev.maxHp, prev.hp + heal), 
          level: prev.level + 1,
          rankTitle: getRankTitle(prev.level + 1)
      }));
      spawnDamageText(`+${heal} HP`, 20, 60, '#22c55e');

      // Buff Enemy
      setEnemy(prev => ({
          ...prev,
          hp: prev.maxHp + 50,
          maxHp: prev.maxHp + 50,
          name: getEnemyName(player.level + 1),
          attackSpeed: Math.max(1.5, prev.attackSpeed - 0.5) // Gets faster
      }));

      await fetchMoreWords();
  };

  const fetchMoreWords = async () => {
      setLoading(true);
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);
      // Temporarily pause enemy attacks during loading? No, keeps tension, but maybe unfair. Let's pause.
      if (enemyAttackTimerRef.current) clearInterval(enemyAttackTimerRef.current);

      const newWords = await generateWordBatch(Math.min(player.level, 10));
      setWords(newWords);
      setCurrentIndex(0);
      prepareQuestion(newWords[0]);
      setLoading(false);
      startTimers();
  };

  const getRankTitle = (level: number) => {
      if (level < 2) return "倔强青铜";
      if (level < 4) return "秩序白银";
      if (level < 6) return "荣耀黄金";
      if (level < 8) return "尊贵铂金";
      return "最强王者";
  };

  const getEnemyName = (level: number) => {
      const names = ["四级路人", "单词刺客", "语法暴君", "听力梦魇", "阅读大魔王"];
      return names[Math.min(level - 1, names.length - 1)] || "最终BOSS";
  };

  // --- Render ---

  if (loading && words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen space-y-4 bg-slate-950 text-white">
        <Loader2 size={48} className="animate-spin text-blue-500" />
        <p className="text-lg font-bold animate-pulse">正在匹配对手...</p>
      </div>
    );
  }

  const currentWord = words[currentIndex] || { word: "LOADING", pronunciation: "", correctMeaning: "", wrongMeanings: [], exampleSentence: "" };

  return (
    <div className={`relative w-full h-screen flex flex-col items-center bg-slate-950 overflow-hidden ${screenShake ? 'shake-anim' : ''}`}>
      <DamageText numbers={damageNumbers} />
      
      {/* HUD Area */}
      <GameHUD player={player} enemy={enemy} />

      {/* Battle Visuals (Middle) */}
      <div className="flex-1 w-full flex flex-col items-center justify-center relative">
        
        {/* Enemy Avatar Representation */}
        <div className="relative mb-6">
            <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-red-500/50 flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)] float-anim">
                <Bot size={64} className="text-red-400" />
            </div>
            {mode === GameMode.ARENA && (
                <div className="absolute -right-4 top-0 bg-red-600 text-white text-xs px-2 py-1 rounded-full font-bold animate-bounce">
                    正在输入...
                </div>
            )}
        </div>

        {/* The Word Card */}
        <div className="z-10 bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-2xl text-center min-w-[300px] mb-6 transform transition-all hover:scale-105">
           <h2 className="text-4xl font-black text-white mb-2 tracking-wide">{currentWord.word}</h2>
           <p className="text-slate-400 font-mono bg-slate-800 inline-block px-3 py-1 rounded-lg">{currentWord.pronunciation}</p>
        </div>

        {/* Timer Line */}
        <div className="w-full h-1 bg-slate-800 absolute top-0 left-0">
             <div 
                className={`h-full transition-all duration-100 ease-linear ${timeLeft < 5 ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${(timeLeft / MAX_TIME_PER_WORD) * 100}%` }}
             />
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 gap-3 w-full px-4 max-w-md pb-8">
          {options.map((opt, idx) => {
            let stateStyle = "bg-slate-800/50 border-slate-700 text-slate-200 hover:bg-slate-700";
            
            if (answerStatus) {
              if (opt === currentWord.correctMeaning) {
                stateStyle = "bg-green-600/90 border-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]";
              } else if (opt === selectedOption) {
                stateStyle = "bg-red-600/90 border-red-500 text-white";
              } else {
                stateStyle = "bg-slate-900/30 opacity-40 border-transparent";
              }
            }

            return (
              <button
                key={idx}
                disabled={answerStatus !== null || loading}
                onClick={() => handleAnswer(opt)}
                className={`
                  relative w-full p-4 rounded-xl border-2 font-bold text-lg text-left transition-all duration-150
                  active:scale-[0.98] disabled:cursor-default
                  ${stateStyle}
                `}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs opacity-50">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
