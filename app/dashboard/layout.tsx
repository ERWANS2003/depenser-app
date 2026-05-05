// app/dashboard/layout.tsx
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { FloatingAssistant } from "@/components/ai/FloatingAssistant";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  return (
    <div className="flex min-h-screen">
      <Sidebar user={session.user} />
      <main className="flex-1 ml-0 md:ml-64 p-4 md:p-8 pb-24 md:pb-8">
        {children}
      </main>
      <FloatingAssistant />
    </div>
  );
}
