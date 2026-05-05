// app/dashboard/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, getMonthName } from "@/lib/utils";
import { AddExpenseModal } from "@/components/expenses/AddExpenseModal";
import { ExpenseItem } from "@/components/expenses/ExpenseItem";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());

  const currency = session?.user?.currency || "XOF";

  async function loadData() {
    setLoading(true);
    const [statsRes, expRes] = await Promise.all([
      fetch(`/api/stats?month=${month}&year=${year}`),
      fetch(`/api/expenses?month=${month}&year=${year}`),
    ]);
    const [statsData, expData] = await Promise.all([statsRes.json(), expRes.json()]);
    setStats(statsData);
    setExpenses(expData.slice(0, 5));
    setLoading(false);
  }

  useEffect(() => { loadData(); }, [month, year]);

  const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: getMonthName(i + 1) }));

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Bonjour, {session?.user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            {getMonthName(month)} {year}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input !w-auto text-sm"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            + Ajouter
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Revenus"
          value={loading ? "—" : formatCurrency(stats?.totalIncome || 0, currency)}
          icon="↑"
          color="text-green-400"
          bg="bg-green-500/10"
          border="border-green-500/20"
        />
        <StatCard
          label="Dépenses"
          value={loading ? "—" : formatCurrency(stats?.totalExpenses || 0, currency)}
          icon="↓"
          color="text-red-400"
          bg="bg-red-500/10"
          border="border-red-500/20"
        />
        <StatCard
          label="Solde"
          value={loading ? "—" : formatCurrency(stats?.balance || 0, currency)}
          icon="◈"
          color={(stats?.balance || 0) >= 0 ? "text-green-400" : "text-red-400"}
          bg={(stats?.balance || 0) >= 0 ? "bg-green-500/10" : "bg-red-500/10"}
          border={(stats?.balance || 0) >= 0 ? "border-green-500/20" : "border-red-500/20"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Évolution mensuelle
          </h2>
          {!loading && stats?.daily && (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.daily}>
                <defs>
                  <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradRed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2e22" />
                <XAxis dataKey="day" stroke="#6b8f74" tick={{ fontSize: 11 }} />
                <YAxis stroke="#6b8f74" tick={{ fontSize: 11 }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip
                  contentStyle={{ background: "#111a14", border: "1px solid #1e2e22", borderRadius: 10, fontSize: 12 }}
                  labelFormatter={(v) => `Jour ${v}`}
                  formatter={(value: any) => [formatCurrency(value, currency)]}
                />
                <Area type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} fill="url(#gradGreen)" name="Revenus" />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#gradRed)" name="Dépenses" />
              </AreaChart>
            </ResponsiveContainer>
          )}
          {loading && <div className="h-48 flex items-center justify-center text-[var(--text-muted)] text-sm">Chargement...</div>}
        </div>

        {/* Top categories */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Par catégorie
          </h2>
          {!loading && stats?.byCategory?.length > 0 ? (
            <div className="space-y-3">
              {stats.byCategory
                .sort((a: any, b: any) => b.total - a.total)
                .slice(0, 5)
                .map((item: any) => {
                  const pct = Math.min(100, (item.total / (stats.totalExpenses || 1)) * 100);
                  return (
                    <div key={item.category.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white">{item.category.icon} {item.category.name}</span>
                        <span className="font-mono" style={{ color: "var(--text-muted)" }}>
                          {formatCurrency(item.total, currency)}
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#1e2e22] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: item.category.color }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-xs text-center py-8" style={{ color: "var(--text-muted)" }}>
              Aucune dépense ce mois
            </p>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card mt-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Dernières transactions
          </h2>
          <a href="/dashboard/expenses" className="text-xs text-green-400 hover:text-green-300">Voir tout →</a>
        </div>
        {expenses.length > 0 ? (
          <div className="space-y-2">
            {expenses.map((exp) => (
              <ExpenseItem key={exp.id} expense={exp} currency={currency} onDelete={loadData} onEdit={loadData} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-center py-6" style={{ color: "var(--text-muted)" }}>
            Aucune transaction ce mois-ci
          </p>
        )}
      </div>

      {showAdd && (
        <AddExpenseModal
          onClose={() => setShowAdd(false)}
          onSuccess={() => { setShowAdd(false); loadData(); }}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color, bg, border }: any) {
  return (
    <div className={`stat-card`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
            {label}
          </p>
          <p className={`text-xl font-bold font-mono ${color}`}>{value}</p>
        </div>
        <div className={`w-9 h-9 rounded-xl ${bg} border ${border} flex items-center justify-center ${color} font-bold`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
