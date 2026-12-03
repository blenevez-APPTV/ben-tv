# Assets BEN TV — remplacement facile

Tous les chemins sont déclarés dans `src/assets.ts`. Remplacez un fichier en gardant le même nom, ou changez le chemin dans `assets.ts`.

| Dossier | Contenu actuel | Comment remplacer |
|---|---|---|
| `logo/` | `logo.png` (logo officiel BEN TV, PNG transparent, issu du site) · `app-icon-512.png` | PNG transparent ≥ 512 px recommandé pour plus de netteté sur le plan final |
| `screens/` | Captures réelles de l'app (iPad, Apple TV, iPhone) issues de `captures/` du site | Mêmes noms ; ratio iPad 3:4, Apple TV 16:9 |
| `posters/` | (vide) — les affiches sont des illustrations fictives générées en code (`src/components/Posters.tsx`) | Ajouter des visuels 2:3 libres de droits et les brancher dans `PosterArt` |
| `demo-video/` | (vide) — les flux « Live » sont des scènes fictives procédurales (`src/components/Feeds.tsx`) | Ajouter des MP4 libres de droits et remplacer le composant `Feed` par `<OffthreadVideo>` |
| `devices/` | (vide) — iPhone / iPad / TV dessinés en CSS (`src/components/UI.tsx`) | Renders d'appareils PNG si souhaité |
| `badges/` | (vide) — badge App Store provisoire dessiné en CSS | Télécharger le badge officiel « Télécharger dans l'App Store » (Apple Marketing Resources) puis définir `ASSETS.appStoreBadge` |
| `fonts/` | Inter Display (OFL) — proche de SF Pro · Caladea Bold (OFL) pour les titres d'affiches | — |
