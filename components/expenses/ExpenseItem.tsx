// components/expenses/ExpenseItem.tsx
"use client";
import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { AddExpenseModal } from "./AddExpenseModal";

interface Props {
  expense: any;
  currency: string;
  onDelete: () => void;
  onEdit: () => void;
}

export function ExpenseItem({ expense, currency, onDelete, onEdit }: Props) {
  const [showEdit, setShowEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm("Supprimer cette transaction ?")) return;
    setDeleting(true);
    await fetch(`/api/expenses/${expense.id}`, { method: "DELETE" });
    onDelete();
  }

  const date = new Date(expense.date);
  const dateStr = date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });

  return (
    <>
      <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#162019] transition-colors group">
        {/* Category icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
          style={{ background: `${expense.category.color}20`, border: `1px solid ${expense.category.color}30` }}
        >
          {expense.category.icon}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-white truncate">{expense.description}</div>
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
            {expense.category.name} · {dateStr}
          </div>
        </div>

        {/* Amount */}
        <div className={`font-mono font-bold text-sm flex-shrink-0 ${expense.type === "income" ? "text-green-400" : "text-red-400"}`}>
          {expense.type === "income" ? "+" : "-"}{formatCurrency(expense.amount, currency)}
        </div>

        {/* Actions */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => setShowEdit(true)}
            className="p-1.5 rounded-lg hover:bg-[#1e2e22] text-[var(--text-muted)] hover:text-white text-xs transition-colors"
            title="Modifier"
          >
            ✎
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--text-muted)] hover:text-red-400 text-xs transition-colors"
            title="Supprimer"
          >
            ✕
          </button>
        </div>
      </div>

      {showEdit && (
        <AddExpenseModal
          expense={expense}
          onClose={() => setShowEdit(false)}
          onSuccess={() => { setShowEdit(false); onEdit(); }}
        />
      )}
    </>
  );
}
