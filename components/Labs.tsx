import React, { useState } from 'react';
import { LAB_REFS } from '../constants';
import { LabEntry, LabReference } from '../types';

interface LabsProps {
  labs: LabEntry[];
  onAddLab: (lab: { id: string; value: string; date: string }) => void;
}

const Labs: React.FC<LabsProps> = ({ labs, onAddLab }) => {
  const [labForm, setLabForm] = useState({ id: "", value: "", date: new Date().toISOString().split("T")[0] });
  const [labFilter, setLabFilter] = useState("all");

  const labCategories = [...new Set(LAB_REFS.map(l => l.category))];

  const handleAdd = () => {
    onAddLab(labForm);
    setLabForm({ id: "", value: "", date: new Date().toISOString().split("T")[0] });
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

  const statusColor = (s: string | null) => ({ critical: "#ef4444", low: "#f59e0b", ideal: "#10b981", normal: "#06b6d4", high: "#f97316" }[s || ""] || "#64748b");
  const statusLabel = (s: string | null) => ({ critical: "CRÍTICO", low: "BAIXO", ideal: "IDEAL", normal: "NORMAL", high: "ALTO" }[s || ""] || "—");

  const latestLab = (labId: string) => {
    const filtered = labs.filter(l => l.id === labId).sort((a, b) => b.ts - a.ts);
    return filtered[0] || null;
  };

  return (
    <div className="p-3 pb-20">
      <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">🔬 Registrar Exame</div>
      <div className="bg-surface/60 rounded-xl p-3.5 border border-slate-800 flex flex-col gap-2.5">
        <select 
          value={labForm.id} 
          onChange={e => setLabForm(p => ({ ...p, id: e.target.value }))}
          className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-sm outline-none focus:border-primary"
        >
          <option value="">Selecione o exame...</option>
          {LAB_REFS.map(l => <option key={l.id} value={l.id}>{l.icon} {l.name} ({l.unit})</option>)}
        </select>
        <div className="flex gap-2">
          <input 
            type="number" 
            step="any" 
            placeholder="Valor" 
            value={labForm.value}
            onChange={e => setLabForm(p => ({ ...p, value: e.target.value }))} 
            className="flex-1 p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-sm outline-none focus:border-primary"
          />
          <input 
            type="date" 
            value={labForm.date}
            onChange={e => setLabForm(p => ({ ...p, date: e.target.value }))} 
            className="flex-1 p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-sm outline-none focus:border-primary"
          />
        </div>
        {labForm.id && (
          <div className="text-[11px] text-slate-400 px-2 py-1 bg-slate-900 rounded-md">
            {(() => { const ref = LAB_REFS.find(l => l.id === labForm.id);
              return ref ? `Ref: ${ref.min}–${ref.max} ${ref.unit} | Ideal: ${ref.idealMin}–${ref.idealMax}` : "";
            })()}
          </div>
        )}
        <button 
          onClick={handleAdd} 
          disabled={!labForm.id || !labForm.value}
          className="w-full p-3 bg-gradient-to-br from-cyan-600 to-cyan-500 rounded-xl text-white text-sm font-bold shadow-lg disabled:opacity-50 disabled:shadow-none hover:brightness-110 active:scale-[0.98] transition-all"
        >
          Registrar Resultado
        </button>
      </div>

      <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">📊 Últimos Resultados</div>
      <div className="flex gap-1.5 flex-wrap mb-3">
        <button 
          onClick={() => setLabFilter("all")} 
          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
            labFilter === "all" 
            ? "bg-primary/15 border-primary text-primary" 
            : "bg-surface/60 border-slate-800 text-slate-400"
          }`}
        >
          Todos
        </button>
        {labCategories.map(c => (
          <button 
            key={c} 
            onClick={() => setLabFilter(c)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors capitalize ${
              labFilter === c 
              ? "bg-primary/15 border-primary text-primary" 
              : "bg-surface/60 border-slate-800 text-slate-400"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {LAB_REFS.filter(l => labFilter === "all" || l.category === labFilter).map(ref => {
        const latest = latestLab(ref.id);
        const status = latest ? getLabStatus(ref, latest.value) : null;
        return (
          <div key={ref.id} className="bg-surface/60 rounded-xl p-3.5 border border-slate-800 mb-2">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-sm font-semibold text-slate-200">{ref.icon} {ref.name}</span>
              {latest && (
                <span className="text-[11px] font-extrabold tracking-wider" style={{ color: statusColor(status) }}>
                  {statusLabel(status)}
                </span>
              )}
            </div>
            {latest ? (
              <div className="flex items-baseline gap-1.5 mb-2">
                <span className="text-2xl font-extrabold" style={{ color: statusColor(status) }}>{latest.value}</span>
                <span className="text-xs text-slate-400">{ref.unit}</span>
                <span className="text-[11px] text-slate-500 ml-auto">{new Date(latest.date).toLocaleDateString("pt-BR")}</span>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic mb-2">Sem registro</div>
            )}
            <div className="mt-1">
              <div className="relative h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="absolute h-full bg-success/30"
                  style={{ 
                    left: `${Math.max(0, ((ref.idealMin - ref.min) / (ref.max - ref.min)) * 100)}%`, 
                    width: `${Math.min(100, ((ref.idealMax - ref.idealMin) / (ref.max - ref.min)) * 100)}%` 
                  }} 
                />
                {latest && (
                  <div 
                    className="absolute w-2.5 h-2.5 rounded-full top-1/2 -translate-y-1/2 border-2 border-surface shadow-sm z-10"
                    style={{ 
                      left: `${Math.min(100, Math.max(0, ((latest.value - ref.min) / (ref.max - ref.min)) * 100))}%`, 
                      backgroundColor: statusColor(status) 
                    }} 
                  />
                )}
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>{ref.min}</span>
                <span className="text-slate-600">ideal: {ref.idealMin}–{ref.idealMax}</span>
                <span>{ref.max}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Labs;