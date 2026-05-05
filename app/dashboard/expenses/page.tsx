// app/dashboard/expenses/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, getMonthName } from "@/lib/utils";
import { AddExpenseModal } from "@/components/expenses/AddExpenseModal";
import { ExpenseItem } from "@/components/expenses/ExpenseItem";

export default function ExpensesPage() {
  const { data: session } = useSession();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());

  const currency = session?.user?.currency || "XOF";

  async function loadExpenses() {
    setLoading(true);
    const res = await fetch(`/api/expenses?month=${month}&year=${year}`);
    const data = await res.json();
    setExpenses(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => { loadExpenses(); }, [month, year]);

  const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: getMonthName(i + 1) }));

  const filtered = expenses.filter((e) => {
    if (filter !== "all" && e.type !== filter) return false;
    if (search && !e.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalFiltered = filtered.reduce((s, e) => s + (e.type === "expense" ? -e.amount : e.amount), 0);

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <div className="flex gap-2">
          <a href="/api/export" target="_blank" className="btn-ghost flex items-center justify-center">
            📥 Exporter
          </a>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            + Nouvelle
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-4 flex flex-wrap gap-3">
        <select
          className="input !w-auto text-sm flex-none"
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
        >
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>

        <div className="flex gap-1 flex-none">
          {["all", "expense", "income"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === f
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "text-[var(--text-muted)] hover:text-white border border-[var(--border)]"
              }`}
            >
              {f === "all" ? "Tout" : f === "expense" ? "Dépenses" : "Revenus"}
            </button>
          ))}
        </div>

        <input
          className="input flex-1 min-w-32 text-sm"
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Summary */}
      {filtered.length > 0 && (
        <div className="flex items-center justify-between text-sm mb-3 px-1">
          <span style={{ color: "var(--text-muted)" }}>{filtered.length} transaction(s)</span>
          <span className={`font-bold font-mono ${totalFiltered >= 0 ? "text-green-400" : "text-red-400"}`}>
            {totalFiltered >= 0 ? "+" : ""}{formatCurrency(totalFiltered, currency)}
          </span>
        </div>
      )}

      {/* List */}
      <div className="card p-4 space-y-2">
        {loading ? (
          <div className="py-12 text-center text-sm" style={{ color: "var(--text-muted)" }}>Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-2xl mb-2">📭</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Aucune transaction trouvée</p>
          </div>
        ) : (
          filtered.map((exp) => (
            <ExpenseItem key={exp.id} expense={exp} currency={currency} onDelete={loadExpenses} onEdit={loadExpenses} />
          ))
        )}
      </div>

      {showAdd && (
        <AddExpenseModal
          onClose={() => setShowAdd(false)}
          onSuccess={() => { setShowAdd(false); loadExpenses(); }}
        />
      )}
    </div>
  );
}
