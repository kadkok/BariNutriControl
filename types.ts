export interface Supplement {
  id: string;
  name: string;
  desc: string;
  category: string;
  time: string;
  icon: string;
  color: string;
  paused?: boolean;
  pauseNote?: string;
}

export interface LabReference {
  id: string;
  name: string;
  unit: string;
  min: number;
  max: number;
  idealMin: number;
  idealMax: number;
  critical: number;
  category: string;
  icon: string;
  inverted?: boolean;
}

export interface LabEntry {
  id: string;
  value: number;
  date: string;
  ts: number;
}

export interface SymptomEntry {
  date: string;
  items: Record<string, number>;
  energy: number;
  notes: string;
  ts: number;
}

export interface SymptomDef {
  id: string;
  label: string;
  icon: string;
}

export interface ToastState {
  msg: string;
  type: "success" | "warning" | "danger" | "info";
}
