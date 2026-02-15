import React, { useState } from 'react';
import { SYMPTOMS } from '../constants';
import { SymptomEntry } from '../types';

interface SymptomsProps {
  symptoms: SymptomEntry[];
  onAddSymptom: (sym: { date: string; items: Record<string, number>; energy: number; notes: string }) => void;
}

const Symptoms: React.FC<SymptomsProps> = ({ symptoms, onAddSymptom }) => {
  const [symForm, setSymForm] = useState({ 
    date: new Date().toISOString().split("T")[0], 
    items: {} as Record<string, number>, 
    energy: 5, 
    notes: "" 
  });

  const handleAdd = () => {
    onAddSymptom(symForm);
    setSymForm({ date: new Date().toISOString().split("T")[0], items: {}, energy: 5, notes: "" });
  };

  const toggleLevel = (id: string, level: number) => {
    setSymForm(p => ({
      ...p, 
      items: { ...p.items, [id]: p.items[id] === level ? 0 : level }
    }));
  };

  return (
    <div className="p-3 pb-20">
      <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">📋 Registrar Sintomas</div>
      <div className="bg-surface/60 rounded-xl p-3.5 border border-slate-800 flex flex-col gap-3">
        <input 
          type="date" 
          value={symForm.date} 
          onChange={e => setSymForm(p => ({ ...p, date: e.target.value }))}
          className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-sm outline-none focus:border-primary"
        />

        <div className="py-2">
          <div className="text-sm text-slate-400 mb-2">Nível de Energia: <strong className="text-white">{symForm.energy}/10</strong></div>
          <input 
            type="range" 
            min="0" 
            max="10" 
            value={symForm.energy}
            onChange={e => setSymForm(p => ({ ...p, energy: parseInt(e.target.value) }))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>😵 Exausto</span><span>😐 Normal</span><span>💪 Ótimo</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SYMPTOMS.map(sym => {
            const val = symForm.items[sym.id] || 0;
            return (
              <div 
                key={sym.id} 
                className={`p-2.5 rounded-xl border transition-all ${
                  val > 0 ? `bg-danger/${val * 10} border-danger/${30 + val * 10}` : "bg-slate-900/50 border-slate-800"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="text-base">{sym.icon}</span>
                  <span className="text-xs font-semibold text-slate-300">{sym.label}</span>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3].map(level => (
                    <button 
                      key={level} 
                      onClick={() => toggleLevel(sym.id, level)}
                      className={`flex-1 h-7 rounded-md text-[10px] font-bold transition-all ${
                        val >= level 
                        ? ["", "bg-warning text-white", "bg-orange-500 text-white", "bg-danger text-white"][level] 
                        : "bg-slate-800 text-slate-500 hover:bg-slate-700"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <textarea 
          placeholder="Observações do dia..." 
          value={symForm.notes}
          onChange={e => setSymForm(p => ({ ...p, notes: e.target.value }))}
          rows={2}
          className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 text-sm outline-none focus:border-primary resize-none"
        />

        <button 
          onClick={handleAdd} 
          className="w-full p-3 bg-gradient-to-br from-cyan-600 to-cyan-500 rounded-xl text-white text-sm font-bold shadow-lg hover:brightness-110 active:scale-[0.98] transition-all"
        >
          Registrar Sintomas
        </button>
      </div>

      {symptoms.length > 0 && (
        <>
          <div className="text-base font-bold text-slate-200 mt-5 mb-2.5 pb-1.5 border-b border-slate-800">📅 Histórico</div>
          {[...symptoms].reverse().slice(0, 10).map((s, i) => (
            <div key={i} className="bg-surface/60 rounded-xl p-3 border border-slate-800 mb-2">
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="text-slate-300">{new Date(s.date).toLocaleDateString("pt-BR")}</span>
                <span className={s.energy <= 3 ? "text-danger" : s.energy <= 6 ? "text-warning" : "text-success"}>
                  Energia: {s.energy}/10
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {Object.entries(s.items).filter(([, v]) => (v as number) > 0).map(([k, v]) => {
                  const val = v as number;
                  const sym = SYMPTOMS.find(s => s.id === k);
                  return (
                    <span 
                      key={k} 
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 ${
                        val === 1 ? "bg-warning/20 text-warning" : val === 2 ? "bg-orange-500/20 text-orange-500" : "bg-danger/20 text-danger"
                      }`}
                    >
                      {sym?.icon} {sym?.label} ({val})
                    </span>
                  );
                })}
              </div>
              {s.notes && <div className="mt-2 text-[11px] text-slate-400 italic border-t border-slate-800 pt-1.5">{s.notes}</div>}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default Symptoms;