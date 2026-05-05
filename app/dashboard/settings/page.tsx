// app/dashboard/settings/page.tsx
"use client";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { CURRENCIES } from "@/lib/utils";
import { signOut } from "next-auth/react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [msg, setMsg] = useState("");

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-6">Paramètres</h1>

      {/* Profile info */}
      <div className="card p-6 mb-4">
        <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Mon compte
        </h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-green-500/20 border border-green-500/30 flex items-center justify-center text-2xl font-bold text-green-400">
            {session?.user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-white">{session?.user?.name}</div>
            <div className="text-sm" style={{ color: "var(--text-muted)" }}>{session?.user?.email}</div>
            <div className="text-xs mt-1 px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 inline-block">
              {session?.user?.currency || "XOF"}
            </div>
          </div>
        </div>
      </div>

      {/* App info */}
      <div className="card p-6 mb-4">
        <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          À propos
        </h2>
        <div className="space-y-3 text-sm">
          {[
            ["Application", "Mes Dépenses"],
            ["Version", "1.0.0"],
            ["Données", "Stockées en sécurité dans la base de données"],
            ["Confidentialité", "Vos données sont privées et isolées"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span style={{ color: "var(--text-muted)" }}>{k}</span>
              <span className="text-white text-right text-xs max-w-xs">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="card p-6 border-red-500/20">
        <h2 className="text-sm font-semibold mb-4 uppercase tracking-wider text-red-400">
          Zone de danger
        </h2>
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="w-full py-2.5 rounded-xl border border-red-500/30 text-red-400 text-sm font-semibold hover:bg-red-500/10 transition-all"
        >
          ⏻ Déconnexion
        </button>
      </div>
    </div>
  );
}
