// components/layout/Sidebar.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: "◈" },
  { href: "/dashboard/expenses", label: "Dépenses", icon: "⊟" },
  { href: "/dashboard/categories", label: "Catégories", icon: "⊞" },
  { href: "/dashboard/budgets", label: "Budgets", icon: "🎯" },
  { href: "/dashboard/stats", label: "Statistiques", icon: "⊡" },
  { href: "/dashboard/settings", label: "Paramètres", icon: "⊕" },
];

export function Sidebar({ user }: { user: any }) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col border-r border-[var(--border)] bg-[#0c1410] z-40">
        {/* Logo */}
        <div className="p-6 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-lg">
              💰
            </div>
            <div>
              <div className="font-bold text-white text-sm">Mes Dépenses</div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>Gestion budget</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/5 border border-green-500/10">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-bold text-sm">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate">{user.name}</div>
              <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{user.email}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-green-500/15 text-green-400 border border-green-500/20"
                    : "text-[var(--text-muted)] hover:text-white hover:bg-[#162019]"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-green-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-[var(--border)]">
          <button
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className="btn-ghost w-full justify-center text-xs"
          >
            ⏻ Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-[#0c1410]">
        <div className="flex">
          {NAV.slice(0, 4).map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-xs font-medium transition-colors ${
                  active ? "text-green-400" : "text-[var(--text-muted)]"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-[10px]">{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
