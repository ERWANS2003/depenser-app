// app/api/expenses/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");
  const type = searchParams.get("type");

  const where: any = { userId: session.user.id };

  if (month && year) {
    const startDate = new Date(Number(year), Number(month) - 1, 1);
    const endDate = new Date(Number(year), Number(month), 0, 23, 59, 59);
    where.date = { gte: startDate, lte: endDate };
  }

  if (type) where.type = type;

  const expenses = await prisma.expense.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(expenses);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { amount, description, date, type, categoryId } = await req.json();

  if (!amount || !description || !categoryId) {
    return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
  }

  // Verify category belongs to user
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId: session.user.id },
  });

  if (!category) {
    return NextResponse.json({ error: "Catégorie invalide" }, { status: 400 });
  }

  const expense = await prisma.expense.create({
    data: {
      amount: Number(amount),
      description,
      date: date ? new Date(date) : new Date(),
      type: type || "expense",
      userId: session.user.id,
      categoryId,
    },
    include: { category: true },
  });

  return NextResponse.json(expense, { status: 201 });
}
