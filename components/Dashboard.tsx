import React, { useState } from 'react';
import { SUPPLEMENTS, TIME_LABELS, INTERACTIONS } from '../constants';
import { Supplement } from '../types';

interface DashboardProps {
  checks: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
  today: string;
}

const Dashboard: React.FC<DashboardProps> = ({ checks, onToggleCheck, today }) => {
  const [showInteractions, setShowInteractions] = useState(false);

  const todayChecked = SUPPLEMENTS.filter(s => !s.paused && checks[`${today}_${s.id}`]).length;
  const todayTotal = SUPPLEMENTS.filter(s => !s.paused).length;
  const pct = todayTotal > 0 ? Math.round((todayChecked / todayTotal) * 100) : 0;

  return (
    <div className="p-3 pb-20">
      <div className="flex items-center gap-4 p-4 bg-surface/60 rounded-2xl border border-slate-800 mt-3 backdrop-blur-md">
        <div className="relative flex-shrink-0">
          <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="38" fill="none" stroke="#1e293b" strokeWidth="6" />
            <circle 
              cx="45" cy="45" r="38" fill="none" stroke={pct === 100 ? "#10b981" : "#06b6d4"} 
              strokeWidth="6"
              strokeDasharray={`${(pct / 100) * 239} 239`} 
              strokeLinecap="round"
              transform="rotate(-90 45 45)" 
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xl font-extrabold text-primary">
            {pct}%
          </div>
        </div>
        <div className="flex-1">
          <div className="text-base font-bold text-slate-100">{todayChecked}/{todayTotal} suplementos</div>
          <div className="text-xs text-slate-400 mt-1">
            {pct === 100 ? "Protocolo completo hoje! 🎉" : pct > 50 ? "Bom progresso, continue!" : "Não esqueça seus suplementos!"}
          </div>
        </div>
      </div>

      <button 
        onClick={() => setShowInteractions(!showInteractions)} 
        className="w-full p-2.5 bg-warning/10 border border-warning/30 rounded-xl text-warning text-sm font-semibold mt-2.5 hover:bg-warning/20 transition-colors"
      >
        ⚠️ {showInteractions ? "Ocultar" : "Ver"} Interações e Dicas
      </button>

      {showInteractions && (
        <div className="bg-surface/60 rounded-xl p-3 mt-2 flex flex-col gap-2">
          {INTERACTIONS.map((int, i) => (
            <div 
              key={i} 
              className={`flex items-start gap-2 p-2 border-l-4 bg-surface/40 text-xs rounded-r-lg ${
                int.type === "danger" ? "border-danger" : int.type === "warning" ? "border-warning" : "border-primary"
              }`}
            >
              <span>{int.type === "danger" ? "🚫" : int.type === "warning" ? "⚠️" : "ℹ️"}</span>
              <span className="text-slate-300 leading-relaxed">{int.msg}</span>
            </div>
          ))}
        </div>
      )}

      {Object.entries(TIME_LABELS).map(([timeKey, timeLabel]) => {
        const timeSups = SUPPLEMENTS.filter(s => s.time === timeKey);
        if (timeSups.length === 0) return null;
        return (
          <div key={timeKey} className="mt-4">
            <div className="text-xs font-bold text-slate-400 mb-1.5 tracking-wider uppercase">{timeLabel}</div>
            {timeSups.map(sup => {
              const checked = checks[`${today}_${sup.id}`];
              const isPaused = sup.paused;
              return (
                <button 
                  key={sup.id} 
                  onClick={() => !isPaused && onToggleCheck(sup.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border border-slate-800 border-l-4 mb-1.5 transition-all duration-200 ${
                    isPaused ? 'opacity-50 grayscale' : 'hover:scale-[1.01] active:scale-[0.99]'
                  } ${checked ? 'bg-success/10' : 'bg-surface/60'}`}
                  style={{ borderLeftColor: sup.color }}
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center text-xs font-black text-white transition-colors duration-200 ${
                      checked ? 'bg-success border-success' : 'border-slate-600'
                    }`}>
                      {checked && "✓"}
                    </div>
                    <div>
                      <div className={`text-sm font-semibold text-slate-200 ${isPaused ? 'line-through' : ''}`}>
                        <span className="mr-2">{sup.icon}</span>{sup.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{isPaused ? sup.pauseNote : sup.desc}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export default Dashboard;