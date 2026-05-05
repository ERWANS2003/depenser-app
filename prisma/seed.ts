// prisma/seed.ts
// Run after registration to create default categories per user
// This is called from the register API

export const DEFAULT_CATEGORIES = [
  { name: "Alimentation", icon: "🛒", color: "#F59E0B" },
  { name: "Transport", icon: "🚗", color: "#3B82F6" },
  { name: "Logement", icon: "🏠", color: "#8B5CF6" },
  { name: "Santé", icon: "💊", color: "#EF4444" },
  { name: "Loisirs", icon: "🎮", color: "#10B981" },
  { name: "Vêtements", icon: "👗", color: "#F97316" },
  { name: "Éducation", icon: "📚", color: "#6366F1" },
  { name: "Téléphone", icon: "📱", color: "#06B6D4" },
  { name: "Eau & Électricité", icon: "💡", color: "#84CC16" },
  { name: "Restaurant", icon: "🍽️", color: "#EC4899" },
  { name: "Épargne", icon: "💰", color: "#14B8A6" },
  { name: "Salaire", icon: "💵", color: "#22C55E" },
  { name: "Autre", icon: "📦", color: "#94A3B8" },
];
