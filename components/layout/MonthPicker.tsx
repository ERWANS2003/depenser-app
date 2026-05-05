// components/layout/MonthPicker.tsx
"use client";
import { getMonthName } from "@/lib/utils";

interface MonthPickerProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
}

export function MonthPicker({ month, year, onChange }: MonthPickerProps) {
  const handlePrev = () => {
    if (month === 1) {
      onChange(12, year - 1);
    } else {
      onChange(month - 1, year);
    }
  };

  const handleNext = () => {
    if (month === 12) {
      onChange(1, year + 1);
    } else {
      onChange(month + 1, year);
    }
  };

  return (
    <div className="flex items-center gap-2 bg-[#0d1510] border border-[var(--border)] rounded-xl p-1 shrink-0">
      <button 
        onClick={handlePrev}
        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1e2e22] text-[var(--text-muted)] hover:text-white transition-colors"
      >
        ‹
      </button>
      
      <div className="text-sm font-semibold w-28 text-center text-white capitalize select-none">
        {getMonthName(month)} {year}
      </div>
      
      <button 
        onClick={handleNext}
        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1e2e22] text-[var(--text-muted)] hover:text-white transition-colors"
      >
        ›
      </button>
    </div>
  );
}
