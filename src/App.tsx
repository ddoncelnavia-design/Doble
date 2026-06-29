/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  PieChart,
  Target,
  History,
  BookOpen,
  Plus,
  TrendingUp,
  TrendingDown,
  Calendar,
  Search,
  X,
  Trash2,
  Sparkles,
  Info,
  User,
  PlusCircle,
  PiggyBank,
  CheckCircle2,
  RotateCcw,
  BookOpenCheck,
  Award,
  ChevronRight,
  ChevronLeft,
  Utensils,
  Car,
  Film,
  Zap,
  HelpCircle
} from 'lucide-react';
import { Transaction, BudgetCategory, Goal, Lesson, TabType } from './types';
import { INITIAL_LESSONS } from './data/lessons';

// Helper: Format COP currency correctly without decimals ($ 1.250.000)
const formatCOP = (amount: number): string => {
  return `$ ${Math.round(amount).toLocaleString('es-CO')}`;
};

// Helper: Get local date string YYYY-MM-DD
const getTodayStr = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper: Get dynamic month string for current month filtering (e.g. "2026-06")
const getCurrentMonthPrefix = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// Helper: Format dates for headers ("Hoy", "Ayer", or "Lunes, 23 de jun")
const formatDateSpan = (dateStr: string): string => {
  const today = getTodayStr();
  
  // Yesterday calculation
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

  if (dateStr === today) {
    return 'Hoy';
  } else if (dateStr === yesterdayStr) {
    return 'Ayer';
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];

  return `${dayName}, ${day} de ${monthName}`;
};

// Default Initial Categories
const DEFAULT_CATEGORIES: BudgetCategory[] = [
  { id: 'cat_1', name: 'Comida', icon: 'Utensils', spent: 0, limit: 600000 },
  { id: 'cat_2', name: 'Transporte', icon: 'Car', spent: 0, limit: 250000 },
  { id: 'cat_3', name: 'Entretenimiento', icon: 'Film', spent: 0, limit: 300000 },
  { id: 'cat_4', name: 'Servicios', icon: 'Zap', spent: 0, limit: 400000 },
  { id: 'cat_5', name: 'Otros', icon: 'HelpCircle', spent: 0, limit: 150000 }
];

// Default Initial Goals
const DEFAULT_GOALS: Goal[] = [
  { id: 'goal_1', emoji: '🏖️', name: 'Viaje a Santa Marta', target: 2000000, current: 800000 },
  { id: 'goal_2', emoji: '💻', name: 'Nuevo Computador', target: 3500000, current: 1500000 },
  { id: 'goal_3', emoji: '🚴', name: 'Bicicleta de Ruta', target: 1200000, current: 300000 }
];

// Default Initial Transactions
const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: 'tx_1', description: 'Sueldo Mensual', amount: 3500000, type: 'ingreso', category: 'Salario', date: '2026-06-29' },
  { id: 'tx_2', description: 'Mercado Carulla', amount: 245000, type: 'egreso', category: 'Comida', date: '2026-06-29' },
  { id: 'tx_3', description: 'Cine y Hamburguesas', amount: 85000, type: 'egreso', category: 'Entretenimiento', date: '2026-06-28' },
  { id: 'tx_4', description: 'Suscripción Netflix', amount: 44900, type: 'egreso', category: 'Entretenimiento', date: '2026-06-26' },
  { id: 'tx_5', description: 'Factura Enel Energía', amount: 120000, type: 'egreso', category: 'Servicios', date: '2026-06-25' },
  { id: 'tx_6', description: 'Venta Celular Antiguo', amount: 450000, type: 'ingreso', category: 'Otros', date: '2026-06-24' }
];

// Emoji picker options for Goals
const GOAL_EMOJIS = ['🏖️', '💻', '🚴', '🏠', '🚗', '🎓', '✈️', '🎸', '🎮', '❤️', '💼', '🥦', '🧸'];

export default function App() {
  // --- Persistent State ---
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('doble_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [categories, setCategories] = useState<BudgetCategory[]>(() => {
    const saved = localStorage.getItem('doble_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('doble_goals');
    return saved ? JSON.parse(saved) : DEFAULT_GOALS;
  });

  const [lessonsRead, setLessonsRead] = useState<string[]>(() => {
    const saved = localStorage.getItem('doble_lessons_read');
    return saved ? JSON.parse(saved) : [];
  });

  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('doble_username') || 'Diego';
  });

  // --- UI State ---
  const [activeTab, setActiveTab] = useState<TabType>('inicio');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  
  // Bottom Sheet visibility states
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isAportarOpen, setIsAportarOpen] = useState<Goal | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Form states - Add Transaction
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'ingreso' | 'egreso'>('egreso');
  const [txCategory, setTxCategory] = useState('Comida');
  const [txDate, setTxDate] = useState(getTodayStr());

  // Form states - Add Budget Category
  const [catName, setCatName] = useState('');
  const [catLimit, setCatLimit] = useState('');

  // Form states - Add Goal
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🏖️');

  // Form states - Quick contribution to goal
  const [aporteAmount, setAporteAmount] = useState('');

  // Search/Filters in History Tab
  const [searchQuery, setSearchQuery] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'todos' | 'ingreso' | 'egreso'>('todos');

  // Interactive Lesson values (storing currently active simulation sliders)
  const [simValues, setSimValues] = useState<Record<string, number>>({
    lesson_1: 2500000,
    lesson_2: 200000,
    lesson_3: 100000,
  });

  // --- Local Storage Syncing Effects ---
  useEffect(() => {
    localStorage.setItem('doble_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('doble_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('doble_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('doble_lessons_read', JSON.stringify(lessonsRead));
  }, [lessonsRead]);

  useEffect(() => {
    localStorage.setItem('doble_username', userName);
  }, [userName]);

  // Set default transaction category whenever transaction type changes
  useEffect(() => {
    if (txType === 'ingreso') {
      setTxCategory('Salario');
    } else {
      setTxCategory(categories[0]?.name || 'Comida');
    }
  }, [txType, categories]);

  // --- Financial Calculations (Dynamic & Real-time) ---
  
  // Calculate dynamically spent amount for categories based on active egresos
  const categoriesWithSpent = useMemo(() => {
    return categories.map(cat => {
      const spent = transactions
        .filter(t => t.type === 'egreso' && t.category.toLowerCase() === cat.name.toLowerCase())
        .reduce((sum, t) => sum + t.amount, 0);
      return { ...cat, spent };
    });
  }, [categories, transactions]);

  // Totals for "Balance del mes"
  const statsForMonth = useMemo(() => {
    const currentPrefix = getCurrentMonthPrefix();
    const monthlyTxs = transactions.filter(t => t.date.startsWith(currentPrefix));
    
    const ingresos = monthlyTxs
      .filter(t => t.type === 'ingreso')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const egresos = monthlyTxs
      .filter(t => t.type === 'egreso')
      .reduce((sum, t) => sum + t.amount, 0);

    const balanceNeto = ingresos - egresos;
    
    return { ingresos, egresos, balanceNeto };
  }, [transactions]);

  // Dynamic relative date name
  const currentMonthNameSpanish = useMemo(() => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const d = new Date();
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  }, []);

  // --- Actions & Mutators ---

  // Reset default data
  const handleResetData = () => {
    if (window.confirm('¿Seguro que quieres reiniciar la aplicación con los datos de demostración?')) {
      setTransactions(DEFAULT_TRANSACTIONS);
      setCategories(DEFAULT_CATEGORIES);
      setGoals(DEFAULT_GOALS);
      setLessonsRead([]);
      setUserName('Diego');
      setIsProfileOpen(false);
      setActiveTab('inicio');
    }
  };

  // Wipe all data to test empty state
  const handleClearAllData = () => {
    if (window.confirm('¿Seguro que deseas vaciar absolutamente todo? Podrás probar el estado vacío inicial.')) {
      setTransactions([]);
      setCategories([]);
      setGoals([]);
      setLessonsRead([]);
      setIsProfileOpen(false);
      setActiveTab('inicio');
    }
  };

  // Submit New Transaction
  const handleAddTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(txAmount);
    if (!txDesc.trim() || isNaN(amount) || amount <= 0) {
      alert('Por favor ingresa una descripción válida y un monto mayor a cero.');
      return;
    }

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      description: txDesc,
      amount,
      type: txType,
      category: txCategory,
      date: txDate
    };

    setTransactions(prev => [newTx, ...prev]);

    // Reset Form
    setTxDesc('');
    setTxAmount('');
    setTxDate(getTodayStr());
    setIsAddTxOpen(false);
  };

  // Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  // Submit New Budget Category
  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(catLimit);
    if (!catName.trim() || isNaN(limitNum) || limitNum <= 0) {
      alert('Ingresa un nombre de categoría y un límite válido.');
      return;
    }

    // Verify duplication
    if (categories.some(c => c.name.toLowerCase() === catName.trim().toLowerCase())) {
      alert('Esta categoría ya existe.');
      return;
    }

    const icons = ['Utensils', 'Car', 'Film', 'Zap', 'HelpCircle', 'Briefcase', 'PiggyBank', 'BookOpen'];
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];

    const newCat: BudgetCategory = {
      id: `cat_${Date.now()}`,
      name: catName.trim(),
      icon: randomIcon,
      spent: 0,
      limit: limitNum
    };

    setCategories(prev => [...prev, newCat]);
    setCatName('');
    setCatLimit('');
    setIsAddCategoryOpen(false);
  };

  // Submit New Saving Goal
  const handleAddGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = parseFloat(goalTarget);
    const initialNum = parseFloat(goalCurrent || '0');
    if (!goalName.trim() || isNaN(targetNum) || targetNum <= 0) {
      alert('Ingresa un nombre y monto meta válido.');
      return;
    }

    const newGoal: Goal = {
      id: `goal_${Date.now()}`,
      emoji: goalEmoji,
      name: goalName.trim(),
      target: targetNum,
      current: Math.min(targetNum, Math.max(0, initialNum))
    };

    setGoals(prev => [...prev, newGoal]);
    setGoalName('');
    setGoalTarget('');
    setGoalCurrent('');
    setGoalEmoji('🏖️');
    setIsAddGoalOpen(false);
  };

  // Contribute to Goal
  const handleAportarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(aporteAmount);
    if (!isAportarOpen || isNaN(amt) || amt <= 0) {
      alert('Ingresa un monto de aporte válido.');
      return;
    }

    // Update goal savings
    setGoals(prev => prev.map(g => {
      if (g.id === isAportarOpen.id) {
        return { ...g, current: Math.min(g.target, g.current + amt) };
      }
      return g;
    }));

    // Register a dynamic transaction for this contribution as an Egreso
    const tx: Transaction = {
      id: `tx_${Date.now()}`,
      description: `Aporte: ${isAportarOpen.name}`,
      amount: amt,
      type: 'egreso',
      category: 'Ahorro',
      date: getTodayStr()
    };
    setTransactions(prev => [tx, ...prev]);

    // Close and reset
    setAporteAmount('');
    setIsAportarOpen(null);
  };

  // Delete Budget Category
  const handleDeleteCategory = (id: string, name: string) => {
    if (window.confirm(`¿Seguro que quieres eliminar la categoría "${name}"?`)) {
      setCategories(prev => prev.filter(c => c.id !== id));
    }
  };

  // Delete Saving Goal
  const handleDeleteGoal = (id: string, name: string) => {
    if (window.confirm(`¿Seguro que quieres eliminar la meta "${name}"?`)) {
      setGoals(prev => prev.filter(g => g.id !== id));
    }
  };

  // Mark Lesson as Read
  const handleMarkLessonRead = (id: string) => {
    if (!lessonsRead.includes(id)) {
      setLessonsRead(prev => [...prev, id]);
    }
    setSelectedLesson(null);
  };

  // --- Icon mapping helpers ---
  const getCategoryIcon = (categoryName: string) => {
    switch (categoryName) {
      case 'Comida': return <Utensils size={18} />;
      case 'Transporte': return <Car size={18} />;
      case 'Entretenimiento': return <Film size={18} />;
      case 'Servicios': return <Zap size={18} />;
      case 'Salario': return <TrendingUp size={18} />;
      case 'Ahorro': return <PiggyBank size={18} />;
      case 'Educación': return <BookOpen size={18} />;
      default: return <HelpCircle size={18} />;
    }
  };

  const getCategoryIconEmoji = (categoryName: string): string => {
    switch (categoryName) {
      case 'Comida': return '🍔';
      case 'Transporte': return '🚗';
      case 'Entretenimiento': return '🍿';
      case 'Servicios': return '⚡';
      case 'Salario': return '💰';
      case 'Ahorro': return '🎯';
      case 'Educación': return '📚';
      default: return '🔮';
    }
  };

  // --- Dynamic Headers per Tab ---
  const headerContent = useMemo(() => {
    switch (activeTab) {
      case 'inicio':
        return {
          title: `¡Hola, ${userName}! 👋`,
          subtitle: `${formatDateSpan(getTodayStr())}`
        };
      case 'presupuesto':
        return {
          title: 'Presupuestos',
          subtitle: 'Tus metas mensuales de gasto'
        };
      case 'metas':
        return {
          title: 'Metas de Ahorro',
          subtitle: 'Ahorra para cumplir tus sueños'
        };
      case 'historial':
        return {
          title: 'Historial',
          subtitle: 'Todos tus movimientos'
        };
      case 'aprender':
        return {
          title: 'Educación',
          subtitle: 'Aprende y simula en tiempo real'
        };
    }
  }, [activeTab, userName]);

  // Filtered transactions for Historial search
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            t.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = historyFilter === 'todos' || t.type === historyFilter;
      return matchesSearch && matchesFilter;
    });
  }, [transactions, searchQuery, historyFilter]);

  // Grouped transactions for Historial screen
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filteredTransactions.forEach(t => {
      if (!groups[t.date]) {
        groups[t.date] = [];
      }
      groups[t.date].push(t);
    });
    // Sort dates descending
    return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(date => ({
      date,
      list: groups[date]
    }));
  }, [filteredTransactions]);

  return (
    <div className="min-h-screen bg-[#E2E2D9] text-[#1A1A2E] flex justify-center items-center py-0 md:py-6 font-sans">
      {/* 
        Strict mobile viewport wrapper container:
        Centers the mobile layout perfectly on desktop, behaves responsively on mobile.
      */}
      <div className="w-full max-w-[390px] h-screen md:h-[768px] md:rounded-[24px] shadow-[0_24px_48px_rgba(0,0,0,0.2)] bg-[#F5F5F0] relative overflow-hidden flex flex-col border border-gray-200/50">
        
        {/* --- Header Fijo --- */}
        <header className="w-full h-[72px] bg-white border-b-[1.5px] border-[#E5E7EB] flex items-center justify-between px-5 shrink-0 z-30 shadow-sm">
          <div>
            <h1 className="text-[20px] font-bold tracking-tight text-[#1A1A2E] leading-tight">
              {activeTab === 'inicio' ? 'Doble' : headerContent.title}
            </h1>
            <p className="text-[14px] font-medium text-[#6B7280] mt-1 leading-none">
              {activeTab === 'inicio' ? `Hola, ${userName} 👋` : headerContent.subtitle}
            </p>
          </div>
          {/* Profile Access Button */}
          <button 
            id="profile-trigger-btn"
            onClick={() => setIsProfileOpen(true)} 
            className="w-10 h-10 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[#5B8CF5] font-bold border-2 border-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:scale-105 active:scale-95 transition-all cursor-pointer min-h-[40px] shrink-0"
          >
            {userName.substring(0, 2).toUpperCase()}
          </button>
        </header>

        {/* --- Main Scrollable Area --- */}
        <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24 z-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              
              {/* ======================================= */}
              {/* TAB: INICIO                             */}
              {/* ======================================= */}
              {activeTab === 'inicio' && (
                <div className="space-y-4">
                  
                  {/* Card Principal: Balance Neto */}
                  <div className="bg-white rounded-[24px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-[#E5E7EB]/50 text-center relative overflow-hidden flex flex-col items-center">
                    <span className="text-[12px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">
                      Balance del mes ({currentMonthNameSpanish})
                    </span>
                    <h2 className="text-[32px] font-extrabold text-[#1A1A2E] my-2 tracking-tight">
                      {formatCOP(statsForMonth.balanceNeto)}
                    </h2>
                    <div className={`inline-block px-3 py-1 rounded-[20px] text-[12px] font-bold ${
                      statsForMonth.balanceNeto >= 0 
                        ? 'bg-[#DCFCE7] text-[#22C55E]' 
                        : 'bg-[#FEE2E2] text-[#EF4444]'
                    }`}>
                      {statsForMonth.balanceNeto >= 0 ? '+12% vs mes pasado' : '-8% vs mes pasado'}
                    </div>
                  </div>

                  {/* Fila de Ingresos y Egresos */}
                  <div className="grid grid-cols-2 gap-3">
                    
                    {/* Ingresos Card */}
                    <div className="bg-white rounded-[16px] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-[#E5E7EB]/50 flex flex-col">
                      <div className="w-8 h-8 rounded-[8px] bg-[#DCFCE7] flex items-center justify-center text-[16px] mb-2 shrink-0">
                        📈
                      </div>
                      <p className="text-[16px] font-bold text-[#22C55E] mt-1 leading-tight">
                        {formatCOP(statsForMonth.ingresos)}
                      </p>
                      <span className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mt-1">
                        Ingresos
                      </span>
                    </div>

                    {/* Egresos Card */}
                    <div className="bg-white rounded-[16px] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-[#E5E7EB]/50 flex flex-col">
                      <div className="w-8 h-8 rounded-[8px] bg-[#FEE2E2] flex items-center justify-center text-[16px] mb-2 shrink-0">
                        📉
                      </div>
                      <p className="text-[16px] font-bold text-[#EF4444] mt-1 leading-tight">
                        {formatCOP(statsForMonth.egresos)}
                      </p>
                      <span className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mt-1">
                        Egresos
                      </span>
                    </div>

                  </div>

                  {/* Sección Últimos Movimientos */}
                  <div className="space-y-3 mt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[18px] font-bold text-[#1A1A2E]">Últimos movimientos</h3>
                      {transactions.length > 0 && (
                        <button 
                          onClick={() => setActiveTab('historial')}
                          className="text-[13px] font-bold text-[#5B8CF5] cursor-pointer hover:underline"
                        >
                          Ver todos
                        </button>
                      )}
                    </div>

                    {transactions.length === 0 ? (
                      /* ESTADO VACÍO ILUSTRATIVO */
                      <div className="bg-white rounded-[24px] p-8 text-center border border-gray-100/50 space-y-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                        <div className="w-24 h-24 bg-[#EEF2FF] rounded-full flex items-center justify-center mx-auto text-[#5B8CF5]">
                          <PiggyBank size={40} className="stroke-[1.5]" />
                        </div>
                        <div>
                          <h4 className="text-[16px] font-bold text-[#1A1A2E]">Aún no hay movimientos</h4>
                          <p className="text-[13px] text-[#6B7280] mt-1">Registra tu primer gasto o ingreso para empezar a controlar tus finanzas.</p>
                        </div>
                        <button
                          id="empty-state-add-btn"
                          onClick={() => setIsAddTxOpen(true)}
                          className="w-full bg-[#5B8CF5] text-white text-[14px] font-bold py-3.5 rounded-xl hover:bg-[#5B8CF5]/95 transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={18} />
                          Agregar Movimiento
                        </button>
                      </div>
                    ) : (
                      /* LISTA DE MOVIMIENTOS RECIENTES */
                      <div className="space-y-2">
                        {transactions.slice(0, 5).map(tx => {
                          const isIngreso = tx.type === 'ingreso';
                          return (
                            <div 
                              key={tx.id} 
                              className="bg-white rounded-[12px] p-3 shadow-[2px_2px_5px_rgba(0,0,0,0.02)] border border-[#E5E7EB]/50 flex items-center gap-3 hover:scale-[1.01] transition-all"
                            >
                              <div className="w-10 h-10 bg-[#F3F4F6] rounded-[10px] flex items-center justify-center text-[18px] shrink-0">
                                {getCategoryIconEmoji(tx.category)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[14px] font-semibold text-[#1A1A2E] truncate leading-tight">
                                  {tx.description}
                                </p>
                                <p className="text-[12px] text-[#6B7280] mt-0.5">
                                  {formatDateSpan(tx.date)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 ml-2">
                                <span className={`text-[14px] font-bold ${isIngreso ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                                  {isIngreso ? '+' : '-'}&nbsp;{formatCOP(tx.amount)}
                                </span>
                                <button
                                  onClick={() => handleDeleteTransaction(tx.id)}
                                  className="text-gray-300 hover:text-[#EF4444] p-1.5 rounded-lg active:bg-gray-50 shrink-0"
                                  title="Eliminar"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                  </div>

                  {/* Mini-Inspiración o Tip rápido */}
                  <div className="bg-[#EEF2FF] rounded-2xl p-4 border border-blue-100 flex gap-3 items-start">
                    <Sparkles className="text-[#5B8CF5] shrink-0 mt-0.5" size={18} />
                    <div>
                      <h4 className="text-[13px] font-bold text-[#5B8CF5]">Tip de Doble del día</h4>
                      <p className="text-[12px] text-[#6B7280] mt-1 leading-relaxed">
                        ¿Sabías que el método 50/30/20 es ideal para organizar ingresos sin estresarse? Visita la sección <strong>Aprender</strong> para simular tu presupuesto de inmediato.
                      </p>
                    </div>
                  </div>

                </div>
              )}

              {/* ======================================= */}
              {/* TAB: PRESUPUESTO                         */}
              {/* ======================================= */}
              {activeTab === 'presupuesto' && (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 border border-gray-100/50">
                    <p className="text-[13px] text-[#6B7280] leading-relaxed">
                      Controla cuánto gastas por categoría en este mes. Las barras de progreso cambian de color de verde a rojo para alertarte cuando te estás acercando a tu límite.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {categoriesWithSpent.map(cat => {
                      const percentage = cat.limit > 0 ? Math.round((cat.spent / cat.limit) * 100) : 0;
                      
                      // Progress bar colors: Green (< 70%), Yellow (70-100%), Red (> 100%)
                      let progressColorClass = 'bg-[#22C55E]';
                      let bgLightClass = 'bg-[#DCFCE7]';
                      let textColorClass = 'text-[#22C55E]';
                      if (percentage >= 70 && percentage <= 100) {
                        progressColorClass = 'bg-[#F5A623]';
                        bgLightClass = 'bg-[#FEF3C7]';
                        textColorClass = 'text-[#D97706]';
                      } else if (percentage > 100) {
                        progressColorClass = 'bg-[#EF4444]';
                        bgLightClass = 'bg-[#FEE2E2]';
                        textColorClass = 'text-[#EF4444]';
                      }

                      return (
                        <div key={cat.id} className="bg-white rounded-[16px] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-[#E5E7EB]/50 space-y-3">
                          
                          {/* Cabecera del presupuesto */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-[10px] bg-[#F3F4F6] flex items-center justify-center text-[18px] shrink-0">
                                {getCategoryIconEmoji(cat.name)}
                              </div>
                              <div>
                                <h4 className="text-[14px] font-bold text-[#1A1A2E] leading-tight">{cat.name}</h4>
                                <span className="text-[11px] font-semibold text-[#6B7280]">Límite mensual</span>
                              </div>
                            </div>
                            
                            <div className="text-right flex items-center gap-2">
                              <div>
                                <span className="text-[13px] font-bold text-[#1A1A2E]">{percentage}%</span>
                              </div>
                              {/* Option to delete custom categories */}
                              {!['Comida', 'Transporte', 'Entretenimiento', 'Servicios', 'Otros'].includes(cat.name) && (
                                <button
                                  onClick={() => handleDeleteCategory(cat.id, cat.name)}
                                  className="text-gray-300 hover:text-[#EF4444] p-1.5 rounded-lg active:bg-gray-50 cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Progress Bar Container */}
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${progressColorClass}`}
                              style={{ width: `${Math.min(100, percentage)}%` }}
                            />
                          </div>

                          {/* Limit breakdown */}
                          <div className="flex justify-between text-[12px] font-semibold">
                            <span className="text-[#6B7280]">
                              Gastado: <strong className="text-[#1A1A2E]">{formatCOP(cat.spent)}</strong>
                            </span>
                            <span className="text-[#6B7280]">
                              Cupo: <strong className="text-[#1A1A2E]">{formatCOP(cat.limit)}</strong>
                            </span>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                  {/* Add New Category Button */}
                  <button
                    id="new-category-btn"
                    onClick={() => setIsAddCategoryOpen(true)}
                    className="w-full py-4 bg-white border-2 border-dashed border-[#5B8CF5]/40 text-[#5B8CF5] text-[14px] font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer min-h-[48px]"
                  >
                    <PlusCircle size={18} />
                    Nueva Categoría de Presupuesto
                  </button>

                </div>
              )}

              {/* ======================================= */}
              {/* TAB: METAS                              */}
              {/* ======================================= */}
              {activeTab === 'metas' && (
                <div className="space-y-4">
                  <div className="bg-white rounded-[16px] p-4 border border-[#E5E7EB]/50">
                    <p className="text-[13px] text-[#6B7280] leading-relaxed">
                      El ahorro es el combustible de tus metas. Aquí puedes separar dinero para propósitos específicos y ver el avance con hermosos anillos de progreso.
                    </p>
                  </div>

                  {goals.length === 0 ? (
                    <div className="bg-white rounded-[24px] p-8 text-center border border-gray-100/50 space-y-3">
                      <div className="w-20 h-20 bg-[#EEF2FF] rounded-full flex items-center justify-center mx-auto text-[#5B8CF5]">
                        <Target size={36} />
                      </div>
                      <h4 className="text-[15px] font-bold">No tienes metas registradas</h4>
                      <p className="text-[13px] text-[#6B7280]">Crea tu primera meta como un viaje, un celular o un fondo de reserva.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {goals.map(goal => {
                        const progress = goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0;
                        const faltante = Math.max(0, goal.target - goal.current);
                        
                        // Circular progression geometry
                        const radius = 22;
                        const circ = 2 * Math.PI * radius;
                        const strokeOffset = circ - (Math.min(100, progress) / 100) * circ;

                        return (
                          <div key={goal.id} className="bg-white rounded-[16px] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-[#E5E7EB]/50 flex items-center gap-4">
                            
                            {/* Circular Progress Ring with Emoji in Center */}
                            <div className="relative shrink-0 flex items-center justify-center w-14 h-14">
                              <svg className="w-full h-full transform -rotate-90">
                                <circle 
                                  cx="28" 
                                  cy="28" 
                                  r={radius} 
                                  className="stroke-gray-100 fill-none" 
                                  strokeWidth="4.5"
                                />
                                <circle 
                                  cx="28" 
                                  cy="28" 
                                  r={radius} 
                                  className="stroke-[#5B8CF5] fill-none transition-all duration-700 stroke-linecap-round" 
                                  strokeWidth="4.5"
                                  strokeDasharray={circ}
                                  strokeDashoffset={strokeOffset}
                                />
                              </svg>
                              <span className="absolute text-[22px] leading-none mb-1">
                                {goal.emoji}
                              </span>
                            </div>

                            {/* Info on Middle */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h4 className="text-[14px] font-bold text-[#1A1A2E] truncate leading-tight">
                                  {goal.name}
                                </h4>
                                <button
                                  onClick={() => handleDeleteGoal(goal.id, goal.name)}
                                  className="text-gray-300 hover:text-[#EF4444] p-1.5 rounded-lg active:bg-gray-50"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                              <p className="text-[11px] font-semibold text-[#6B7280] mt-0.5">
                                Guardado: <strong className="text-[#1A1A2E]">{formatCOP(goal.current)}</strong> de {formatCOP(goal.target)}
                              </p>
                              
                              {/* Subtitle / Missing */}
                              <p className="text-[12px] font-bold text-[#5B8CF5] mt-1.5 flex items-center gap-1">
                                {faltante === 0 ? (
                                  <span className="text-[#22C55E] flex items-center gap-0.5">
                                    <Award size={12} /> ¡Meta lograda!
                                  </span>
                                ) : (
                                  <span>Faltan {formatCOP(faltante)}</span>
                                )}
                                <span className="text-[10px] text-gray-400 font-semibold">• {progress}%</span>
                              </p>
                            </div>

                            {/* Aportar Button */}
                            {faltante > 0 && (
                              <button
                                onClick={() => setIsAportarOpen(goal)}
                                className="shrink-0 h-[44px] px-3.5 bg-[#EEF2FF] text-[#5B8CF5] hover:bg-[#5B8CF5] hover:text-white text-[13px] font-bold rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Plus size={14} />
                                Aportar
                              </button>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add New Goal Button */}
                  <button
                    id="new-goal-btn"
                    onClick={() => setIsAddGoalOpen(true)}
                    className="w-full py-4 bg-white border-2 border-dashed border-[#5B8CF5]/40 text-[#5B8CF5] text-[14px] font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer min-h-[48px]"
                  >
                    <PlusCircle size={18} />
                    Nueva Meta de Ahorro
                  </button>

                </div>
              )}

              {/* ======================================= */}
              {/* TAB: HISTORIAL                           */}
              {/* ======================================= */}
              {activeTab === 'historial' && (
                <div className="space-y-4">
                  
                  {/* Sticky Search bar & Filters */}
                  <div className="space-y-3 sticky top-0 bg-[#F5F5F0] py-2 z-10">
                    
                    {/* Rounded Search input */}
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar movimiento..." 
                        className="w-full h-12 pl-11 pr-4 rounded-xl bg-white border border-gray-200 text-[16px] font-medium text-[#1A1A2E] placeholder-gray-400 focus:outline-none focus:border-[#5B8CF5] shadow-[0_1px_4px_rgba(0,0,0,0.01)]"
                      />
                      {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600">
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    {/* Filter Pills */}
                    <div className="flex gap-2">
                      {(['todos', 'ingreso', 'egreso'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setHistoryFilter(f)}
                          className={`flex-1 py-2 rounded-lg text-[12px] font-bold capitalize transition-all cursor-pointer min-h-[36px] ${
                            historyFilter === f 
                              ? 'bg-[#5B8CF5] text-white shadow-sm' 
                              : 'bg-white text-[#6B7280] border border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          {f === 'todos' ? 'Todos' : f === 'ingreso' ? 'Ingresos' : 'Gastos'}
                        </button>
                      ))}
                    </div>

                  </div>

                  {/* Grouped lists */}
                  {groupedTransactions.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center border border-gray-100/50">
                      <p className="text-[14px] text-[#6B7280]">No se encontraron movimientos con los filtros seleccionados.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {groupedTransactions.map(group => (
                        <div key={group.date} className="space-y-1.5">
                          {/* Date separator sticky label */}
                          <div className="sticky top-28 bg-[#F5F5F0]/90 backdrop-blur-xs py-1.5 px-1 z-5">
                            <span className="text-[12px] font-bold text-[#6B7280]">
                              {formatDateSpan(group.date)}
                            </span>
                          </div>
                          
                          {/* List of items */}
                          <div className="space-y-2">
                            {group.list.map(tx => {
                              const isIngreso = tx.type === 'ingreso';
                              return (
                                <div 
                                  key={tx.id} 
                                  className="bg-white rounded-[12px] p-3 shadow-[2px_2px_5px_rgba(0,0,0,0.02)] border border-[#E5E7EB]/50 flex items-center justify-between"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 bg-[#F3F4F6] rounded-[10px] flex items-center justify-center text-[18px] shrink-0">
                                      {getCategoryIconEmoji(tx.category)}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-[14px] font-semibold text-[#1A1A2E] truncate leading-tight">
                                        {tx.description}
                                      </p>
                                      <p className="text-[12px] text-[#6B7280] mt-0.5">
                                        {tx.category}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0 ml-2">
                                    <span className={`text-[14px] font-bold ${isIngreso ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                                      {isIngreso ? '+' : '-'}&nbsp;{formatCOP(tx.amount)}
                                    </span>
                                    <button
                                      onClick={() => handleDeleteTransaction(tx.id)}
                                      className="text-gray-300 hover:text-[#EF4444] p-1.5 rounded-lg active:bg-gray-50"
                                      title="Eliminar movimiento"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                        </div>
                      ))}
                    </div>
                  )}

                </div>
              )}

              {/* ======================================= */}
              {/* TAB: APRENDER (Educación)               */}
              {/* ======================================= */}
              {activeTab === 'aprender' && !selectedLesson && (
                <div className="space-y-4">
                  
                  {/* Info Header Box */}
                  <div className="bg-white rounded-2xl p-4 border border-gray-100/50">
                    <p className="text-[13px] text-[#6B7280] leading-relaxed">
                      Domina las finanzas con lecciones sencillas diseñadas especialmente para ti. Descubre el poder de simular escenarios interactivos.
                    </p>
                  </div>

                  {/* List of lessons */}
                  <div className="space-y-3">
                    {INITIAL_LESSONS.map(lesson => {
                      const isRead = lessonsRead.includes(lesson.id);
                      return (
                        <div 
                          key={lesson.id}
                          onClick={() => {
                            setSelectedLesson(lesson);
                            // Set initial simulation value
                            if (!simValues[lesson.id]) {
                              setSimValues(prev => ({ ...prev, [lesson.id]: lesson.sliderDefault }));
                            }
                          }}
                          className="bg-white rounded-2xl p-4 border border-gray-100/50 flex items-center gap-4 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                        >
                          {/* Big Emoji */}
                          <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] flex items-center justify-center text-[28px] shrink-0">
                            {lesson.emoji}
                          </div>

                          {/* Text Description */}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-[14px] font-bold text-[#1A1A2E] leading-tight">
                              {lesson.title}
                            </h4>
                            <p className="text-[12px] text-[#6B7280] mt-1 leading-snug line-clamp-2">
                              {lesson.shortDesc}
                            </p>

                            {/* Badge */}
                            <div className="mt-2 flex">
                              {isRead ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#DCFCE7] text-[#22C55E] px-2 py-0.5 rounded-full">
                                  <BookOpenCheck size={10} /> Leída
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#FEF3C7] text-[#D97706] px-2 py-0.5 rounded-full">
                                  Pendiente
                                </span>
                              )}
                            </div>
                          </div>

                          <ChevronRight size={16} className="text-gray-400 shrink-0" />
                        </div>
                      );
                    })}
                  </div>

                </div>
              )}

              {/* LESSON DETAILS SUB-VIEW */}
              {activeTab === 'aprender' && selectedLesson && (
                <div className="space-y-4">
                  {/* Back button */}
                  <button 
                    onClick={() => setSelectedLesson(null)}
                    className="flex items-center gap-1.5 text-[13px] font-bold text-[#5B8CF5] cursor-pointer bg-white px-3.5 py-2.5 rounded-xl border border-gray-100"
                  >
                    <ChevronLeft size={16} />
                    Regresar a Lecciones
                  </button>

                  <div className="bg-white rounded-2xl p-5 border border-gray-100/50 space-y-4">
                    
                    {/* Heading */}
                    <div className="flex items-center gap-3">
                      <span className="text-[36px]">{selectedLesson.emoji}</span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#5B8CF5]">Lección Financiera</span>
                        <h3 className="text-[18px] font-bold text-[#1A1A2E] leading-tight">{selectedLesson.title}</h3>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="h-[1px] bg-gray-100 w-full" />

                    {/* Lesson Main Content */}
                    <div className="text-[13.5px] text-[#1A1A2E] leading-relaxed whitespace-pre-line space-y-2">
                      {selectedLesson.content}
                    </div>

                    {/* SIMULADOR INTERACTIVO */}
                    <div className="bg-[#F5F5F0] rounded-xl p-4 border border-gray-200/50 mt-6 space-y-4">
                      
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-bold uppercase tracking-wider text-[#6B7280]">
                          Simulador Interactivo
                        </span>
                        <div className="bg-blue-light text-[#5B8CF5] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          En tiempo real
                        </div>
                      </div>

                      {/* Slider label */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[13px] font-semibold text-[#1A1A2E]">
                          <span>{selectedLesson.sliderLabel}</span>
                          <span className="text-[#5B8CF5] font-bold">
                            {formatCOP(simValues[selectedLesson.id] || selectedLesson.sliderDefault)}
                          </span>
                        </div>
                        
                        {/* INPUT RANGE SLIDER */}
                        <input 
                          type="range"
                          min={selectedLesson.sliderMin}
                          max={selectedLesson.sliderMax}
                          step={selectedLesson.id === 'lesson_1' ? 100000 : selectedLesson.id === 'lesson_2' ? 10000 : 10000}
                          value={simValues[selectedLesson.id] || selectedLesson.sliderDefault}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setSimValues(prev => ({ ...prev, [selectedLesson.id]: val }));
                          }}
                          className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5B8CF5] focus:outline-none"
                        />
                        <div className="flex justify-between text-[10px] text-[#6B7280] font-semibold">
                          <span>Min: {formatCOP(selectedLesson.sliderMin)}</span>
                          <span>Max: {formatCOP(selectedLesson.sliderMax)}</span>
                        </div>
                      </div>

                      {/* Simulation calculations outputs */}
                      <div className="space-y-2.5 pt-2">
                        {selectedLesson.sliderCalculation(simValues[selectedLesson.id] || selectedLesson.sliderDefault).map((res, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3 border border-gray-100 flex items-center justify-between">
                            <span className="text-[12px] font-semibold text-[#6B7280]">{res.label}</span>
                            <span className="text-[13px] font-bold text-[#1A1A2E]">{res.value}</span>
                          </div>
                        ))}
                      </div>

                    </div>

                    {/* Mark as read button */}
                    <button
                      onClick={() => handleMarkLessonRead(selectedLesson.id)}
                      className="w-full h-[48px] mt-4 bg-[#5B8CF5] text-white text-[14px] font-bold rounded-xl active:scale-95 hover:bg-[#5B8CF5]/90 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 size={18} />
                      Marcar como Leída y Guardar
                    </button>

                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>

        {/* --- Floating Action Button (FAB) --- */}
        {/* Do not show FAB in learn detail screen or profile screen */}
        {activeTab !== 'aprender' && (
          <button 
            id="fab-add-tx-btn"
            onClick={() => setIsAddTxOpen(true)}
            className="absolute bottom-[80px] right-[20px] w-14 h-14 rounded-full bg-[#5B8CF5] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(91,140,245,0.4)] cursor-pointer z-40 active:scale-95 hover:scale-105 transition-all text-2xl font-bold border-none"
          >
            <Plus size={28} />
          </button>
        )}

        {/* --- Bottom Nav fija --- */}
        <nav className="absolute bottom-0 left-0 right-0 h-[64px] bg-white border-t-[1.5px] border-[#E5E7EB] flex justify-around items-center z-[100] pb-[env(safe-area-inset-bottom)] px-2 shrink-0">
          {[
            { id: 'inicio', label: 'Inicio', emoji: '🏠' },
            { id: 'presupuesto', label: 'Presup.', emoji: '📊' },
            { id: 'metas', label: 'Metas', emoji: '🎯' },
            { id: 'historial', label: 'Historial', emoji: '📋' },
            { id: 'aprender', label: 'Aprender', emoji: '📚' }
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as TabType);
                  setSelectedLesson(null);
                }}
                className={`flex flex-col items-center gap-[4px] flex-1 cursor-pointer select-none py-1 h-full justify-center ${
                  isActive ? "text-[#5B8CF5]" : "text-[#6B7280]"
                }`}
              >
                <span className="text-[20px] leading-none">{tab.emoji}</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.02em]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ======================================= */}
        {/* BOTTOM SHEET MODAL: ADD TRANSACTION      */}
        {/* ======================================= */}
        <AnimatePresence>
          {isAddTxOpen && (
            <>
              {/* Dark backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddTxOpen(false)}
                className="absolute inset-0 bg-[#1A1A2E] z-40 cursor-pointer"
              />
              
              {/* Bottom Sheet */}
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] shadow-2xl z-50 p-5 max-h-[85%] overflow-y-auto no-scrollbar"
              >
                {/* Drag / Handle bar indicator */}
                <div 
                  onClick={() => setIsAddTxOpen(false)}
                  className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 cursor-pointer" 
                />

                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[18px] font-extrabold text-[#1A1A2E]">Agregar Movimiento</h3>
                  <button 
                    onClick={() => setIsAddTxOpen(false)}
                    className="p-1 rounded-full bg-gray-100 text-gray-500 cursor-pointer hover:bg-gray-200"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleAddTransactionSubmit} className="space-y-4">
                  
                  {/* Type Toggle: Ingreso / Egreso */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTxType('egreso')}
                      className={`flex-1 h-[48px] rounded-xl text-[14px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
                        txType === 'egreso' 
                          ? 'bg-[#FEE2E2] border-[#EF4444] text-[#EF4444]' 
                          : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <TrendingDown size={16} />
                      Egreso / Gasto
                    </button>
                    <button
                      type="button"
                      onClick={() => setTxType('ingreso')}
                      className={`flex-1 h-[48px] rounded-xl text-[14px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
                        txType === 'ingreso' 
                          ? 'bg-[#DCFCE7] border-[#22C55E] text-[#22C55E]' 
                          : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <TrendingUp size={16} />
                      Ingreso
                    </button>
                  </div>

                  {/* Description Input */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Descripción</label>
                    <input 
                      type="text"
                      required
                      placeholder="Ej. Almuerzo, Uber, Salario..."
                      value={txDesc}
                      onChange={(e) => setTxDesc(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>

                  {/* Amount Input */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Monto (COP)</label>
                    <input 
                      type="number"
                      required
                      min="1"
                      step="any"
                      placeholder="Ej. 15000"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>

                  {/* Dynamic Category Selector */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Categoría</label>
                    <select
                      value={txCategory}
                      onChange={(e) => setTxCategory(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5] bg-white"
                    >
                      {txType === 'ingreso' ? (
                        <>
                          <option value="Salario">💰 Salario</option>
                          <option value="Otros">🔮 Otros Ingresos</option>
                        </>
                      ) : (
                        <>
                          {categories.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                          <option value="Ahorro">🎯 Ahorro</option>
                          <option value="Salario" disabled>Salario</option>
                        </>
                      )}
                    </select>
                  </div>

                  {/* Date Input */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Fecha</label>
                    <input 
                      type="date"
                      required
                      value={txDate}
                      onChange={(e) => setTxDate(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5] bg-white"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full h-[52px] bg-[#5B8CF5] text-white text-[15px] font-bold rounded-xl shadow-[0_4px_12px_rgba(91,140,245,0.3)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 border-none"
                  >
                    Registrar Movimiento
                  </button>

                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ======================================= */}
        {/* BOTTOM SHEET: NUEVA CATEGORÍA DE PRESUPUESTO */}
        {/* ======================================= */}
        <AnimatePresence>
          {isAddCategoryOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddCategoryOpen(false)}
                className="absolute inset-0 bg-[#1A1A2E] z-40 cursor-pointer"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] shadow-2xl z-50 p-5"
              >
                <div onClick={() => setIsAddCategoryOpen(false)} className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 cursor-pointer" />
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[18px] font-extrabold text-[#1A1A2E]">Nueva Categoría de Gasto</h3>
                  <button onClick={() => setIsAddCategoryOpen(false)} className="p-1 rounded-full bg-gray-100 text-gray-500 cursor-pointer">
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={handleAddCategorySubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Nombre de Categoría</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="Ej. Salud, Educación, Regalos..." 
                      value={catName} 
                      onChange={(e) => setCatName(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Límite Mensual Máximo (COP)</label>
                    <input 
                      type="number" 
                      required 
                      min="1000"
                      placeholder="Ej. 250000" 
                      value={catLimit} 
                      onChange={(e) => setCatLimit(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="w-full h-[52px] bg-[#5B8CF5] text-white text-[15px] font-bold rounded-xl active:scale-95 transition-all flex items-center justify-center cursor-pointer mt-2"
                  >
                    Crear Categoría
                  </button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ======================================= */}
        {/* BOTTOM SHEET: NUEVA META DE AHORRO       */}
        {/* ======================================= */}
        <AnimatePresence>
          {isAddGoalOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddGoalOpen(false)}
                className="absolute inset-0 bg-[#1A1A2E] z-40 cursor-pointer"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] shadow-2xl z-50 p-5 max-h-[85%] overflow-y-auto no-scrollbar"
              >
                <div onClick={() => setIsAddGoalOpen(false)} className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 cursor-pointer" />
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[18px] font-extrabold text-[#1A1A2E]">Nueva Meta de Ahorro</h3>
                  <button onClick={() => setIsAddGoalOpen(false)} className="p-1 rounded-full bg-gray-100 text-gray-500 cursor-pointer">
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={handleAddGoalSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Nombre de la Meta</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="Ej. Consola de videojuegos, Seguro de auto..." 
                      value={goalName} 
                      onChange={(e) => setGoalName(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>
                  
                  {/* Emoji selector row */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Selecciona un Emoji ({goalEmoji})</label>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar py-2.5 px-1 bg-[#F5F5F0] rounded-xl border border-gray-100">
                      {GOAL_EMOJIS.map(em => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setGoalEmoji(em)}
                          className={`text-2xl p-2 rounded-xl active:scale-95 transition-all shrink-0 cursor-pointer ${
                            goalEmoji === em ? 'bg-white border-2 border-[#5B8CF5] scale-110 shadow-sm' : 'hover:bg-white/50'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Monto Meta (COP)</label>
                      <input 
                        type="number" 
                        required 
                        min="1000"
                        placeholder="Ej. 1000000" 
                        value={goalTarget} 
                        onChange={(e) => setGoalTarget(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Ahorro Inicial (COP)</label>
                      <input 
                        type="number" 
                        min="0"
                        placeholder="Opcional. Ej. 200000" 
                        value={goalCurrent} 
                        onChange={(e) => setGoalCurrent(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full h-[52px] bg-[#5B8CF5] text-white text-[15px] font-bold rounded-xl active:scale-95 transition-all flex items-center justify-center cursor-pointer mt-2"
                  >
                    Crear Meta
                  </button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ======================================= */}
        {/* BOTTOM SHEET: APORTAR A META             */}
        {/* ======================================= */}
        <AnimatePresence>
          {isAportarOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAportarOpen(null)}
                className="absolute inset-0 bg-[#1A1A2E] z-40 cursor-pointer"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] shadow-2xl z-50 p-5"
              >
                <div onClick={() => setIsAportarOpen(null)} className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 cursor-pointer" />
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Ahorrar para meta</span>
                    <h3 className="text-[18px] font-extrabold text-[#1A1A2E] leading-tight">
                      {isAportarOpen.emoji}&nbsp;{isAportarOpen.name}
                    </h3>
                  </div>
                  <button onClick={() => setIsAportarOpen(null)} className="p-1 rounded-full bg-gray-100 text-gray-500 cursor-pointer">
                    <X size={16} />
                  </button>
                </div>
                
                <form onSubmit={handleAportarSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">
                      <span>Monto del Aporte</span>
                      <span>Meta restante: {formatCOP(isAportarOpen.target - isAportarOpen.current)}</span>
                    </div>
                    <input 
                      type="number" 
                      required 
                      min="1"
                      max={isAportarOpen.target - isAportarOpen.current}
                      placeholder="Ej. 50000" 
                      value={aporteAmount} 
                      onChange={(e) => setAporteAmount(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>
                  
                  <p className="text-[11px] text-gray-500 font-medium">
                    * El valor se sumará a los ahorros de tu meta, y registrará un movimiento de egreso bajo la categoría de &apos;Ahorro&apos; para mantener tu balance neto sincronizado.
                  </p>

                  <button 
                    type="submit" 
                    className="w-full h-[52px] bg-[#5B8CF5] text-white text-[15px] font-bold rounded-xl active:scale-95 transition-all flex items-center justify-center cursor-pointer mt-2"
                  >
                    Guardar Aporte
                  </button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ======================================= */}
        {/* BOTTOM SHEET: USER PROFILE & AJUSTES    */}
        {/* ======================================= */}
        <AnimatePresence>
          {isProfileOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsProfileOpen(false)}
                className="absolute inset-0 bg-[#1A1A2E] z-40 cursor-pointer"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] shadow-2xl z-50 p-5 max-h-[85%] overflow-y-auto no-scrollbar"
              >
                <div onClick={() => setIsProfileOpen(false)} className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 cursor-pointer" />
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[18px] font-extrabold text-[#1A1A2E]">Ajustes de Doble</h3>
                  <button onClick={() => setIsProfileOpen(false)} className="p-1 rounded-full bg-gray-100 text-gray-500 cursor-pointer">
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-5">
                  
                  {/* Name editor */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Tu Nombre de Usuario</label>
                    <input 
                      type="text" 
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Ingresa tu nombre..." 
                      className="w-full h-12 px-4 rounded-xl border border-gray-200 text-[16px] font-medium text-[#1A1A2E] focus:outline-none focus:border-[#5B8CF5]"
                    />
                  </div>

                  <div className="h-[1px] bg-gray-100 w-full" />

                  {/* Summary of Data */}
                  <div className="space-y-2">
                    <h4 className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Resumen de almacenamiento</h4>
                    <div className="bg-[#F5F5F0] rounded-xl p-3.5 space-y-2 text-[12px] font-semibold text-[#1A1A2E]">
                      <div className="flex justify-between">
                        <span>Transacciones totales:</span>
                        <span>{transactions.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Categorías de presupuesto:</span>
                        <span>{categories.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Metas activas:</span>
                        <span>{goals.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Lecciones completadas:</span>
                        <span>{lessonsRead.length} / {INITIAL_LESSONS.length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-[1px] bg-gray-100 w-full" />

                  {/* Danger Zone Actions */}
                  <div className="space-y-2.5">
                    <h4 className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider text-[#EF4444]">Zona de control de datos</h4>
                    
                    <button
                      onClick={handleResetData}
                      className="w-full h-[48px] bg-[#EEF2FF] text-[#5B8CF5] text-[13px] font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer border-none"
                    >
                      <RotateCcw size={16} />
                      Restablecer Demostración
                    </button>

                    <button
                      onClick={handleClearAllData}
                      className="w-full h-[48px] bg-[#FEE2E2] text-[#EF4444] text-[13px] font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer border-none"
                    >
                      <Trash2 size={16} />
                      Vaciar Todos los Datos
                    </button>
                  </div>

                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
