
import React, { useState, useEffect, useCallback } from 'react';
import { GameState, PlayerStats, Mission, ShopItem, DifficultyLevel } from './types';
import GameEngine from './components/GameEngine';
import Shop from './components/Shop';
import HeroProfile from './components/HeroProfile';
import BattlePass from './components/BattlePass';
import Ranking from './components/Ranking';
import { generateDailyQuests } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('normal');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [loadingMissions, setLoadingMissions] = useState(true);
  
  const [stats, setStats] = useState<PlayerStats>({
    level: 1, xp: 0, coins: 20, gems: 0, highScore: 0, skin: 'default',
    unlockedSkins: ['default'],
    skills: [], battlePassXP: 0, battlePassLevel: 1, hasPremiumPass: false, unlockedRewards: [],
    isFirstTime: true
  });

  const [lastSessionResult, setLastSessionResult] = useState({ score: 0, coinsGained: 0, xpGained: 0, gemsGained: 0 });
  const [missions, setMissions] = useState<Mission[]>([]);

  useEffect(() => {
    let active = true;
    const fetchMissions = async () => {
      setLoadingMissions(true);
      try {
        const daily = await generateDailyQuests(stats.level);
        if (active) {
          setMissions(daily.map((m: any) => ({ ...m, current: 0, completed: false })));
          setLoadingMissions(false);
        }
      } catch (e) {
        if (active) setLoadingMissions(false);
      }
    };
    fetchMissions();
    return () => { active = false; };
  }, [stats.level]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotify = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
  };

  const updateMissionProgress = useCallback((type: string, amount: number) => {
    setMissions(prev => prev.map(m => {
      if (m.type === type && !m.completed) {
        const newProgress = m.current + amount;
        if (newProgress >= m.target) {
          showNotify(`DESAFIO OK: ${m.title}!`, "success");
          setStats(s => ({ ...s, coins: s.coins + m.reward }));
          return { ...m, current: m.target, completed: true };
        }
        return { ...m, current: newProgress };
      }
      return m;
    }));
  }, []);

  const handlePurchase = (item: ShopItem) => {
    setStats(prev => {
      const next = { ...prev };
      const balance = item.currency === 'coins' ? next.coins : next.gems;
      
      if (balance < item.price) {
        showNotify("Saldo insuficiente!", "error");
        return prev;
      }

      if (item.currency === 'coins') next.coins -= item.price;
      else next.gems -= item.price;
      
      if (item.category === 'skin') {
        const skinId = item.id.replace('skin_', '');
        if (!next.unlockedSkins.includes(skinId)) {
          next.unlockedSkins = [...next.unlockedSkins, skinId];
        }
        next.skin = skinId;
        showNotify(`${item.name.toUpperCase()} EQUIPADO!`, "success");
      } else {
        if (!next.skills.includes(item.id)) {
          next.skills = [...next.skills, item.id];
        }
        showNotify(`${item.name.toUpperCase()} ADQUIRIDO!`, "success");
      }
      return { ...next };
    });
  };

  const finalizeGame = () => {
    if (stats.isFirstTime) {
      setStats(prev => ({ ...prev, isFirstTime: false }));
    }
  };

  const handleGameOver = (finalScore: number) => {
    finalizeGame();
    const coinsGained = Math.floor(finalScore / 10);
    const xpGained = Math.floor(finalScore / 5);
    updateMissionProgress('SCORE', finalScore);
    setLastSessionResult({ score: finalScore, coinsGained, xpGained, gemsGained: 0 });
    setStats(prev => {
      const newXp = prev.xp + xpGained;
      return {
        ...prev,
        coins: prev.coins + coinsGained,
        highScore: Math.max(prev.highScore, finalScore),
        xp: newXp,
        level: Math.floor(newXp / 1000) + 1,
        battlePassXP: prev.battlePassXP + xpGained,
        battlePassLevel: Math.floor((prev.battlePassXP + xpGained) / 1000) + 1
      };
    });
    setGameState(GameState.GAME_OVER);
  };

  const handleVictory = (finalScore: number) => {
    finalizeGame();
    const coinsGained = Math.floor(finalScore / 5);
    const xpGained = Math.floor(finalScore / 2);
    updateMissionProgress('SCORE', finalScore);
    setLastSessionResult({ score: finalScore, coinsGained, xpGained, gemsGained: 5 });
    setStats(prev => ({
      ...prev,
      coins: prev.coins + coinsGained,
      gems: prev.gems + 5,
      highScore: Math.max(prev.highScore, finalScore),
      xp: prev.xp + xpGained,
      level: Math.floor((prev.xp + xpGained) / 1000) + 1,
      battlePassXP: prev.battlePassXP + xpGained,
      battlePassLevel: Math.floor((prev.battlePassXP + xpGained) / 1000) + 1
    }));
    setGameState(GameState.VICTORY);
  };

  const startPlayFlow = () => {
    if (stats.isFirstTime) {
      setDifficulty('easy');
      setGameState(GameState.PLAYING);
      showNotify("INICIANDO TUTORIAL: MODO BRISA", "success");
    } else {
      setGameState(GameState.DIFFICULTY_SELECT);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-slate-950 text-white overflow-hidden relative font-rajdhani">
      {notification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-xl font-orbitron font-black text-[10px] shadow-2xl border bg-cyan-500 text-slate-950 border-cyan-400 animate-in slide-in-from-top duration-300">
          {notification.message}
        </div>
      )}

      {gameState !== GameState.PLAYING && (
        <nav className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-slate-900/60 backdrop-blur-md z-40 shrink-0">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setGameState(GameState.HERO)}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-orbitron font-black text-xs border border-white/20">
              {stats.level}
            </div>
            <div className="hidden sm:block">
              <p className="text-[10px] font-black uppercase text-slate-500">Explorador</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-yellow-500/20">
              <i className="fas fa-coins text-yellow-400 text-xs"></i>
              <span className="font-orbitron font-bold text-xs">{stats.coins}</span>
            </div>
            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-fuchsia-500/20">
              <i className="fas fa-gem text-fuchsia-500 text-xs"></i>
              <span className="font-orbitron font-bold text-xs text-fuchsia-400">{stats.gems}</span>
            </div>
          </div>
        </nav>
      )}

      <main className="flex-1 relative flex flex-col items-center justify-center">
        {gameState === GameState.MENU && (
          <div className="w-full max-w-2xl flex flex-col items-center text-center space-y-8 animate-in fade-in p-4">
            <div className="space-y-2">
              <p className="text-cyan-500 font-orbitron font-bold tracking-[0.5em] uppercase text-[10px]">Multiverso Velocity</p>
              <h1 className="text-6xl sm:text-8xl font-orbitron font-black italic text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-600">VELOCITY</h1>
            </div>

            <div className="flex flex-col gap-4 w-full items-center">
              <button 
                onClick={startPlayFlow} 
                className="w-64 h-20 bg-cyan-500 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-4 group border-b-8 border-blue-700"
              >
                <span className="text-3xl font-orbitron font-black text-slate-950 uppercase italic">JOGAR</span>
                <i className="fas fa-play text-slate-950/40 text-2xl group-hover:translate-x-2 transition-transform"></i>
              </button>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => setGameState(GameState.RANKING)}
                  className="px-8 py-3 rounded-2xl bg-slate-900 border border-white/10 text-[10px] font-orbitron font-black text-slate-400 hover:text-white uppercase tracking-widest flex items-center gap-2 transition-all hover:border-yellow-500/40"
                >
                  <i className="fas fa-trophy text-yellow-500"></i> Ranking Global
                </button>
              </div>
            </div>

            <div className="w-full max-w-sm glass-card p-5 rounded-[2.5rem] border border-white/10 shadow-2xl">
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-[10px] font-orbitron font-black text-cyan-400 uppercase tracking-widest italic">Missões Ativas</span>
                {loadingMissions && <i className="fas fa-circle-notch animate-spin text-[10px] text-slate-600"></i>}
              </div>
              <div className="space-y-3">
                {missions.length > 0 ? missions.slice(0, 2).map((m) => (
                  <div key={m.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${m.completed ? 'bg-cyan-500/10 border-cyan-500/20' : 'bg-black/30 border-white/5'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${m.completed ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-cyan-500'}`}>
                      <i className={`fas ${m.completed ? 'fa-check' : 'fa-bolt'}`}></i>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-bold text-[11px] uppercase text-white truncate">{m.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 bg-black/50 rounded-full overflow-hidden">
                           <div className="h-full bg-cyan-500" style={{ width: `${(m.current/m.target)*100}%` }}></div>
                        </div>
                        <span className="text-[9px] font-black text-yellow-400">+{m.reward}</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="h-16 flex items-center justify-center text-slate-600 font-bold text-[10px] uppercase italic animate-pulse">A carregar desafios...</div>
                )}
              </div>
            </div>
          </div>
        )}

        {gameState === GameState.PLAYING && (
          <GameEngine 
            onGameOver={handleGameOver} 
            onVictory={handleVictory} 
            onCoinCollect={(a) => { setStats(s => ({ ...s, coins: s.coins + a })); updateMissionProgress('COINS', a/5); }} 
            onGemCollect={(a) => { setStats(s => ({ ...s, gems: s.gems + a })); updateMissionProgress('GEMS', a); }}
            onObstaclePass={() => updateMissionProgress('OBSTACLES', 1)}
            playerSkin={stats.skin} 
            skills={stats.skills} 
            difficulty={difficulty}
            isTutorial={stats.isFirstTime}
          />
        )}

        {gameState === GameState.DIFFICULTY_SELECT && (
          <div className="text-center space-y-6 max-w-sm w-full bg-slate-900/98 p-10 rounded-[3.5rem] border border-white/10 shadow-2xl animate-in zoom-in mx-4">
            <h2 className="text-2xl font-orbitron font-black text-white uppercase italic tracking-widest">NÍVEL DE ENERGIA</h2>
            <div className="flex flex-col gap-4">
              {['easy', 'normal', 'hard'].map((lv) => {
                const isLocked = (lv === 'normal' && stats.level < 5) || (lv === 'hard' && stats.level < 10);
                const reqLevel = lv === 'normal' ? 5 : 10;
                
                return (
                  <button 
                    key={lv} 
                    disabled={isLocked}
                    onClick={() => { if(!isLocked) { setDifficulty(lv as DifficultyLevel); setGameState(GameState.PLAYING); } }} 
                    className={`p-5 rounded-2xl border-2 transition-all text-left flex justify-between items-center group ${isLocked ? 'bg-slate-900/50 border-white/5 opacity-50 cursor-not-allowed' : 'bg-slate-800 border-white/5 hover:border-cyan-500'}`}
                  >
                    <div className="flex flex-col">
                      <span className="font-orbitron font-black uppercase italic text-xl text-white">
                        {lv === 'easy' ? 'BRISA' : lv === 'normal' ? 'SONIC' : 'FÚRIA'}
                      </span>
                      {isLocked && (
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-1 flex items-center gap-1">
                          <i className="fas fa-lock text-[8px]"></i> Requer Nível {reqLevel}
                        </span>
                      )}
                    </div>
                    {!isLocked ? (
                      <i className="fas fa-chevron-right text-slate-600 group-hover:translate-x-2 transition-transform"></i>
                    ) : (
                      <i className="fas fa-shield-halved text-slate-700"></i>
                    )}
                  </button>
                );
              })}
            </div>
            <button onClick={() => setGameState(GameState.MENU)} className="text-[10px] font-black text-slate-500 uppercase tracking-widest pt-4">VOLTAR</button>
          </div>
        )}

        {(gameState === GameState.VICTORY || gameState === GameState.GAME_OVER) && (
          <div className="text-center space-y-8 max-w-sm w-full bg-slate-900/98 p-12 rounded-[4rem] border-2 shadow-2xl animate-in fade-in mx-4 border-cyan-500">
             <h2 className="text-4xl font-orbitron font-black italic uppercase text-cyan-400">
               {gameState === GameState.VICTORY ? 'MISSÃO OK' : 'FALHOU'}
             </h2>
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/50 p-5 rounded-3xl border border-white/5">
                   <p className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest">PONTOS</p>
                   <p className="font-orbitron font-bold text-3xl">{lastSessionResult.score}</p>
                </div>
                <div className="bg-black/50 p-5 rounded-3xl border border-white/5">
                   <p className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest">MOEDAS</p>
                   <p className="font-orbitron font-bold text-3xl text-yellow-400">+{lastSessionResult.coinsGained}</p>
                </div>
             </div>
             <button onClick={() => setGameState(GameState.MENU)} className="w-full py-6 rounded-3xl font-orbitron font-black text-slate-950 uppercase italic tracking-widest bg-cyan-500 active:scale-95 transition-all shadow-lg shadow-cyan-500/20">
               VOLTAR À BASE
             </button>
          </div>
        )}
      </main>

      {gameState !== GameState.PLAYING && (
        <footer className="h-20 bg-slate-900/90 backdrop-blur-xl border-t border-white/5 flex items-center justify-around z-40 shrink-0">
          <button onClick={() => setGameState(GameState.MENU)} className={`flex-1 flex flex-col items-center gap-1.5 ${gameState === GameState.MENU ? 'text-cyan-400' : 'text-slate-500'}`}>
            <i className="fas fa-home text-2xl"></i>
            <span className="text-[9px] font-black uppercase tracking-widest">Base</span>
          </button>
          <button onClick={() => setGameState(GameState.HERO)} className={`flex-1 flex flex-col items-center gap-1.5 ${gameState === GameState.HERO ? 'text-cyan-400' : 'text-slate-500'}`}>
            <i className="fas fa-user-astronaut text-2xl"></i>
            <span className="text-[9px] font-black uppercase tracking-widest">Herói</span>
          </button>
          <button onClick={() => setGameState(GameState.SHOP)} className={`flex-1 flex flex-col items-center gap-1.5 ${gameState === GameState.SHOP ? 'text-rose-500' : 'text-slate-500'}`}>
            <i className="fas fa-shopping-cart text-2xl"></i>
            <span className="text-[9px] font-black uppercase tracking-widest">Loja</span>
          </button>
          <button onClick={() => setGameState(GameState.BATTLE_PASS)} className={`flex-1 flex flex-col items-center gap-1.5 ${gameState === GameState.BATTLE_PASS ? 'text-purple-400' : 'text-slate-500'}`}>
            <i className="fas fa-scroll text-2xl"></i>
            <span className="text-[9px] font-black uppercase tracking-widest">Passe</span>
          </button>
        </footer>
      )}

      {gameState === GameState.SHOP && (
        <Shop onClose={() => setGameState(GameState.MENU)} coins={stats.coins} gems={stats.gems} ownedSkills={stats.skills} unlockedSkins={stats.unlockedSkins} currentSkin={stats.skin} onBuy={handlePurchase} />
      )}
      {gameState === GameState.HERO && (
        <HeroProfile stats={stats} onClose={() => setGameState(GameState.MENU)} onSelectSkin={(skin) => { setStats(s => ({ ...s, skin })); showNotify(`EQUIPADO: ${skin.toUpperCase()}!`, "success"); }} />
      )}
      {gameState === GameState.BATTLE_PASS && (
        <BattlePass stats={stats} onClose={() => setGameState(GameState.MENU)} onClaim={(id, type, amt) => { setStats(s => ({ ...s, unlockedRewards: [...s.unlockedRewards, id], coins: type === 'coins' ? s.coins + amt : s.coins, gems: type === 'gems' ? s.gems + amt : s.gems })); showNotify("PRÉMIO RESGATADO!", "success"); }} />
      )}
      {gameState === GameState.RANKING && (
        <Ranking onClose={() => setGameState(GameState.MENU)} playerScore={stats.highScore} />
      )}
    </div>
  );
};

export default App;
