import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StorageService } from './services/storage';
import { LabEntry, SymptomEntry, ToastState } from './types';
import Dashboard from './components/Dashboard';
import Labs from './components/Labs';
import Symptoms from './components/Symptoms';
import Stats from './components/Stats';
import AiAssistant from './components/AiAssistant';

export default function App() {
  const [tab, setTab] = useState("dash");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [labs, setLabs] = useState<LabEntry[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimeout = useRef<number | null>(null);

  const showToast = useCallback((msg: string, type: ToastState["type"] = "success") => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast({ msg, type });
    toastTimeout.current = window.setTimeout(() => setToast(null), 2500);
  }, []);

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const load = async () => {
      try {
        const r1 = await StorageService.get("barinutri-checks");
        if (r1) setChecks(JSON.parse(r1));
      } catch {}
      try {
        const r2 = await StorageService.get("barinutri-labs");
        if (r2) setLabs(JSON.parse(r2));
      } catch {}
      try {
        const r3 = await StorageService.get("barinutri-symptoms");
        if (r3) setSymptoms(JSON.parse(r3));
      } catch {}
      setLoaded(true);
    };
    load();
  }, []);

  const save = useCallback(async (key: string, data: any) => {
    try { 
      await StorageService.set(key, JSON.stringify(data)); 
    } catch (e) { 
      console.error(e); 
    }
  }, []);

  const toggleCheck = useCallback((suppId: string) => {
    setChecks(prev => {
      const key = `${todayStr}_${suppId}`;
      const next = { ...prev, [key]: !prev[key] };
      save("barinutri-checks", next);
      return next;
    });
  }, [save, todayStr]);

  const addLab = useCallback((data: { id: string; value: string; date: string }) => {
    if (!data.id || !data.value) return;
    const entry: LabEntry = { 
      id: data.id, 
      value: parseFloat(data.value), 
      date: data.date, 
      ts: Date.now() 
    };
    setLabs(prev => {
      const next = [...prev, entry];
      save("barinutri-labs", next);
      return next;
    });
    showToast("Exame registrado!");
  }, [save, showToast]);

  const addSymptom = useCallback((data: { date: string; items: Record<string, number>; energy: number; notes: string }) => {
    const active = Object.entries(data.items).filter(([, v]) => v > 0);
    if (active.length === 0 && data.energy === 5 && !data.notes) {
      showToast("Adicione algum sintoma ou nota", "info");
      return;
    }
    const entry: SymptomEntry = { ...data, ts: Date.now() };
    setSymptoms(prev => {
      const next = [...prev, entry];
      save("barinutri-symptoms", next);
      return next;
    });
    showToast("Sintomas registrados!");
  }, [save, showToast]);

  const resetData = async () => {
    if (!window.confirm("Apagar TODOS os dados? Essa ação não pode ser desfeita.")) return;
    setChecks({}); setLabs([]); setSymptoms([]);
    await StorageService.delete("barinutri-checks");
    await StorageService.delete("barinutri-labs");
    await StorageService.delete("barinutri-symptoms");
    showToast("Dados resetados", "warning");
  };

  const getStreakDays = () => {
    // Basic implementation for header display
    // Stats component has more robust logic
    return 0; // Simplified for header, let Stats handle the heavy lifting or lift state if needed
  };

  if (!loaded) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="text-5xl animate-pulse">💊</div>
      <div className="text-2xl font-bold text-primary mt-4 tracking-widest">BariNutri Control</div>
      <div className="text-slate-500 mt-2 text-sm">Carregando dados...</div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-md mx-auto bg-gradient-to-b from-background via-surface to-background relative overflow-hidden shadow-2xl">
      {toast && (
        <div 
          className={`fixed top-4 left-1/2 -translate-x-1/2 px-6 py-2.5 rounded-full text-white font-semibold text-xs z-[999] shadow-2xl animate-bounce ${
            toast.type === "warning" ? "bg-warning" : toast.type === "danger" ? "bg-danger" : toast.type === "info" ? "bg-blue-500" : "bg-success"
          }`}
        >
          {toast.msg}
        </div>
      )}

      <header className="sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">💊</span>
          <div>
            <div className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary leading-tight">
              BariNutri
            </div>
            <div className="text-[10px] text-slate-500 tracking-[0.2em] uppercase font-bold">Control AI</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400 capitalize">
            {new Date().toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" })}
          </div>
        </div>
      </header>

      <main>
        {tab === "dash" && <Dashboard checks={checks} onToggleCheck={toggleCheck} today={todayStr} />}
        {tab === "labs" && <Labs labs={labs} onAddLab={addLab} />}
        {tab === "symptoms" && <Symptoms symptoms={symptoms} onAddSymptom={addSymptom} />}
        {tab === "stats" && <Stats labs={labs} symptoms={symptoms} checks={checks} onReset={resetData} />}
        {tab === "ai" && <AiAssistant onShowToast={showToast} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-surface/95 backdrop-blur-xl border-t border-slate-800 flex z-50 pb-safe">
        {[
          { id: "dash", icon: "📊", label: "Hoje" },
          { id: "labs", icon: "🔬", label: "Exames" },
          { id: "ai", icon: "🤖", label: "IA", highlight: true },
          { id: "symptoms", icon: "📋", label: "Sintomas" },
          { id: "stats", icon: "📈", label: "Stats" },
        ].map(t => (
          <button 
            key={t.id} 
            onClick={() => setTab(t.id)}
            className={`flex-1 flex flex-col items-center py-2.5 gap-1 transition-all relative ${
              tab === t.id ? "text-primary" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {t.highlight && (
              <span className="absolute -top-1 right-2 w-2 h-2 bg-secondary rounded-full animate-ping opacity-75"></span>
            )}
            <span className={`text-xl ${tab === t.id ? "scale-110" : ""} transition-transform`}>{t.icon}</span>
            <span className="text-[9px] font-bold tracking-wide">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}