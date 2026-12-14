# Site et back-office CoeurUni

Un seul projet Next.js pour :

- le **site public** (`/`) : présentation, pensée du jour, prochains événements, boutons des stores ou inscription pour être prévenu de la sortie, pages légales ;
- le **back-office** (`/admin`) : membres, certifications, signalements, contenus, événements, offres, paiements, messages, réglages, équipe et journal.

Toutes les données viennent de l'API CoeurUni (`BackendCoeurUni`).

## Démarrer en local

```bash
pnpm install
cp .env.example .env.local   # API_URL pointe vers l'API locale
pnpm dev                     # http://localhost:3100
```

Connexion : `/admin/connexion`, avec le compte créé par `pnpm db:seed` côté API. Le code de connexion arrive par e-mail (dans la console de l'API tant que Resend n'est pas configuré).

## Ce qui se règle sans développeur

- **Pensées du jour** : calendrier de l'année, écriture jour par jour, import de toute l'année par copier-coller ou fichier CSV avec aperçu, reprise d'une année précédente.
- **Réglages** : liens et disponibilité des stores, textes du site, maintenance, frais de service, quotas, avantages Premium et Pro, parrainage, modération automatique, listes de choix, pays et villes.
- **Offres et prix** : Premium, Pro, Boost, mise à la une.
- **Équipe** : six rôles, chacun limité à ses écrans.

## Sécurité

- Le navigateur ne reçoit jamais les jetons de l'API : ils restent dans des cookies `httpOnly`, `SameSite=Strict`. Les appels passent par `/api/bo/...`, qui renouvelle la session au besoin.
- Chaque requête de modification doit venir de la même origine avec un en-tête dédié (protection contre les requêtes forgées).
- Politique de sécurité du contenu stricte ; `/admin` n'est ni indexé ni mis en cache.
- Les droits sont vérifiés par l'API ; l'interface ne fait que masquer ce qui n'est pas permis.

## Déploiement sur Railway

1. Dans le même projet Railway que l'API, ajouter un service depuis ce dépôt. `railway.json` fournit le démarrage et le contrôle de santé (`/api/health`).
2. Onglet Variables : coller `.env.railway` (non versionné) et remplacer les valeurs `A_REMPLIR`. `INTERNAL_KEY` doit être identique à celle de l'API.
3. Relier le nom de domaine du site, puis reporter cette adresse dans `SITE_URL` et `CORS_ORIGINS` côté API.

Les pages légales (`/conditions`, `/confidentialite`, `/suppression-compte`) sont un point de départ à faire relire par un juriste. L'adresse `/suppression-compte` est celle que demandent Google Play et l'App Store.
