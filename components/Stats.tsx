import React, { useState } from 'react';
import { LAB_REFS, SUPPLEMENTS, SYMPTOMS } from '../constants';
import { SymptomEntry, LabEntry, LabReference } from '../types';

interface StatsProps {
  labs: LabEntry[];
  symptoms: SymptomEntry[];
  checks: Record<string, boolean>;
  onReset: () => void;
}

const Stats: React.FC<StatsProps> = ({ labs, symptoms, checks, onReset }) => {
  const [statsRange, setStatsRange] = useState(7);

  const getStreakDays = () => {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const dateStr = d.toISOString().split("T")[0];
      const activeSupps = SUPPLEMENTS.filter(s => !s.paused);
      const dayChecks = activeSupps.length > 0 && activeSupps.every(s => checks[`${dateStr}_${s.id}`]);
      
      if (dayChecks) { 
        streak++; 
        d.setDate(d.getDate() - 1); 
      } else if (i === 0) { 
        // Allow streak to be kept if today isn't over yet/fully checked, check yesterday
        d.setDate(d.getDate() - 1); 
        continue; 
      } else {
        break; 
      }
    }
    return streak;
  };

  const recentSymptomAvg = () => {
    const cutoff = Date.now() - (statsRange * 86400000);
    const recent = symptoms.filter(s => s.ts > cutoff);
    if (recent.length === 0) return {};
    const totals: Record<string, { sum: number; count: number }> = {};
    recent.forEach(s => {
      Object.entries(s.items).forEach(([k, v]) => {
        const val = v as number;
        if (val > 0) { 
          totals[k] = totals[k] || { sum: 0, count: 0 }; 
          totals[k].sum += val; 
          totals[k].count++; 
        }
      });
    });
    const avgs: Record<string, string> = {};
    Object.entries(totals).forEach(([k, v]) => { avgs[k] = (v.sum / v.count).toFixed(1); });
    return avgs;
  };

  const avgEnergy = () => {
    const cutoff = Date.now() - (statsRange * 86400000);
    const recent = symptoms.filter(s => s.ts > cutoff);
    if (recent.length === 0) return null;
    return (recent.reduce((a, s) => a + (s.energy || 5), 0) / recent.length).toFixed(1);
  };

  const getLabStatus = (ref: LabReference, value: number) => {
    if (ref.inverted) {
      if (value > ref.critical) return "critical";
      if (value > ref.max) return "high";
      if (value >= ref.idealMin && value <= ref.idealMax) return "ideal";
      if (value >= ref.min) return "normal";
      return "low";
    }
    if (value < ref.critical) return "critical";
    if (value < ref.min) return "low";
    if (value >= ref.idealMin && value <= ref.idealMax) return "ideal";
    if (value <= ref.max) return "normal";
    return "high";
  };

  const statusColor = (s: string) => ({ critical: "#ef4444", low: "#f59e0b", ideal: "#10b981", normal: "#06b6d4", high: "#f97316" }[s] || "#64748b");
  const statusLabel = (s: string) => ({ critical: "CRÍTICO", low: "BAIXO", ideal: "IDEAL", normal: "NORMAL", high: "ALTO" }[s] || "—");

  const latestLab = (labId: string) => {
    const filtered = labs.filter(l => l.id === labId).sort((a, b) => b.ts - a.ts);
    return filtered[0] || null;
  };

  return (
    <div className="p-3 pb-20">
      <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">📈 Estatísticas</div>

      <div className="flex gap-2 mb-4">
        {[7, 14, 30].map(d => (
          <button 
            key={d} 
            onClick={() => setStatsRange(d)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
              statsRange === d 
              ? "bg-primary/15 border-primary text-primary" 
              : "bg-surface/60 border-slate-800 text-slate-400"
            }`}
          >
            {d} dias
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        {[
          { label: "Dias Seguidos", value: getStreakDays(), icon: "🔥", color: "#06b6d4" },
          { label: "Energia Média", value: avgEnergy() || "—", icon: "⚡", 
            color: avgEnergy() && Number(avgEnergy()) < 4 ? "#ef4444" : avgEnergy() && Number(avgEnergy()) < 7 ? "#f59e0b" : "#10b981" 
          },
          { label: "Exames", value: labs.length, icon: "🔬", color: "#06b6d4" },
          { label: "Diários", value: symptoms.length, icon: "📋", color: "#06b6d4" }
        ].map((s, i) => (
          <div key={i} className="bg-surface/60 rounded-xl p-4 border border-slate-800 text-center relative overflow-hidden">
            <div className="text-2xl font-extrabold z-10 relative" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[11px] text-slate-400 mt-1 z-10 relative">{s.label}</div>
            <div className="absolute top-2 right-2 text-2xl opacity-10">{s.icon}</div>
          </div>
        ))}
      </div>

      {Object.keys(recentSymptomAvg()).length > 0 && (
        <>
          <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">🎯 Sintomas mais frequentes ({statsRange}d)</div>
          <div className="flex flex-col gap-2">
            {Object.entries(recentSymptomAvg()).sort(([, a], [, b]) => Number(b) - Number(a)).map(([k, avgStr]) => {
              const avg = Number(avgStr);
              const sym = SYMPTOMS.find(s => s.id === k);
              const pctBar = (avg / 3) * 100;
              return (
                <div key={k} className="flex items-center gap-2.5">
                  <div className="text-xs font-semibold w-32 flex-shrink-0 text-slate-300 truncate">{sym?.icon} {sym?.label}</div>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${pctBar}%`, 
                        background: avg > 2 ? "#ef4444" : avg > 1 ? "#f59e0b" : "#06b6d4" 
                      }} 
                    />
                  </div>
                  <div className="text-xs font-bold text-slate-200 w-8 text-right">{avg}</div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">⚠️ Exames que precisam de atenção</div>
      {LAB_REFS.map(ref => {
        const latest = latestLab(ref.id);
        if (!latest) return null;
        const status = getLabStatus(ref, latest.value);
        if (status === "ideal" || status === "normal") return null;
        return (
          <div 
            key={ref.id} 
            className="bg-surface/60 rounded-xl p-3 border-l-4 mb-2" 
            style={{ borderLeftColor: statusColor(status) }}
          >
            <div className="flex justify-between font-semibold text-sm mb-1">
              <span className="text-slate-200">{ref.icon} {ref.name}</span>
              <span style={{ color: statusColor(status) }}>{latest.value} {ref.unit}</span>
            </div>
            <div className="text-xs text-slate-500">
              Status: {statusLabel(status)} | Ideal: {ref.idealMin}–{ref.idealMax} {ref.unit}
            </div>
          </div>
        );
      })}
      
      {LAB_REFS.every(ref => { const l = latestLab(ref.id); return !l || ["ideal", "normal"].includes(getLabStatus(ref, l.value)); }) && (
        <div className="text-sm text-slate-500 text-center py-4 italic">
          {labs.length === 0 ? "Nenhum exame registrado ainda" : "Todos os exames dentro da faixa! ✅"}
        </div>
      )}

      <div className="mt-8 px-4">
        <button 
          onClick={onReset} 
          className="w-full p-3 bg-danger/10 border border-danger/30 rounded-xl text-danger text-sm font-bold hover:bg-danger/20 transition-colors"
        >
          🗑️ Resetar todos os dados
        </button>
      </div>
    </div>
  );
};

export default Stats;