// app/api/expenses/[id]/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const body = await req.json();

  const expense = await prisma.expense.findFirst({
    where: { id: params.id, userId: session.user.id },
  });

  if (!expense) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const updated = await prisma.expense.update({
    where: { id: params.id },
    data: {
      amount: body.amount ? Number(body.amount) : undefined,
      description: body.description,
      date: body.date ? new Date(body.date) : undefined,
      type: body.type,
      categoryId: body.categoryId,
    },
    include: { category: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const expense = await prisma.expense.findFirst({
    where: { id: params.id, userId: session.user.id },
  });

  if (!expense) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  await prisma.expense.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
