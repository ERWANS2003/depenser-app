// app/dashboard/budgets/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, getMonthName } from "@/lib/utils";

export default function BudgetsPage() {
  const { data: session } = useSession();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  
  const currency = session?.user?.currency || "XOF";

  const [form, setForm] = useState({ categoryId: "", amount: "" });

  async function loadData() {
    setLoading(true);
    const [bRes, cRes] = await Promise.all([
      fetch(`/api/budgets?month=${month}&year=${year}`),
      fetch(`/api/categories`)
    ]);
    const bData = await bRes.json();
    const cData = await cRes.json();
    setBudgets(bData);
    setCategories(cData);
    if (cData.length > 0 && !form.categoryId) {
      setForm(f => ({ ...f, categoryId: cData[0].id }));
    }
    setLoading(false);
  }

  useEffect(() => { loadData(); }, [month, year]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryId || !form.amount) return;
    
    await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, month, year })
    });
    setForm(f => ({ ...f, amount: "" }));
    loadData();
  };

  const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: getMonthName(i + 1) }));

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Budgets 🎯</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            Gérez vos limites de dépenses par catégorie
          </p>
        </div>
        <select
          className="input !w-auto text-sm"
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
        >
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ajouter un budget */}
        <div className="card p-6 md:col-span-1 h-fit">
          <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider text-green-400">Nouveau Budget</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Catégorie</label>
              <select 
                className="input" 
                value={form.categoryId} 
                onChange={e => setForm({...form, categoryId: e.target.value})}
              >
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Limite ({currency})</label>
              <input 
                type="number" 
                className="input font-mono" 
                placeholder="Ex: 50000" 
                value={form.amount}
                onChange={e => setForm({...form, amount: e.target.value})}
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full justify-center">Enregistrer</button>
          </form>
        </div>

        {/* Liste des budgets */}
        <div className="md:col-span-2 space-y-4">
          {loading ? (
            <p className="text-center text-sm py-8" style={{ color: "var(--text-muted)" }}>Chargement...</p>
          ) : budgets.length === 0 ? (
            <div className="card p-8 text-center border-dashed border-[var(--border)]">
              <div className="text-4xl mb-3">🎯</div>
              <p className="text-sm text-white mb-1">Aucun budget défini</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Fixez des limites pour mieux gérer votre argent ce mois-ci.</p>
            </div>
          ) : (
            budgets.map(b => {
              const pct = Math.min(100, (b.spent / b.amount) * 100);
              const isOver = b.spent > b.amount;
              const remaining = b.amount - b.spent;

              return (
                <div key={b.id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: b.category.color + "20", color: b.category.color }}>
                        {b.category.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{b.category.name}</h3>
                        <p className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                          {formatCurrency(b.spent, currency)} / {formatCurrency(b.amount, currency)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {isOver ? (
                        <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded-lg">Dépassement de {formatCurrency(Math.abs(remaining), currency)}</span>
                      ) : (
                        <span className="text-xs font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded-lg">Reste {formatCurrency(remaining, currency)}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="h-2 bg-[#1e2e22] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${isOver ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {isOver && <p className="text-[10px] text-red-400 mt-2 text-right">⚠️ Vous avez dépassé votre limite pour cette catégorie.</p>}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
