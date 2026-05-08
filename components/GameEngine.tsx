
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { DifficultyLevel } from '../types';

interface GameEngineProps {
  onGameOver: (score: number) => void;
  onVictory: (score: number) => void;
  onCoinCollect: (amount: number) => void;
  onGemCollect: (amount: number) => void; 
  onObstaclePass?: () => void;
  playerSkin: string;
  skills: string[];
  difficulty: DifficultyLevel;
  isTutorial?: boolean;
}

const GameEngine: React.FC<GameEngineProps> = ({ onGameOver, onVictory, onCoinCollect, onGemCollect, onObstaclePass, playerSkin, skills, difficulty, isTutorial = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [displayScore, setDisplayScore] = useState(0); 
  const requestRef = useRef<number | undefined>(undefined);
  
  const [tutorialStep, setTutorialStep] = useState<'jump' | 'slide' | 'attack' | 'done'>(isTutorial ? 'jump' : 'done');
  const [isPausedForInput, setIsPausedForInput] = useState(false);
  const timeDilation = useRef(1);

  const screenShake = useRef(0);
  const impactFlash = useRef(0);
  const playerSquash = useRef(1); 
  const playerTrail = useRef<{x: number, y: number, w: number, h: number, alpha: number}[]>([]);
  const particles = useRef<{x: number, y: number, vx: number, vy: number, size: number, color: string, life: number}[]>([]);

  const config = {
    easy: { initialSpeed: 4.5, spawnRate: 150, multiplier: 1, winScore: 800 }, 
    normal: { initialSpeed: 7, spawnRate: 100, multiplier: 1.5, winScore: 2500 },
    hard: { initialSpeed: 10, spawnRate: 75, multiplier: 2.5, winScore: 5000 },
  }[difficulty];

  const scoreRef = useRef(0); 
  const obstacleAccumulator = useRef(0);

  const player = useRef({
    x: 80, baseX: 80, y: 200, width: 40, height: 60, dy: 0,
    jumpForce: -14, gravity: 0.7, grounded: false,
    hasShield: false, isAttacking: 0, isSliding: 0
  });

  const obstacles = useRef<any[]>([]); 
  const enemies = useRef<any[]>([]);   
  const collectibles = useRef<any[]>([]);
  const frameCount = useRef(0);
  const gameSpeed = useRef(config.initialSpeed);
  const isFinished = useRef(false);

  const createExplosion = (x: number, y: number, color: string) => {
    for (let i = 0; i < 15; i++) {
      particles.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        size: Math.random() * 5 + 2,
        color: color,
        life: 1.0
      });
    }
  };

  const handleInput = useCallback((action: 'jump' | 'slide' | 'attack') => {
    if (isFinished.current) return;

    if (isPausedForInput) {
      if (action !== tutorialStep) return; 
      const first = [...obstacles.current, ...enemies.current][0];
      if (first) first.wasTriggered = true;
      setIsPausedForInput(false);
      timeDilation.current = 1;
      if (tutorialStep === 'jump') {
        player.current.dy = player.current.jumpForce;
        player.current.grounded = false;
      } else if (tutorialStep === 'slide') {
        player.current.isSliding = 65;
        playerSquash.current = 1.8;
      } else if (tutorialStep === 'attack') {
        player.current.isAttacking = 35;
      }
      return;
    }

    if (action === 'jump') {
      if (player.current.grounded) {
        player.current.dy = player.current.jumpForce;
        player.current.grounded = false;
        player.current.isSliding = 0;
      }
    } else if (action === 'slide' && player.current.grounded) {
      player.current.isSliding = 65; 
      playerSquash.current = 1.8;
    } else if (action === 'attack') {
      if (player.current.isAttacking === 0) {
        player.current.isAttacking = 25; 
        player.current.isSliding = 0;
      }
    }
  }, [tutorialStep, isPausedForInput, isFinished.current]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.code;
      if (key === 'ArrowUp' || key === 'Space' || key === 'KeyW') handleInput('jump');
      if (key === 'ArrowDown' || key === 'KeyS') handleInput('slide');
      if (key === 'KeyX' || key === 'KeyF' || key === 'KeyZ' || key === 'Enter') handleInput('attack');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  const update = () => {
    if (isFinished.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const groundY = canvas.height - 80;
    const dt = isPausedForInput ? 0 : timeDilation.current;

    ctx.save();
    if (screenShake.current > 0) {
      ctx.translate((Math.random() - 0.5) * screenShake.current, (Math.random() - 0.5) * screenShake.current);
      screenShake.current *= 0.85;
    }
    ctx.clearRect(-100, -100, canvas.width + 200, canvas.height + 200);

    if (player.current.isAttacking > 0) {
      player.current.isAttacking -= dt;
      player.current.x = Math.min(player.current.baseX + 110, player.current.x + 18 * dt);
    } else {
      player.current.x = Math.max(player.current.baseX, player.current.x - 7 * dt);
      playerSquash.current += (1 - playerSquash.current) * 0.15 * dt;
    }

    if (player.current.isSliding > 0) player.current.isSliding -= dt;
    player.current.dy += player.current.gravity * dt;
    player.current.y += player.current.dy * dt;

    let pW = player.current.isSliding > 0 ? 75 : 40;
    let pH = player.current.isSliding > 0 ? 22 : 60;
    
    if (player.current.y + pH > groundY) {
      player.current.y = groundY - pH;
      player.current.dy = 0;
      player.current.grounded = true;
    }

    frameCount.current++;
    const effectiveSpeed = gameSpeed.current * dt;

    if (tutorialStep !== 'done' && [...obstacles.current, ...enemies.current].length === 0) {
      obstacleAccumulator.current += 1;
      if (obstacleAccumulator.current > 60) {
        obstacleAccumulator.current = 0;
        if (tutorialStep === 'jump') obstacles.current.push({ x: canvas.width, y: groundY - 35, w: 35, h: 35, type: 'spike', color: '#00f2ff', wasTriggered: false });
        else if (tutorialStep === 'slide') obstacles.current.push({ x: canvas.width, y: groundY - 120, w: 30, h: 80, type: 'laser', color: '#00f2ff', wasTriggered: false });
        else if (tutorialStep === 'attack') enemies.current.push({ x: canvas.width, y: groundY - 50, w: 50, h: 40, color: '#f43f5e', wasTriggered: false });
      }
    } else if (tutorialStep === 'done') {
      obstacleAccumulator.current += effectiveSpeed;
      if (obstacleAccumulator.current >= config.spawnRate * gameSpeed.current * 0.4) {
        obstacleAccumulator.current = 0;
        const rnd = Math.random();
        if (rnd < 0.3) obstacles.current.push({ x: canvas.width, y: groundY - 35, w: 35, h: 35, type: 'spike', color: '#00f2ff', wasTriggered: true });
        else if (rnd < 0.6) enemies.current.push({ x: canvas.width, y: groundY - 60 - Math.random() * 80, w: 50, h: 40, color: '#f43f5e', wasTriggered: true });
        else if (rnd < 0.8) obstacles.current.push({ x: canvas.width, y: groundY - 120, w: 30, h: 80, type: 'laser', color: '#00f2ff', wasTriggered: true });
        
        if (Math.random() < 0.45) {
          collectibles.current.push({ x: canvas.width, y: groundY - [30, 80, 130][Math.floor(Math.random()*3)], size: 16, type: Math.random() < 0.9 ? 'coin' : 'gem', color: '#fbbf24' });
        }
        gameSpeed.current += 0.008;
      }
    }

    if (tutorialStep !== 'done' && !isPausedForInput) {
      const first = [...obstacles.current, ...enemies.current][0];
      if (first && !first.wasTriggered && first.x < 420) setIsPausedForInput(true);
    }

    // UPDATE & RENDER
    for (let i = collectibles.current.length - 1; i >= 0; i--) {
      const item = collectibles.current[i];
      item.x -= effectiveSpeed;
      const dx = (player.current.x + pW/2) - item.x;
      const dy = (player.current.y + pH/2) - item.y;
      if (Math.sqrt(dx*dx + dy*dy) < 55) {
        if (item.type === 'coin') { onCoinCollect(10); scoreRef.current += 50; }
        else { onGemCollect(1); scoreRef.current += 250; }
        createExplosion(item.x, item.y, item.type === 'coin' ? '#fbbf24' : '#f43f5e');
        collectibles.current.splice(i, 1);
      } else if (item.x < -40) collectibles.current.splice(i, 1);
      else {
        ctx.fillStyle = item.type === 'coin' ? '#fbbf24' : '#f43f5e';
        ctx.beginPath(); ctx.arc(item.x, item.y, item.size/2, 0, Math.PI * 2); ctx.fill();
      }
    }

    for (let i = obstacles.current.length - 1; i >= 0; i--) {
      const obs = obstacles.current[i];
      obs.x -= effectiveSpeed;
      ctx.fillStyle = obs.color; ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      if (obs.x + obs.w < -50) {
        obstacles.current.splice(i, 1);
        if (tutorialStep === 'jump') setTutorialStep('slide');
        else if (tutorialStep === 'slide') setTutorialStep('attack');
      }
    }

    for (let i = enemies.current.length - 1; i >= 0; i--) {
      const enemy = enemies.current[i];
      enemy.x -= effectiveSpeed;
      ctx.fillStyle = enemy.color; ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
      if (player.current.isAttacking > 0 && (player.current.x + pW + 110 > enemy.x) && (player.current.x < enemy.x + enemy.w)) {
        enemies.current.splice(i, 1); 
        createExplosion(enemy.x + 25, enemy.y + 20, enemy.color);
        screenShake.current = 20; impactFlash.current = 0.8;
        scoreRef.current += 200; 
        if (tutorialStep === 'attack') setTutorialStep('done');
      } else if (enemy.x + enemy.w < -50) {
        enemies.current.splice(i, 1);
        if (tutorialStep === 'attack') setTutorialStep('done');
      }
    }

    if (!isPausedForInput) {
       for (const obj of [...obstacles.current, ...enemies.current]) {
          if (player.current.x < obj.x + obj.w && player.current.x + pW > obj.x && player.current.y < obj.y + obj.h && player.current.y + pH > obj.y) {
            if (tutorialStep === 'done') { isFinished.current = true; onGameOver(scoreRef.current); }
          }
       }
    }

    for (let i = particles.current.length - 1; i >= 0; i--) {
      const p = particles.current[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.04 * dt;
      if (p.life <= 0) particles.current.splice(i, 1);
      else { ctx.fillStyle = p.color; ctx.globalAlpha = p.life; ctx.fillRect(p.x, p.y, p.size, p.size); }
    }
    ctx.globalAlpha = 1.0;

    let mainColor = isPausedForInput ? '#fff' : (playerSkin === 'fire' ? '#f97316' : '#00f2ff');
    ctx.fillStyle = mainColor; ctx.shadowBlur = 15; ctx.shadowColor = mainColor;
    ctx.fillRect(player.current.x, (player.current.y + pH) - (pH * (1/playerSquash.current)), pW * playerSquash.current, pH * (1/playerSquash.current));
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, groundY, canvas.width, 80);
    ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 2; ctx.strokeRect(0, groundY, canvas.width, 1);

    if (isPausedForInput) {
      ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0, 0, canvas.width, groundY);
    }
    if (impactFlash.current > 0) {
      ctx.fillStyle = `rgba(255,255,255,${impactFlash.current * 0.3})`; ctx.fillRect(0,0, canvas.width, canvas.height);
      impactFlash.current -= 0.1 * dt;
    }

    ctx.restore();
    setDisplayScore(scoreRef.current);
    if (scoreRef.current >= config.winScore) { isFinished.current = true; onVictory(scoreRef.current); }
    else requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [tutorialStep, isPausedForInput]);

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden">
      {isPausedForInput && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center pointer-events-none">
          <div className="bg-black/90 border-y-4 border-cyan-500 w-full py-16 flex flex-col items-center gap-6 animate-in slide-in-from-top">
             <h2 className="text-5xl font-orbitron font-black italic text-center px-4 text-cyan-400 uppercase">
               {tutorialStep === 'jump' ? 'SALTE O OBSTÁCULO!' : tutorialStep === 'slide' ? 'DESLIZE POR BAIXO!' : 'ATAQUE O ALVO!'}
             </h2>
             <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-cyan-500 flex items-center justify-center text-4xl font-black text-slate-950 animate-bounce">
                  {tutorialStep === 'jump' ? '↑' : tutorialStep === 'slide' ? '↓' : '⚡'}
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Pressione o botão para continuar</p>
             </div>
          </div>
        </div>
      )}

      <div className="absolute top-0 left-0 right-0 z-30 p-6 flex flex-col items-center pointer-events-none">
        <div className="w-full max-w-xl flex items-center gap-4 bg-slate-900/40 p-3 rounded-full border border-white/5 backdrop-blur-md">
           <div className="bg-black/60 px-5 py-1.5 rounded-full border border-cyan-500/20 font-orbitron font-black text-white">{displayScore}</div>
           <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" style={{ width: `${(displayScore/config.winScore)*100}%` }}></div>
           </div>
           <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest pr-2">{tutorialStep !== 'done' ? 'SINCRONIZAÇÃO' : 'EM MISSÃO'}</div>
        </div>
      </div>

      <canvas ref={canvasRef} width={800} height={400} className="w-full h-full object-contain" />

      <div className="absolute bottom-8 left-0 right-0 px-6 sm:px-16 flex justify-between items-end z-40">
        <div className="flex gap-8">
           <button onPointerDown={(e) => { e.preventDefault(); handleInput('jump'); }} className="w-24 h-24 rounded-3xl bg-slate-900/40 border border-white/10 text-white active:bg-cyan-500 active:text-slate-950 transition-all shadow-xl backdrop-blur-sm"><i className="fas fa-arrow-up text-3xl"></i></button>
           <button onPointerDown={(e) => { e.preventDefault(); handleInput('slide'); }} className="w-24 h-24 rounded-3xl bg-slate-900/40 border border-white/10 text-white active:bg-cyan-500 active:text-slate-950 transition-all shadow-xl backdrop-blur-sm"><i className="fas fa-arrow-down text-3xl"></i></button>
        </div>
        <button onPointerDown={(e) => { e.preventDefault(); handleInput('attack'); }} className="w-28 h-28 rounded-full bg-slate-900/40 border border-white/10 text-white active:bg-rose-500 active:text-white transition-all shadow-2xl backdrop-blur-sm"><i className="fas fa-hand-fist text-5xl"></i></button>
      </div>
    </div>
  );
};

export default GameEngine;
