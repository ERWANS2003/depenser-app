// app/api/stats/route.ts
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

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const expenses = await prisma.expense.findMany({
    where: {
      userId: session.user.id,
      date: { gte: startDate, lte: endDate },
    },
    include: { category: true },
  });

  const totalExpenses = expenses
    .filter((e) => e.type === "expense")
    .reduce((sum, e) => sum + e.amount, 0);

  const totalIncome = expenses
    .filter((e) => e.type === "income")
    .reduce((sum, e) => sum + e.amount, 0);

  // By category
  const byCategory = expenses
    .filter((e) => e.type === "expense")
    .reduce((acc: any, e) => {
      const key = e.categoryId;
      if (!acc[key]) {
        acc[key] = {
          category: e.category,
          total: 0,
          count: 0,
        };
      }
      acc[key].total += e.amount;
      acc[key].count++;
      return acc;
    }, {});

  // Daily breakdown for chart (last 30 days)
  const dailyMap: Record<string, { income: number; expense: number }> = {};
  for (let d = 1; d <= new Date(year, month, 0).getDate(); d++) {
    const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    dailyMap[key] = { income: 0, expense: 0 };
  }
  expenses.forEach((e) => {
    const key = e.date.toISOString().split("T")[0];
    if (dailyMap[key]) {
      dailyMap[key][e.type as "income" | "expense"] += e.amount;
    }
  });

  const daily = Object.entries(dailyMap).map(([date, values]) => ({
    date,
    day: Number(date.split("-")[2]),
    ...values,
  }));

  return NextResponse.json({
    totalExpenses,
    totalIncome,
    balance: totalIncome - totalExpenses,
    byCategory: Object.values(byCategory),
    daily,
    transactionCount: expenses.length,
  });
}
