// app/api/categories/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const categories = await prisma.category.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { name, icon, color } = await req.json();

  if (!name || !icon || !color) {
    return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 });
  }

  try {
    const category = await prisma.category.create({
      data: { name, icon, color, userId: session.user.id },
    });
    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Cette catégorie existe déjà" }, { status: 409 });
  }
}
