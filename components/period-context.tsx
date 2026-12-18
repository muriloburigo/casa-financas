"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MONTHS } from "@/lib/utils";

const FIRST_YEAR = 2026;
const STORAGE_KEY = "casa-financas:period";

// Anos disponíveis: de 2026 até o ano seguinte ao atual (planejamento do próximo ano)
export function availableYears(): number[] {
  const last = Math.max(new Date().getFullYear() + 1, FIRST_YEAR);
  return Array.from({ length: last - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
}

interface PeriodState {
  month: number;
  year: number;
  setMonth: (m: number) => void;
  setYear: (y: number) => void;
  prev: () => void;
  next: () => void;
  canPrev: boolean;
  canNext: boolean;
}

const PeriodContext = createContext<PeriodState | null>(null);

export function PeriodProvider({ children }: { children: React.ReactNode }) {
  const now = new Date();
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });

  // Restaura o último período escolhido (mantém o mesmo mês/ano ao trocar de tela ou recarregar)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved && availableYears().includes(saved.year) && saved.month >= 1 && saved.month <= 12) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com localStorage após hidratação
        setPeriod({ month: saved.month, year: saved.year });
      }
    } catch {}
  }, []);

  const update = useCallback((p: { month: number; year: number }) => {
    setPeriod(p);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {}
  }, []);

  const years = availableYears();
  const { month, year } = period;
  const canPrev = !(month === 1 && year === years[0]);
  const canNext = !(month === 12 && year === years[years.length - 1]);

  const value: PeriodState = {
    month,
    year,
    setMonth: (m) => update({ month: m, year }),
    setYear: (y) => update({ month, year: y }),
    prev: () => { if (canPrev) update(month === 1 ? { month: 12, year: year - 1 } : { month: month - 1, year }); },
    next: () => { if (canNext) update(month === 12 ? { month: 1, year: year + 1 } : { month: month + 1, year }); },
    canPrev,
    canNext,
  };

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function usePeriod(): PeriodState {
  const ctx = useContext(PeriodContext);
  if (!ctx) throw new Error("usePeriod precisa estar dentro de PeriodProvider");
  return ctx;
}

const selectCls = "text-sm border border-zinc-200 rounded-lg px-3 py-1.5 bg-white text-zinc-700";

export function YearSelect({ onChange, className = selectCls }: { onChange?: () => void; className?: string }) {
  const { year, setYear } = usePeriod();
  return (
    <select
      value={year}
      onChange={(e) => { setYear(parseInt(e.target.value)); onChange?.(); }}
      className={className}
      aria-label="Ano"
    >
      {availableYears().map((y) => <option key={y} value={y}>{y}</option>)}
    </select>
  );
}

// Seletor mês + ano com setas que atravessam a virada do ano (Dez/2026 → Jan/2027)
export function PeriodPicker({ onChange, arrows = true }: { onChange?: () => void; arrows?: boolean }) {
  const { month, setMonth, prev, next, canPrev, canNext } = usePeriod();
  const arrowCls = "p-1.5 rounded-lg hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors";
  return (
    <div className="flex items-center gap-1">
      {arrows && (
        <button onClick={() => { prev(); onChange?.(); }} disabled={!canPrev} className={arrowCls} aria-label="Mês anterior">
          <ChevronLeft className="h-4 w-4 text-zinc-600" />
        </button>
      )}
      <select
        value={month}
        onChange={(e) => { setMonth(parseInt(e.target.value)); onChange?.(); }}
        className={selectCls}
        aria-label="Mês"
      >
        {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
      </select>
      <YearSelect onChange={onChange} />
      {arrows && (
        <button onClick={() => { next(); onChange?.(); }} disabled={!canNext} className={arrowCls} aria-label="Próximo mês">
          <ChevronRight className="h-4 w-4 text-zinc-600" />
        </button>
      )}
    </div>
  );
}
