# Ben TV : accueil « Cinéma » au choix dans toutes les applis

À coller dans Claude Code sur l'ordinateur, ouvert sur le dossier Ben TV qui contient les applis
(iPhone/iPad/Apple TV, Android, Windows et le dossier `traductions`).

---

## Ce qu'on veut

Dans **Paramètres > Accueil**, un nouveau choix **« Style de l'accueil »** :

- **Classique** : l'accueil actuel (tuiles, bannière néon), inchangé et choisi par défaut.
- **Cinéma** : un accueil façon plateforme de streaming. Modèle interactif :
  https://claude.ai/artifact/KnwpVB3FBCV7XfPe1cyMM4 (fichier `maquette/index.html` du dépôt `ben-tv`,
  branche `claude/lucid-wozniak-ar2atd`).

Le style Cinéma doit rester **personnalisable comme aujourd'hui** :

- **Thème** : il reprend les couleurs du thème choisi (sombre/clair, Mon thème), aucune couleur en dur
  sauf le bouton blanc « Regarder ».
- **Menu de l'accueil** : les entrées choisies deviennent des pastilles en haut, dans le même ordre,
  plus « Playlists ».
- **Tuiles de l'accueil** : chaque tuile de rubrique (TV en direct, Films, Séries, Sport, Favoris, Récents)
  devient une **rangée** d'affiches qui défile de côté, dans l'ordre des tuiles. Les tuiles qui ne sont pas
  des rubriques (Guide TV, Replay, Suggère-moi, Téléchargements, Multi-écran) s'ajoutent aux pastilles.
- **Un style par profil**, enregistré comme les tuiles (clé par profil `home_style`, 0 = classique, 1 = cinéma).

## Écran Cinéma

1. En-tête : logo, Rechercher, Paramètres (avec la pastille de mise à jour).
2. Pastilles (menu + tuiles non-rubriques + Playlists).
3. **Grande affiche** : le film ou la série en cours de lecture, sinon un film ou une série qui a une image,
   qui change chaque jour (jour de l'année modulo le nombre de titres). L'image est floutée en fond, l'affiche
   est nette par-dessus, avec le titre, la catégorie, la note, le résumé (écran large) et deux boutons :
   **Regarder** (ouvre la fiche, ou lit pour une chaîne) et **Favoris** (ajoute ou retire).
4. Rangée **Reprendre la lecture** (barre de progression, appui long « Retirer de Reprendre la lecture »).
5. Pour chaque tuile de rubrique : ses 3 premières catégories (ordre des catégories et filtre de langue
   respectés, comme dans la rubrique), 30 titres par rangée, titre « Films · Action ».
   « Tout afficher » sur la première rangée ouvre la rubrique. Favoris et Récents : une seule rangée.
6. Cartes : **affiche 2:3** pour un film ou une série (sans nom dessous ; si l'image manque, le titre sur un
   fond aux couleurs du nom, comme `ambientColor`), **carte 16:9** avec le logo et un badge « EN DIRECT »
   (couleur d'accent du thème) pour une chaîne, avec son nom dessous.
7. Rien de chargé : le message d'état et un bouton Playlists.
8. Télécommande (Fire TV, Apple TV) : la carte sélectionnée grossit, les rangées suivent la sélection.

Les clics réutilisent ce qui existe déjà (ouvrir une fiche, lire, menu appui long avec favoris,
guide, téléchargement, lecteur externe).

Changer de style redessine tout et rouvre Paramètres, exactement comme un changement de thème.

## Textes à traduire (toutes les langues)

| Français | Anglais |
|---|---|
| Style de l'accueil | Home style |
| Classique | Classic |
| Cinéma | Cinema |
| Tout afficher | See all |
| Regarder | Watch |
| EN DIRECT | LIVE |

Déjà faits pour iOS dans `BenTV/i18n/i18n-*.json` (de, es, it, pt, nl, pl, tr, ru, ar) :
reprendre les mêmes traductions dans le dossier `traductions` partagé par Android et Windows
(et les ressources Android si les textes y passent aussi).

## État

- **iPhone, iPad et Apple TV : écrit, pas encore compilé.** Dépôt `ben-tv-ios`, branche
  `claude/lucid-wozniak-ar2atd` (un commit sur `main`). Fichiers :
  - `BenTV/Views/CinemaHome.swift` (nouveau : `HomeStyle`, `CinemaHome`, `CinemaHero`, `CinemaPoster`, `CinemaCard`)
  - `BenTV/Views/HomeView.swift` (choix entre l'accueil classique et `CinemaHome`)
  - `BenTV/Core/Store.swift` (réglage `homeStyle`, par profil)
  - `BenTV/Views/SettingsScreen.swift` (Paramètres > Accueil : les deux styles, puis Tuiles et Menu)
  - `BenTV/i18n/*.json` (6 textes)

  À faire sur le Mac : `git fetch origin claude/lucid-wozniak-ar2atd`, la récupérer, `bash preparer.command`,
  compiler les cibles **BenTV** (iPhone/iPad) et **BenTV-TV** (Apple TV), corriger les erreurs, lancer
  les tests (`xcodebuild test -scheme BenTV` sur un simulateur), puis essayer les deux styles sur un
  simulateur iPhone, iPad et Apple TV, avec un thème sombre et un thème clair.
  (La vérification automatique GitHub « Ben TV iPhone » est désactivée : elle n'a pas tourné.)

- **Android (`ben-tv-android`) : à faire.** L'accueil est `MainActivity.kt` + `res/layout/activity_main.xml`
  (menu à gauche, bannière, tuiles construites par `applyHome()`, rangée Reprendre avec `CardAdapter`
  de `Cards.kt`). Réglages dans `HomeItems.kt` (`HomeLayout`) et `SettingsActivity.kt`. Conseil : une
  zone Cinéma dans `activity_main.xml` (grande affiche + `RecyclerView` vertical de rangées, en réutilisant
  `CardAdapter`/`item_row.xml` comme `BrowseActivity`), affichée à la place de la bannière et des tuiles
  quand le style vaut Cinéma ; le menu de gauche reste. Vérifier au téléphone (portrait) et au Fire TV
  (télécommande). Compiler avec `./gradlew assembleDebug` et lancer `./gradlew test`.

- **Windows (`ben-tv-windows`, WPF) : à faire.** Accueil dans `Views/HomeView.xaml(.cs)`, réglages dans
  `Views/SettingsView.xaml(.cs)` et `Core/HomeItems.cs`, couleurs dans `Core/Themes.cs`. Même principe :
  un deuxième contenu pour l'accueil, choisi par le réglage du profil. Compiler avec `dotnet build`.

Chaque appli : une branche, un commit clair en français, comme d'habitude. Ne rien publier (App Store,
version famille, site) sans me demander.
