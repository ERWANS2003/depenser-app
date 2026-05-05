// lib/utils.ts
export function formatCurrency(amount: number, currency: string = "XOF"): string {
  if (currency === "XOF") {
    return new Intl.NumberFormat("fr-BF", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getMonthName(month: number): string {
  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  ];
  return months[month - 1];
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const CURRENCIES = [
  { code: "XOF", label: "Franc CFA (UEMOA)" },
  { code: "EUR", label: "Euro (€)" },
  { code: "USD", label: "Dollar américain ($)" },
  { code: "MAD", label: "Dirham marocain (DH)" },
  { code: "GHS", label: "Cédi ghanéen (₵)" },
  { code: "NGN", label: "Naira nigérian (₦)" },
];
