export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'ingreso' | 'egreso';
  category: string;
  date: string; // Format: YYYY-MM-DD
}

export interface BudgetCategory {
  id: string;
  name: string;
  icon: string; // Lucide icon name matching our icon map
  spent: number;
  limit: number;
}

export interface Goal {
  id: string;
  emoji: string;
  name: string;
  target: number;
  current: number;
}

export interface Lesson {
  id: string;
  emoji: string;
  title: string;
  shortDesc: string;
  content: string;
  read: boolean;
  sliderLabel: string;
  sliderMin: number;
  sliderMax: number;
  sliderUnit: string;
  sliderDefault: number;
  // A function description to compute active calculations based on the slider value
  sliderCalculation: (val: number) => { label: string; value: string }[];
}

export type TabType = 'inicio' | 'presupuesto' | 'metas' | 'historial' | 'aprender';
