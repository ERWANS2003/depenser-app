// app/api/ai/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ai } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const { prompt, isParseMode } = await req.json();

    // Si on demande juste de parser une dépense
    if (isParseMode) {
      // On récupère les catégories de l'utilisateur pour que l'IA sache dans quoi classer
      const categories = await prisma.category.findMany({
        where: { userId: session.user.id },
        select: { id: true, name: true }
      });

      const categoriesText = categories.map(c => `ID: ${c.id}, Nom: ${c.name}`).join("\n");

      const systemPrompt = `Tu es un assistant de gestion financière. L'utilisateur va te donner une phrase décrivant une dépense.
Ton but est d'extraire:
1. amount (le montant en nombre)
2. description (une courte description)
3. categoryId (l'ID de la catégorie qui correspond le mieux parmi la liste fournie)

Catégories disponibles:
${categoriesText}

Si aucune ne correspond exactement, choisis la plus proche ou laisse null.
Retourne UNIQUEMENT un objet JSON valide, sans markdown, avec les clés "amount", "description", et "categoryId".`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.2,
        }
      });

      let text = response.text || "{}";
      // Nettoyage si jamais Gemini renvoie des backticks markdown
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      
      return NextResponse.json(JSON.parse(text));
    }

    // Mode Chatbot (Conseiller financier)
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await prisma.expense.findMany({
      where: { userId: session.user.id, date: { gte: startDate, lte: endDate } },
      include: { category: true },
    });

    const totalExpenses = expenses.filter(e => e.type === "expense").reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = expenses.filter(e => e.type === "income").reduce((sum, e) => sum + e.amount, 0);

    const categories = await prisma.category.findMany({
      where: { userId: session.user.id },
      select: { id: true, name: true }
    });
    const categoriesText = categories.map(c => `ID: ${c.id}, Nom: ${c.name}`).join("\\n");

    const systemPrompt = `Tu es "Mes Dépenses IA", un conseiller financier amical et expert.
Ton utilisateur s'appelle ${session.user.name}. Sa devise est ${session.user.currency || "XOF"}.
Voici un résumé de son mois actuel (Mois ${month}, Année ${year}):
- Revenus: ${totalIncome}
- Dépenses: ${totalExpenses}
- Solde: ${totalIncome - totalExpenses}

Tu peux discuter normalement et donner des conseils.
Cependant, SI l'utilisateur te demande explicitement d'AJOUTER une dépense ou un revenu (ex: "ajoute un café à 2€"), tu DOIS répondre UNIQUEMENT avec un objet JSON valide contenant l'action. N'utilise pas de markdown (pas de \`\`\`json).
Format JSON strict:
{
  "action": "add",
  "type": "expense" ou "income",
  "amount": (nombre),
  "description": "...",
  "categoryId": "(ID de la catégorie la plus proche parmi: ${categoriesText})",
  "reply": "(Ta réponse amicale, ex: J'ai ajouté le café à vos dépenses !)"
}

Si l'utilisateur ne demande pas d'ajouter une transaction, réponds simplement avec du texte normal (tu peux utiliser le markdown pour formater le texte).`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    let responseText = response.text || "";
    
    // Essayer de voir si c'est un JSON d'action
    try {
      const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      
      if (parsed.action === "add" && parsed.amount && parsed.description && parsed.categoryId) {
        // Ajouter la dépense dans la base de données
        await prisma.expense.create({
          data: {
            amount: Number(parsed.amount),
            description: parsed.description,
            type: parsed.type || "expense",
            categoryId: parsed.categoryId,
            userId: session.user.id
          }
        });
        return NextResponse.json({ reply: parsed.reply, refresh: true });
      }
    } catch (e) {
      // Ce n'est pas un JSON valide, donc c'est une réponse texte normale
    }

    return NextResponse.json({ reply: responseText });

  } catch (error) {
    console.error("Gemini Error:", error);
    return NextResponse.json({ error: "Erreur lors de la communication avec l'IA" }, { status: 500 });
  }
}
