# Transakauto Metz — site d'acquisition de leads

Site vitrine + acquisition de leads pour l'agence d'intermédiation automobile Transakauto Metz.
Trois pages utiles : accueil, demande d'estimation, demande de reprise. Chaque demande part par email.

Stack : Next.js 15 (App Router) · React 19 · Tailwind 4 · nodemailer · zod.

## Démarrer

```bash
npm install
cp .env.local.example .env.local   # puis remplir les valeurs
npm run dev                        # http://localhost:3000
```

## Configurer la réception des demandes

Tout se passe dans `.env.local` :

| Variable | Rôle |
| --- | --- |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | serveur d'envoi (Gmail : `smtp.gmail.com`, port `465`, mot de passe **d'application**) |
| `LEADS_NOTIFY_TO` | adresse(s) qui reçoivent les demandes, séparées par des virgules |
| `LEADS_NOTIFY_FROM` | expéditeur affiché (doit être autorisé par le SMTP) |
| `LEADS_SEND_CONFIRMATION` | `false` pour couper l'accusé de réception envoyé au client |
| `NEXT_PUBLIC_SITE_URL` | URL publique (sitemap, liens des emails) |

Sans SMTP configuré, le site fonctionne quand même : les demandes sont validées, archivées dans
`.leads.jsonl` et un message est écrit dans les logs. Rien n'est perdu.

Chaque demande envoie deux emails : le récapitulatif complet à l'agence (avec `Reply-To` sur le
client, donc « Répondre » écrit directement au vendeur) et un accusé de réception au client.

## Mesure des visites (page « Visiteurs » du tableau)

Chaque page affichée sur le site est signalée à `/api/visite` par `src/components/visit-tracker.tsx` (monté dans
`src/app/layout.tsx`), puis enregistrée dans `site_visits` (migration `004_visites_site.sql`). Aucun cookie, rien
d'écrit dans le navigateur ; l'adresse IP et le navigateur ne sont pas conservés, seulement une empreinte qui
change chaque jour et relie les pages d'un même visiteur dans la journée. Les robots et le tableau des leads ne
sont pas comptés ; le signal « Ne pas me pister » est respecté.

La page « Visiteurs » du tableau des leads (administrateurs, `src/components/board/visitors-view.tsx`, chiffres
par `/api/board/visiteurs`) montre les visiteurs et les pages vues par jour, les pages les plus vues, la
provenance, la page d'arrivée, l'appareil, la ville et le parcours des derniers visiteurs.

## Prise de rendez-vous en ligne (test du 27 décembre 2026)

Sur la page d'accueil, le bloc « Rendez-vous à l'agence » (`src/components/rdv-booking.tsx`) propose un jour et
une heure, puis le bouton « Prendre RDV » ouvre les coordonnées. Règles des créneaux dans `src/lib/rdv.ts`
(`RDV` : 30 minutes, 10h à 18h30, lundi au samedi, hors jours fériés, 14 jours, 2 heures de délai).
Chaque rendez-vous est enregistré dans `site_appointments` (migration `003_rdv_site.sql`, un seul par créneau), créé sur le
tableau des leads en « Oui RDV », envoyé à l'agence par e-mail et confirmé au visiteur.

Agenda Google de l'agence (`src/lib/google-calendar.ts`) : avec les deux réglages ci-dessous, les plages
occupées de l'agenda ne sont plus proposées et le rendez-vous y est inscrit. Sans eux, le mail de l'agence porte
un bouton « Ajouter à Google Agenda ».

| Variable | Rôle |
| --- | --- |
| `GOOGLE_CALENDAR_ID` | adresse de l'agenda Google de l'agence |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | clé JSON (ou base64) du compte de service avec lequel l'agenda est partagé en modification |

Retour en arrière : le repère git `avant-test-rdv-2026-12-27` est le site d'avant le test.

## Identité visuelle

Charte du réseau Transakauto : noir `#000000`, magenta `#EC008C`, fond clair `#F5F9FF`, gris
`#8E949D`, police Poppins — tokens dans [`src/app/globals.css`](src/app/globals.css).
Le logo officiel (`public/transakauto-logo.png`) a un lettrage blanc sur fond transparent : il
impose un fond sombre, d'où le header noir.

## Coordonnées de l'agence

Toutes les informations affichées (téléphone, email, adresse, SIRET, RCS…) sont centralisées dans
[`src/lib/site.ts`](src/lib/site.ts). Les valeurs marquées « à confirmer » sont des placeholders :
elles apparaissent sur le site, dans les emails et dans les mentions légales.

## Questions des formulaires

Le schéma unique des deux formulaires est dans [`src/lib/lead.ts`](src/lib/lead.ts) (zod). Les deux
parcours posent exactement les mêmes questions, seul `intent` change (`estimation` / `reprise`) :

1. **Véhicule** — marque, modèle, version, année, kilométrage, énergie, boîte, immatriculation
2. **État et projet** — état général, contrôle technique, carnet d'entretien, première main,
   accidenté, situation (payé / crédit / LOA), prix espéré, échéance de vente
3. **Coordonnées** — prénom, nom, email, téléphone, code postal, ville, message, consentement RGPD

Pour ajouter un champ : l'ajouter au schéma zod, à `leadRows()` (récap email) et au formulaire
[`src/components/lead-form.tsx`](src/components/lead-form.tsx).

## Déploiement Vercel

```bash
npx vercel        # première fois : lie le projet
npx vercel --prod
```

Reporter les variables d'environnement dans Vercel → Settings → Environment Variables.
Sur Vercel le système de fichiers est en lecture seule : l'archive `.leads.jsonl` n'y est pas
écrite, l'email est le seul canal — d'où l'importance de tester le SMTP après le premier déploiement.

## Prêt pour les ads

- Les paramètres `utm_*`, `gclid` et `fbclid` présents dans l'URL sont capturés et affichés dans
  l'email (ligne « Campagne ») : on sait d'où vient chaque lead.
- `/merci` est la page de conversion, en `noindex`. C'est l'URL à déclarer comme conversion dans
  Google Ads / Meta. Le tag de conversion se pose dans
  [`src/app/merci/page.tsx`](src/app/merci/page.tsx).
- `/estimation` et `/reprise` sont des landing pages autonomes : elles peuvent servir de
  destination directe aux annonces.
- Mentions légales et politique de confidentialité sont en place — Google Ads les exige.

## Anti-spam

Champ leurre caché (`website`) dans le formulaire : s'il est rempli, la route répond `ok` sans
envoyer d'email, pour ne pas indiquer au robot ce qui l'a démasqué.

## Tableau des leads

Outil interne servi sur `leads.transakautometz.com` : un middleware réécrit ce sous-domaine vers
`/board`, le site public et le tableau vivent donc dans le même déploiement. Les pages `/board*`
n'ont ni en-tête, ni pied de page, ni balise publicitaire.

- **Connexion** : Supabase Auth, email + mot de passe. Un compte doit exister dans
  Authentication → Users **et** être déclaré dans la table `members`, sinon les règles RLS ne
  laissent rien voir.
- **Kanban** : quatre colonnes — À traiter, Ne répond pas, Non RDV, Oui RDV. Le statut et le
  commercial en charge se changent depuis la fiche, en mise à jour optimiste.
- **Temps réel** : une demande envoyée depuis le site apparaît sans rafraîchir
  (`postgres_changes` sur la table `leads`).
- **Fiche détaillée** : elle réutilise `leadRows()`, le récapitulatif des emails — une demande
  s'affiche à l'identique dans la boîte mail et dans le tableau.

### Mise en route

1. Créer un projet Supabase, puis exécuter [`supabase/schema.sql`](supabase/schema.sql) dans le
   SQL Editor (table `leads`, table `members`, RLS, diffusion temps réel).
2. Renseigner `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` et
   `SUPABASE_SERVICE_ROLE_KEY` en local et dans Vercel.
3. Créer les comptes dans Authentication → Users, puis les insérer dans `members` (l'`id` est
   celui du compte).
4. Ajouter le domaine `leads.transakautometz.com` au projet Vercel, et chez OVH un `CNAME`
   `leads` vers `cname.vercel-dns.com.`

La route `/api/lead` écrit en base avec la clé de service, en parallèle de l'envoi des emails :
si Supabase est indisponible, la demande part quand même par email.

## En production

| | |
| --- | --- |
| Site | https://transakautometz.com (www redirige vers le domaine nu) |
| Tableau des leads | https://leads.transakautometz.com (CNAME `leads` vers `cname.vercel-dns.com.`) |
| Base | Supabase `whnudvwqpmbqxpzldrbz` — tables `leads` et `members` |
| Hébergement | Vercel, projet `agence_metz` (compte `transak-metz`) |
| Domaine | OVH — champ A vers `76.76.21.21`, CNAME `www` vers `cname.vercel-dns.com.` |
| Emails | SMTP OVH `ssl0.ovh.net:465`, expéditeur `contact@transakautometz.com` |
| Google Ads | balise `AW-18417749191`, conversion « Demande envoyée » sur `/merci` |
| Campagne | `Recherche — Vendeurs — Metz Nancy`, 10 €/jour, Maximiser les clics (CPC max 1 €) |

Déploiement : depuis le 27 décembre 2026, le projet Vercel est relié à ce dépôt GitHub, un
`git push` sur `main` met le site en ligne. Le dépôt est **public** pour cette raison : sur un
dépôt privé, Vercel bloque les commits d'un auteur qui n'est pas membre de l'équipe. Il ne
contient aucun secret et doit le rester : les variables d'environnement vivent dans
Vercel → Settings → Environment Variables, et en local dans `.env.local` (ignoré par Git).

### Reste à faire

- Google Search Console : soumettre le sitemap pour accélérer l'indexation.
- Après 15 à 30 conversions : basculer la campagne sur « Maximiser les conversions ».

## Note de dev

`npm run dev` et `next build` ne partagent pas le même dossier de sortie : un build de
vérification se lance avec `NEXT_DIST_DIR=.next-build npx next build`, sinon il écrase le `.next`
du serveur de dev qui répond alors en 500.
