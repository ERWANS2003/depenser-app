# 💰 Mes Dépenses — Application de gestion de budget

Application web multi-utilisateurs pour gérer les dépenses personnelles, hébergeable sur Vercel gratuitement.

## ✨ Fonctionnalités

- **Comptes séparés** : chaque utilisateur a ses propres données totalement isolées
- **Transactions** : ajout de dépenses et revenus avec catégories
- **Tableau de bord** : vue d'ensemble avec graphiques
- **Statistiques** : répartition par catégorie, évolution journalière
- **Catégories personnalisées** : icônes et couleurs au choix
- **Multi-devises** : XOF, EUR, USD, MAD, GHS, NGN
- **Responsive** : fonctionne sur mobile et desktop

## 🛠 Stack technique

- **Next.js 14** (App Router)
- **Prisma** + **PostgreSQL** (Neon.tech gratuit)
- **NextAuth.js** (authentification email/password)
- **Recharts** (graphiques)
- **Tailwind CSS** (styling)
- **Vercel** (hébergement)

---

## 🚀 Déploiement en 5 étapes

### Étape 1 — Base de données PostgreSQL gratuite (Neon.tech)

1. Aller sur [neon.tech](https://neon.tech) → créer un compte
2. Créer un nouveau projet
3. Copier la **Connection string** (format: `postgresql://...`)

### Étape 2 — Pousser sur GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/VOTRE_USERNAME/depenses-app.git
git push -u origin main
```

### Étape 3 — Déployer sur Vercel

1. Aller sur [vercel.com](https://vercel.com) → **New Project**
2. Importer votre repo GitHub
3. Dans **Environment Variables**, ajouter :

| Variable | Valeur |
|----------|--------|
| `DATABASE_URL` | `postgresql://...` (depuis Neon.tech) |
| `NEXTAUTH_SECRET` | Générer avec `openssl rand -base64 32` |

4. Cliquer **Deploy**

### Étape 4 — Initialiser la base de données

Après le premier déploiement, dans votre terminal local :

```bash
# Installer les dépendances
npm install

# Configurer l'env local
cp .env.example .env.local
# Remplir DATABASE_URL et NEXTAUTH_SECRET dans .env.local

# Pousser le schéma Prisma sur la base de données
npx prisma db push
```

### Étape 5 — C'est en ligne ! 🎉

Partagez l'URL Vercel avec vos amis. Chacun crée son compte et a ses propres données.

---

## 💻 Développement local

```bash
# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env.local
# Modifier .env.local avec vos valeurs

# Pousser le schéma Prisma
npx prisma db push

# Démarrer le serveur de développement
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

## 📁 Structure du projet

```
depenses-app/
├── app/
│   ├── api/
│   │   ├── auth/          # NextAuth + inscription
│   │   ├── expenses/      # CRUD dépenses
│   │   ├── categories/    # CRUD catégories
│   │   └── stats/         # Statistiques
│   ├── auth/
│   │   ├── login/         # Page connexion
│   │   └── register/      # Page inscription
│   └── dashboard/
│       ├── page.tsx       # Tableau de bord
│       ├── expenses/      # Liste transactions
│       ├── categories/    # Gestion catégories
│       ├── stats/         # Statistiques
│       └── settings/      # Paramètres
├── components/
│   ├── expenses/          # Composants transactions
│   └── layout/            # Sidebar, Providers
├── lib/
│   ├── auth.ts            # Config NextAuth
│   ├── prisma.ts          # Client Prisma
│   └── utils.ts           # Utilitaires
└── prisma/
    └── schema.prisma      # Schéma base de données
```

## 🔒 Sécurité

- Mots de passe hashés avec bcrypt (12 rounds)
- Sessions JWT sécurisées
- Isolation des données par utilisateur
- Validation serveur sur toutes les requêtes API

## 🌍 Partage avec des amis

L'application supporte plusieurs utilisateurs. Chaque personne :
1. Va sur votre URL Vercel
2. Clique **S'inscrire**
3. Crée son compte avec son email
4. Ses données sont complètement séparées des autres

---

Fait avec ❤️ au Burkina Faso
