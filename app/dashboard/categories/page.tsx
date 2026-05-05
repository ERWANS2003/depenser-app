// app/dashboard/categories/page.tsx
"use client";
import { useEffect, useState } from "react";

const COLORS = ["#22c55e", "#ef4444", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#06b6d4", "#84cc16", "#14b8a6"];
const ICONS = ["🛒", "🚗", "🏠", "💊", "🎮", "👗", "📚", "📱", "💡", "🍽️", "💰", "💵", "✈️", "🏋️", "🎵", "💅", "⚽", "🐾", "🎁", "📦"];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", icon: "📦", color: "#22c55e" });
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  async function loadCategories() {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => { loadCategories(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setError("");

    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm({ name: "", icon: "📦", color: "#22c55e" });
      loadCategories();
    } else {
      const data = await res.json();
      setError(data.error);
    }
    setAdding(false);
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-6">Catégories</h1>

      {/* Add form */}
      <div className="card p-6 mb-6">
        <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Nouvelle catégorie
        </h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Nom
            </label>
            <input
              type="text"
              className="input"
              placeholder="Ex: Sport"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Icône
              </label>
              <div className="flex flex-wrap gap-1.5 p-2 bg-[#0d1510] border border-[var(--border)] rounded-xl">
                {ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setForm({ ...form, icon })}
                    className={`w-8 h-8 rounded-lg text-base transition-all ${
                      form.icon === icon
                        ? "bg-green-500/20 border border-green-500/40"
                        : "hover:bg-[#162019]"
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Couleur
              </label>
              <div className="flex flex-wrap gap-2 p-2 bg-[#0d1510] border border-[var(--border)] rounded-xl">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, color })}
                    className={`w-8 h-8 rounded-full transition-all ${
                      form.color === color ? "ring-2 ring-white ring-offset-1 ring-offset-[#0d1510] scale-110" : ""
                    }`}
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 p-3 bg-[#0d1510] rounded-xl border border-[var(--border)]">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
              style={{ background: `${form.color}20`, border: `1px solid ${form.color}40` }}
            >
              {form.icon}
            </div>
            <span className="text-white font-medium">{form.name || "Nom de la catégorie"}</span>
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-2">{error}</p>
          )}

          <button type="submit" className="btn-primary" disabled={adding}>
            {adding ? "Ajout..." : "+ Ajouter la catégorie"}
          </button>
        </form>
      </div>

      {/* Category list */}
      <div className="card p-4">
        <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider px-2" style={{ color: "var(--text-muted)" }}>
          Mes catégories ({categories.length})
        </h2>
        {loading ? (
          <div className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>Chargement...</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 p-3 rounded-xl border border-[var(--border)] hover:border-[#2a3e2e] transition-colors"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                  style={{ background: `${cat.color}20` }}
                >
                  {cat.icon}
                </div>
                <span className="text-sm text-white truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
