// app/api/budgets/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const month = Number(searchParams.get("month")) || new Date().getMonth() + 1;
  const year = Number(searchParams.get("year")) || new Date().getFullYear();

  try {
    // On récupère tous les budgets du mois
    const budgets = await prisma.budget.findMany({
      where: { userId: session.user.id, month, year },
      include: { category: true }
    });

    // On récupère les dépenses de ces catégories pour le mois donné
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await prisma.expense.groupBy({
      by: ['categoryId'],
      where: {
        userId: session.user.id,
        date: { gte: startDate, lte: endDate },
        type: "expense"
      },
      _sum: { amount: true }
    });

    const expenseMap = expenses.reduce((acc, exp) => {
      acc[exp.categoryId] = exp._sum.amount || 0;
      return acc;
    }, {} as Record<string, number>);

    // On combine les deux
    const data = budgets.map(b => ({
      ...b,
      spent: expenseMap[b.categoryId] || 0
    }));

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la récupération des budgets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const { amount, categoryId, month, year } = await req.json();

    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId: session.user.id,
          categoryId,
          month: Number(month),
          year: Number(year)
        }
      },
      update: { amount: Number(amount) },
      create: {
        amount: Number(amount),
        categoryId,
        month: Number(month),
        year: Number(year),
        userId: session.user.id
      }
    });

    return NextResponse.json(budget);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur lors de l'enregistrement du budget" }, { status: 500 });
  }
}
