# BEN TV — film publicitaire cinématique (Remotion)

Composition **`BenTVCinematicPromo`** · 1080 × 1920 (9:16) · 60 fps · 1800 frames = **30 s** · son stéréo 48 kHz.

La chorégraphie est écrite sur une grille de 1440 frames (`src/timeline.ts`) et jouée à `SPEED = 0.8` : changer `SPEED` ralentit ou accélère tout le film, son compris (`sound-events.json` → `speed`).

Rendu final : [`out/ben-tv-promo.mp4`](out/ben-tv-promo.mp4)

## Rendre la vidéo

```bash
cd promo
npm install
npm run audio                                            # régénère public/audio/soundtrack.wav (Python 3 + numpy)
npx remotion render BenTVCinematicPromo out/ben-tv-promo.mp4
npx remotion studio                                      # prévisualisation interactive
```

Toutes les animations sont des fonctions pures du numéro de frame (`useCurrentFrame`) : aucun scroll, aucune interaction, rendu 100 % reproductible.
Courbe principale : `cubic-bezier(0.16, 1, 0.3, 1)` (`src/lib/anim.ts`).

## Structure

```
src/
  timeline.ts            ← toutes les frames clés de la chorégraphie
  Promo.tsx              ← caméra virtuelle + les 6 scènes (calques 3D, perspective 2000 px)
  components/Feeds.tsx   ← flux « live » fictifs (sport, news, course, nature) — sans chaînes réelles
  components/Posters.tsx ← affiches fictives (catalogue démo BEN TV)
  components/UI.tsx      ← lecteur BEN TV, écran d'accueil, barre d'onglets, appareils, badge
  assets.ts              ← chemins des assets remplaçables
sound-events.json        ← cue sheet sonore (même grille de frames)
scripts/make_audio.py    ← sound design procédural (sub, whooshs, impacts, clics, riser)
public/assets/…          ← logo, captures, polices (voir public/assets/README.md)
```

## Chorégraphie (60 fps)

| Temps | Scène | Ce qui se transforme |
|---|---|---|
| 0:00 – 0:03 | Intro | noir → point de lumière → le logo sort du flou (push-in) → « VOTRE TV. » monumental |
| 0:03 – 0:07 | Live | les lettres se remplissent du flux ; la caméra plonge dans la hampe du T ; lecteur Live BEN TV (EN DIRECT, programme, progression, EPG, contrôles) |
| 0:07 – 0:13 | Multi-écran | le lecteur devient la 1ʳᵉ fenêtre ; 3 flux arrivent du fond ; grille 2×2 → 1 grande + 3 petites ; le focus/audio circule ; « POURQUOI / N'EN REGARDER / QU'UNE ? » en profondeur Z |
| 0:13 – 0:18 | Films · Séries · Live | la fenêtre Nature devient l'affiche « L'Horizon d'Ambre » ; carrousel en profondeur ; FILMS → SÉRIES → LIVE |
| 0:18 – 0:24 | Thèmes | les affiches atterrissent dans l'accueil BEN TV ; « À VOUS / DE CHOISIR. » ; le sélecteur « 20 THÈMES » (cartes de l'écran Thème de l'app) passe Océan → Violet → Rouge cinéma → Noir et or → Bleu nuit : tuiles, fond, accent et lumière ambiante changent réellement |
| 0:24 – 0:30 | Reveal | l'interface se contracte : c'est un iPhone ; iPad puis Apple TV en profondeur ; logo, « VOS CONTENUS. VOTRE TV. », App Store ; plan final tenu ~2 s ; fondu au noir |

## Contenus

BEN TV est un lecteur : il ne fournit aucune chaîne ni aucun contenu. Tous les flux, équipes, programmes et affiches montrés sont fictifs et dessinés en code (aucun logo de chaîne réel, aucun extrait de film). Une mention l'indique sur le plan final.
