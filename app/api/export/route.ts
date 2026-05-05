// app/api/export/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const expenses = await prisma.expense.findMany({
      where: { userId: session.user.id },
      include: { category: true },
      orderBy: { date: 'desc' }
    });

    // En-tête CSV
    let csv = "Date,Type,Catégorie,Description,Montant\n";

    expenses.forEach(e => {
      const date = e.date.toISOString().split("T")[0];
      const type = e.type === "expense" ? "Dépense" : "Revenu";
      const category = `"${e.category.name}"`;
      const desc = `"${e.description.replace(/"/g, '""')}"`; // Échapper les guillemets
      const amount = e.amount;
      
      csv += `${date},${type},${category},${desc},${amount}\n`;
    });

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="mes-depenses-${new Date().toISOString().split("T")[0]}.csv"`
      }
    });

  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de l'exportation" }, { status: 500 });
  }
}
