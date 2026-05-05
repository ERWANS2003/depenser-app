// app/dashboard/stats/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, getMonthName } from "@/lib/utils";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";

export default function StatsPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());

  const currency = session?.user?.currency || "XOF";

  async function loadStats() {
    setLoading(true);
    const res = await fetch(`/api/stats?month=${month}&year=${year}`);
    const data = await res.json();
    setStats(data);
    setLoading(false);
  }

  useEffect(() => { loadStats(); }, [month, year]);

  const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: getMonthName(i + 1) }));

  const pieData = stats?.byCategory?.map((item: any) => ({
    name: `${item.category.icon} ${item.category.name}`,
    value: item.total,
    color: item.category.color,
  })) || [];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Statistiques</h1>
        <select
          className="input !w-auto text-sm"
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
        >
          {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="py-20 text-center" style={{ color: "var(--text-muted)" }}>Chargement...</div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: "Revenus", value: stats.totalIncome, color: "text-green-400" },
              { label: "Dépenses", value: stats.totalExpenses, color: "text-red-400" },
              { label: "Solde", value: stats.balance, color: stats.balance >= 0 ? "text-green-400" : "text-red-400" },
            ].map((item) => (
              <div key={item.label} className="card p-4 text-center">
                <div className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>{item.label}</div>
                <div className={`text-lg font-bold font-mono ${item.color}`}>
                  {formatCurrency(item.value, currency)}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Bar chart */}
            <div className="card p-6">
              <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Revenus vs Dépenses / jour
              </h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.daily?.filter((d: any) => d.income > 0 || d.expense > 0)} barSize={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2e22" />
                  <XAxis dataKey="day" stroke="#6b8f74" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#6b8f74" tick={{ fontSize: 10 }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                  <Tooltip
                    contentStyle={{ background: "#111a14", border: "1px solid #1e2e22", borderRadius: 8, fontSize: 11 }}
                    formatter={(v: any) => [formatCurrency(v, currency)]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#6b8f74" }} />
                  <Bar dataKey="income" fill="#22c55e" name="Revenus" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="expense" fill="#ef4444" name="Dépenses" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie chart */}
            <div className="card p-6">
              <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Répartition par catégorie
              </h2>
              {pieData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry: any, index: number) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "#111a14", border: "1px solid #1e2e22", borderRadius: 8, fontSize: 11 }}
                        formatter={(v: any) => [formatCurrency(v, currency)]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">
                    {pieData.slice(0, 5).map((item: any) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                          <span style={{ color: "var(--text-muted)" }}>{item.name}</span>
                        </div>
                        <span className="font-mono text-white">{formatCurrency(item.value, currency)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                  Aucune dépense ce mois
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
