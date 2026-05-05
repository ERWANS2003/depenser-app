// components/expenses/AddExpenseModal.tsx
"use client";
import { useEffect, useState } from "react";

interface Props {
  onClose: () => void;
  onSuccess: () => void;
  expense?: any; // for editing
}

export function AddExpenseModal({ onClose, onSuccess, expense }: Props) {
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    amount: expense?.amount?.toString() || "",
    description: expense?.description || "",
    date: expense?.date?.split("T")[0] || new Date().toISOString().split("T")[0],
    type: expense?.type || "expense",
    categoryId: expense?.categoryId || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((data) => {
      setCategories(Array.isArray(data) ? data : []);
      if (!expense && data.length > 0) {
        setForm((f) => ({ ...f, categoryId: data[0].id }));
      }
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const url = expense ? `/api/expenses/${expense.id}` : "/api/expenses";
    const method = expense ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: parseFloat(form.amount),
      }),
    });

    if (res.ok) {
      onSuccess();
    } else {
      const data = await res.json();
      setError(data.error || "Erreur");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md card p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">
            {expense ? "Modifier" : "Nouvelle transaction"}
          </h2>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-white text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Smart Entry */}
          {!expense && (
            <div className="p-3 bg-green-500/5 border border-green-500/20 rounded-xl mb-4">
              <label className="block text-xs font-semibold mb-2 flex items-center gap-2 text-green-400">
                <span>🤖 Saisie Intelligente</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: J'ai acheté un café à 2€"
                  className="input flex-1 text-sm bg-[#0d1510]"
                  id="smart-entry"
                  onKeyDown={async (e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const val = e.currentTarget.value;
                      if (!val) return;
                      const btn = document.getElementById("btn-smart-entry") as HTMLButtonElement;
                      if (btn) btn.click();
                    }
                  }}
                />
                <button
                  type="button"
                  id="btn-smart-entry"
                  className="btn-primary px-3 text-lg"
                  onClick={async () => {
                    const input = document.getElementById("smart-entry") as HTMLInputElement;
                    if (!input.value) return;
                    try {
                      input.disabled = true;
                      const res = await fetch("/api/ai", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ prompt: input.value, isParseMode: true })
                      });
                      const data = await res.json();
                      if (data.amount) setForm(f => ({ ...f, amount: data.amount.toString() }));
                      if (data.description) setForm(f => ({ ...f, description: data.description }));
                      if (data.categoryId) setForm(f => ({ ...f, categoryId: data.categoryId }));
                    } catch(err) {
                      console.error(err);
                    } finally {
                      input.disabled = false;
                      input.value = "";
                    }
                  }}
                >
                  ✨
                </button>
              </div>
            </div>
          )}

          {/* Type toggle */}
          <div className="flex gap-2 p-1 bg-[#0d1510] rounded-xl border border-[var(--border)]">
            {["expense", "income"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  form.type === t
                    ? t === "expense"
                      ? "bg-red-500/20 text-red-400 border border-red-500/30"
                      : "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {t === "expense" ? "↓ Dépense" : "↑ Revenu"}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Montant
            </label>
            <input
              type="number"
              min="0"
              step="any"
              className="input font-mono text-lg"
              placeholder="0"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Description
            </label>
            <input
              type="text"
              className="input"
              placeholder="Courses au marché..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Category */}
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Catégorie
              </label>
              <select
                className="input"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Date
              </label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? "..." : expense ? "Mettre à jour" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
