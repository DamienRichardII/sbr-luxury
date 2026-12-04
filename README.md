# SBR Luxury — Frontend e-commerce

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · Motion · Radix Dialog · Zustand · React Hook Form + Zod.

## Lancer
```bash
npm install
npm run dev        # http://localhost:3000
npm run lint && npm run typecheck && npm run build && npm start
```
Déploiement Vercel : importer le dépôt, aucune variable obligatoire (voir `.env.example`).

## ⚠️ Assets à fournir (aucun n'était dans le dossier, hormis la maquette)
| Fichier à déposer | Usage |
|---|---|
| `public/logos/sbr-luxury.png` + `sbr-luxury-plate.png` | Logo officiel (intégré, extrait d'une image 464 px : idéalement le remplacer par l'export vectoriel d'origine, mêmes noms) |
| `public/images/hero/hero.jpg` | Fond du hero (sacs, chaussures, accessoires ; tons noir/beige) |
| `public/images/editorial/banner.jpg` | Bannière « Des pièces iconiques… » |
| `public/images/categories/{sacs,chaussures,vetements,accessoires,best-sellers}.jpg` | Cartes catégories |
| `public/images/products/<slug>-1.jpg`, `-2.jpg` | Photos produits (slugs dans `src/data/products.ts`) |

Tant qu'un fichier est absent, un visuel neutre de remplacement s'affiche (aucune image inventée).
Utiliser uniquement des photos dont vous détenez les droits ; ne pas reprendre la maquette.

## Logo & icônes
Logo transparent (header/footer), version « carte » crème (hero), favicon, `icon.png`, `apple-icon.png`, `manifest.webmanifest`, images de partage 1200×630 (`src/app/opengraph-image.png`, `public/og/share.png`). Définir `NEXT_PUBLIC_SITE_URL` en production pour que les liens de partage soient absolus.

## Où modifier
`src/data/site.ts` (paramètres, réseaux sociaux, logo) · `src/data/products.ts` (catalogue de **démonstration**) · `src/data/categories.ts` · `src/data/navigation.ts` · tokens couleurs/typos : `src/styles/globals.css`.

## Fonctionnalités réalisées
Header 2 niveaux (sticky, menus déroulants, recherche, mini-panier), header mobile dédié (drawer + sous-menus) · hero logo + 2 CTA centrés · réassurance · catégories (carrousel snap mobile) · best sellers · bannière · services · footer (accordéons mobile) · 8 pages catalogue (filtres, tri, stock, états vides/chargement) · fiche produit (galerie, zoom, variantes, quantité, similaires) · panier · favoris · compte · contact · FAQ/livraison/retours/CGV/confidentialité · SEO (metadata, canonical, OG, sitemap, robots, JSON-LD Organisation ; JSON-LD Product activé quand `demo: false`) · `prefers-reduced-motion` respecté.
Panier et favoris persistés en localStorage (aucune donnée bancaire).

## Commande par WhatsApp (canal actuel)
Le numéro est dans `src/data/site.ts` (`siteConfig.whatsapp`). Le panier, la fiche produit et le contact ouvrent WhatsApp avec un message prérempli (produits, variantes, quantités, total, liens). Règlement convenu avec l'équipe sur WhatsApp. Newsletter et connexion sont masquées tant que `siteConfig.backendConnected` est à `false`.

## Reste à brancher (volontairement NON simulé)
- **Stripe Checkout** : non utilisé pour l'instant (commande par WhatsApp).
- **Supabase** : auth (`/compte`), catalogue/stock, commandes, newsletter et formulaire de contact (actuellement validés côté client seulement, rien n'est envoyé).
- Back-office, stocks, fidélité, suivi de commande.
- **Textes légaux** (CGV, retours, livraison, mentions légales, histoire) : encarts « À compléter » — à rédiger et faire valider.
- Prix, stocks, promotions : données de démo ; aucune promotion factice (la page Promotions est vide tant qu'aucun `compareAtPrice` réel n'existe).
- URLs réseaux sociaux (`@sbrluxury`) à confirmer.

## Note produits
Les noms de produits de la maquette citent des marques tierces (maisons de luxe, Nike…). Ils n'ont **pas** été repris : le catalogue utilise des intitulés génériques. Ne pas présenter d'articles comme authentiques ou de marque sans justificatif.


## Administration (Supabase) — `/admin`

La cheffe de projet gère le site depuis **`/admin`** (e-mail + mot de passe), sans toucher au code. Contact pro : sbrluxury@outlook.fr.

### Sections
- **Tableau de bord** : chiffres clés (produits, ruptures, commandes à confirmer) et raccourcis.
- **Produits** : ajout, modification, duplication, suppression, photos (réordonnables), prix, ancien prix, stock, tailles, couleurs, visibilité.
- **Promotions et collections** : remise en lot (%) avec date de fin (le prix normal revient tout seul), best sellers, nouveautés.
- **Accueil et visuels** : photo principale, bannière éditoriale (photo, titre, bouton), photos des 5 catégories.
- **Pages de texte** : FAQ, notre histoire, CGV, retours, livraison, confidentialité (aperçu avant publication). Sans texte enregistré, la page affiche son texte par défaut.
- **Réglages du site** : numéro WhatsApp, e-mail, texte de livraison, 3 messages de la barre du haut, réseaux sociaux.
- **Commandes** : chaque clic sur « Commander sur WhatsApp » enregistre la commande (référence SBR-XXXXX incluse dans le message) ; statuts À confirmer / Payée / Expédiée / Annulée, nom, téléphone, note.

### Mise en route (une seule fois)
1. Créer un projet sur supabase.com.
2. *SQL Editor* : exécuter `supabase/migration.sql`, **puis** `supabase/migration-2.sql` (droits d'accès, réglages, pages, commandes, promotions). Les deux peuvent être relancés sans risque.
3. *Authentication > Users > Add user* : créer le compte de la cheffe de projet (e-mail + mot de passe, « Auto Confirm User » coché). Désactiver « Allow new users to sign up ».
4. L'autoriser comme administrateur (SQL Editor) :
   `insert into public.admin_users (user_id) select id from auth.users where email = 'email-de-la-cheffe@exemple.com';`
5. Sur Vercel (*Settings > Environment Variables*), puis redéployer :
   - `NEXT_PUBLIC_SUPABASE_URL` (Project Settings > API > Project URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé « anon / publishable », publique par conception et protégée par RLS)
   - `NEXT_PUBLIC_SITE_URL` (adresse publique du site)
   - ne jamais utiliser la clé `service_role` dans le site.

### Fonctionnement
- Sans variables Supabase : le site affiche les produits de démonstration et les réglages par défaut.
- Avec Supabase : seuls les produits réels et publiés s'affichent. Chaque enregistrement dans l'admin rafraîchit immédiatement la boutique (sinon cache de 60 s).
- Les menus (sous-catégories) sont générés depuis le catalogue réel.
- Les photos sont redimensionnées avant envoi (Supabase Storage, bucket `product-images`).
- Les commandes sont enregistrées sans nom ni coordonnées (ceux-ci sont ajoutés à la main dans l'admin après l'échange WhatsApp).
