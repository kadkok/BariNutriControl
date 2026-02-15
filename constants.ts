import { Supplement, LabReference, SymptomDef } from './types';

export const SUPPLEMENTS: Supplement[] = [
  { id: "neutrofer", name: "Neutrofer", desc: "Bisglicinato Ferroso 500mg", category: "ferro", time: "jejum", icon: "🩸", color: "#ef4444", paused: true, pauseNote: "Pausado — aguardando exame de ferritina" },
  { id: "noripurum", name: "Noripurum", desc: "Ferripolimaltose 100mg", category: "ferro", time: "jejum", icon: "🩸", color: "#ef4444" },
  { id: "dozemast", name: "Dozemast", desc: "Metilcobalamina B12 1000mcg SL", category: "b12", time: "manha", icon: "🧠", color: "#a855f7" },
  { id: "benerva", name: "Benerva", desc: "Tiamina B1", category: "b1", time: "manha", icon: "⚡", color: "#f59e0b" },
  { id: "prosso", name: "Prosso D+ KM", desc: "Ca Citrato + D 2000UI + K + Mg", category: "calcio", time: "almoco", icon: "🦴", color: "#06b6d4" },
  { id: "borg5mag", name: "Borg 5-MAG", desc: "Magnésio 350mg (2 cáps)", category: "magnesio", time: "noite", icon: "💤", color: "#10b981" },
  { id: "bariatxr", name: "Bariat XR", desc: "Multivitamínico Bariátrico LP", category: "multi", time: "almoco", icon: "💊", color: "#3b82f6" },
  { id: "borgq10", name: "Borg Q10", desc: "CoQ10 + Licopeno + Óleo Uva", category: "antioxidante", time: "almoco", icon: "❤️", color: "#f43f5e" },
  { id: "cognimais", name: "Cogni+ Mais", desc: "Fosfatidilserina + Colina + Cafeína", category: "cognitivo", time: "manha", icon: "🎯", color: "#8b5cf6" },
];

export const TIME_LABELS: Record<string, string> = { jejum: "☀️ Jejum", manha: "🌅 Manhã", almoco: "🍽️ Almoço", noite: "🌙 Noite" };

export const LAB_REFS: LabReference[] = [
  { id: "ferritina", name: "Ferritina", unit: "ng/mL", min: 30, max: 300, idealMin: 50, idealMax: 200, critical: 15, category: "ferro", icon: "🩸" },
  { id: "ferro_serico", name: "Ferro Sérico", unit: "µg/dL", min: 60, max: 170, idealMin: 80, idealMax: 150, critical: 40, category: "ferro", icon: "🩸" },
  { id: "hemoglobina", name: "Hemoglobina", unit: "g/dL", min: 13, max: 17, idealMin: 14, idealMax: 16, critical: 10, category: "ferro", icon: "🩸" },
  { id: "b12", name: "Vitamina B12", unit: "pg/mL", min: 300, max: 900, idealMin: 400, idealMax: 800, critical: 200, category: "b12", icon: "🧠" },
  { id: "mma", name: "Ác. Metilmalônico", unit: "nmol/L", min: 0, max: 370, idealMin: 0, idealMax: 270, critical: 500, category: "b12", icon: "🧠", inverted: true },
  { id: "homocisteina", name: "Homocisteína", unit: "µmol/L", min: 5, max: 15, idealMin: 5, idealMax: 10, critical: 20, category: "b12", icon: "🧠", inverted: true },
  { id: "vitd", name: "25-OH Vitamina D", unit: "ng/mL", min: 30, max: 100, idealMin: 40, idealMax: 60, critical: 20, category: "vitd", icon: "☀️" },
  { id: "pth", name: "PTH Intacto", unit: "pg/mL", min: 15, max: 65, idealMin: 15, idealMax: 50, critical: 100, category: "vitd", icon: "🦴", inverted: true },
  { id: "calcio", name: "Cálcio Total", unit: "mg/dL", min: 8.5, max: 10.5, idealMin: 9, idealMax: 10, critical: 7.5, category: "calcio", icon: "🦴" },
  { id: "magnesio", name: "Magnésio", unit: "mg/dL", min: 1.7, max: 2.2, idealMin: 1.8, idealMax: 2.1, critical: 1.4, category: "magnesio", icon: "⚡" },
  { id: "tiamina", name: "Tiamina (B1)", unit: "nmol/L", min: 70, max: 180, idealMin: 90, idealMax: 160, critical: 50, category: "b1", icon: "⚡" },
  { id: "cobre", name: "Cobre Sérico", unit: "µg/dL", min: 70, max: 140, idealMin: 80, idealMax: 120, critical: 50, category: "cobre", icon: "🔶" },
  { id: "zinco", name: "Zinco", unit: "µg/dL", min: 70, max: 120, idealMin: 80, idealMax: 110, critical: 55, category: "zinco", icon: "🛡️" },
  { id: "folato", name: "Folato", unit: "ng/mL", min: 5, max: 20, idealMin: 7, idealMax: 17, critical: 3, category: "folato", icon: "🧬" },
  { id: "tsh", name: "TSH", unit: "mUI/L", min: 0.4, max: 4.0, idealMin: 0.5, idealMax: 2.5, critical: 10, category: "tireoide", icon: "🦋", inverted: true },
  { id: "t4l", name: "T4 Livre", unit: "ng/dL", min: 0.8, max: 1.8, idealMin: 1.0, idealMax: 1.5, critical: 0.5, category: "tireoide", icon: "🦋" },
  { id: "glicemia", name: "Glicemia Jejum", unit: "mg/dL", min: 70, max: 99, idealMin: 75, idealMax: 90, critical: 55, category: "metabolico", icon: "📊" },
  { id: "hba1c", name: "HbA1c", unit: "%", min: 4.0, max: 5.6, idealMin: 4.5, idealMax: 5.4, critical: 6.5, category: "metabolico", icon: "📊", inverted: true },
  { id: "albumina", name: "Albumina", unit: "g/dL", min: 3.5, max: 5.0, idealMin: 4.0, idealMax: 4.8, critical: 3.0, category: "proteina", icon: "💪" },
];

export const SYMPTOMS: SymptomDef[] = [
  { id: "fadiga", label: "Fadiga", icon: "😴" },
  { id: "nevoa", label: "Névoa Mental", icon: "🌫️" },
  { id: "frio_ext", label: "Frio Extremidades", icon: "🥶" },
  { id: "dor_pernas", label: "Dor nas Pernas", icon: "🦵" },
  { id: "fraqueza", label: "Fraqueza", icon: "😵" },
  { id: "sonolencia", label: "Sonolência", icon: "💤" },
  { id: "formigamento", label: "Formigamento", icon: "⚡" },
  { id: "tontura", label: "Tontura", icon: "💫" },
  { id: "queda_cabelo", label: "Queda de Cabelo", icon: "💇" },
  { id: "unhas_frageis", label: "Unhas Frágeis", icon: "💅" },
  { id: "caibras", label: "Câimbras", icon: "🔥" },
  { id: "palpitacao", label: "Palpitação", icon: "💓" },
];

export const INTERACTIONS = [
  { type: "danger", msg: "FERRO e CÁLCIO: mínimo 2h de intervalo", supps: ["ferro", "calcio"] },
  { type: "warning", msg: "FERRO absorve melhor em JEJUM com vitamina C", supps: ["ferro"] },
  { type: "info", msg: "B12 SUBLINGUAL: deixar dissolver sob a língua, não engolir", supps: ["b12"] },
  { type: "warning", msg: "CAFÉ/CHÁ inibem absorção de ferro — evitar 1h antes/depois", supps: ["ferro"] },
  { type: "info", msg: "MAGNÉSIO à noite: melhora qualidade do sono", supps: ["magnesio"] },
  { type: "warning", msg: "ZINCO compete com COBRE: suplementar ambos na proporção 8-15:1", supps: ["zinco", "cobre"] },
];