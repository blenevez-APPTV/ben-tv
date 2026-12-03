# Note de reprise — pub BEN TV « réaliste et chaleureuse »

Cette note sert à reprendre le travail sur ton PC, hors du cloud. Branche : `claude/ben-tv-cinematic-promo-xts4u2`.

## 1. Où on en est

| Élément | État |
|---|---|
| Film cinématique 30 s (motion design, sans personnes) | ✅ terminé : `promo/out/ben-tv-promo.mp4`, composition `BenTVCinematicPromo` |
| Voix off française (4 phrases du scénario) | ✅ générée : `promo/public/audio/vo/l1.wav … l4.wav` |
| Images réalistes de personnes | 🔶 sources trouvées (liste ci-dessous), pas encore téléchargées en HD |
| Nouvelle composition « lifestyle » (scénario 0–15 s) | ⏳ à construire |
| Musique d'ambiance | ⏳ à faire |
| Écran final « Découvrir Ben TV » + bouton | ⏳ à faire (maquette décrite plus bas) |

## 2. Installer sur ton PC

```bash
git clone https://github.com/blenevez-APPTV/ben-tv.git
cd ben-tv
git checkout claude/ben-tv-cinematic-promo-xts4u2
cd promo
npm install                    # Node.js 18+
npx remotion studio            # prévisualisation
npx remotion render BenTVCinematicPromo out/ben-tv-promo.mp4
```

Pour la voix off et le son, il faut Python 3 avec `pip install numpy piper-tts`.

## 3. Le scénario demandé (cible ≈ 15–20 s)

| Temps | Image | Voix off (fichier) |
|---|---|---|
| 0–4 s | Une femme s'installe dans son salon et allume sa TV ; l'écran de la TV s'allume sur l'accueil BEN TV | « Et si votre télé devenait plus simple ? » (`l1.wav`, 2,3 s) |
| 4–8 s | Un homme consulte le guide TV sur son téléphone ; vrai écran Guide TV de BEN TV | « Avec Ben TV, retrouvez votre direct et votre guide TV. » (`l2.wav`, 3,6 s) |
| 8–12 s | Un couple choisit un film sur la TV, puis reprise de la lecture sur tablette | « Films, séries et vos programmes, sur tous vos écrans. » (`l3.wav`, 4,1 s) |
| 12–15+ s | Logo BEN TV, appareils compatibles (`img/appareils.jpg` : TV + Apple TV + Fire TV, PC Windows, iPhone, Android, iPad), bouton « Découvrir Ben TV » + `blenevez-apptv.github.io/ben-tv` | « Ben TV. Vos programmes, à votre façon. » (`l4.wav`, 3,5 s) |

Mention discrète en bas, pendant toute la vidéo : **« Ben TV lit vos playlists. Contenus et replay selon votre fournisseur. »**
Ne jamais laisser entendre que BEN TV fournit des chaînes, des films ou un abonnement.

## 4. Vrais écrans BEN TV disponibles (déjà dans le dépôt)

- `captures/iphone-guide.png` → téléphone, scène 2 (Guide TV)
- `captures/appletv-home.png` → écran de TV, scènes 1 et 3
- `captures/ipad-home.png`, `captures/ipad-live.png` → tablette, scène 3
- `img/03-fiche-film.jpg`, `img/04-reprendre.jpg` → fiche film et reprise de lecture
- `img/appareils.jpg` → visuel multi-appareils pour la fin (pas seulement Apple)
- `img/logo.png` → logo

## 5. Images de personnes : sources libres trouvées

**Wikimedia Commons, licence CC BY 2.0** : usage commercial autorisé, crédit obligatoire, par exemple dans la description de la publication : « Photos : Shixart1985 / Wikimedia Commons, CC BY 2.0 ».
Pour les télécharger : `python3 scripts/commons.py get "File:<titre>" public/assets/people/<nom>.jpg`, ou directement depuis la page `https://commons.wikimedia.org/wiki/File:<titre>`.

| Scène | Fichier Commons | Idée |
|---|---|---|
| 1 | `File:Woman sitting on a couch watching television while covered with a blanket.jpg` | femme sur le canapé (mouvement caméra lent) |
| 1 | `File:Person uses remote control to watch TV at home.jpg` (vertical, 4032×6048) | main + télécommande vers la TV → incruster l'accueil BEN TV dans l'écran de la TV |
| 1 (alt.) | `File:Person watches TV while holding a remote control.jpg` | femme de dos, télécommande, TV allumée |
| 2 | Recherche « Shixart1985 smartphone » : homme en costume tenant son téléphone (cf. planche) | incruster `iphone-guide.png` dans le téléphone, puis le téléphone BEN TV flotte au premier plan |
| 3 | `File:Family watches television together at home.jpg` | famille / couple devant la TV → incruster la fiche film |
| 3 | `File:Child enjoys movie night at home with popcorn and a gaming console in a cozy living room setting.jpg` | ambiance soirée film |
| détail | `File:Close-up of a TV remote control.jpg` | plan de coupe |

Il manque encore une bonne photo de **couple** et une de **tablette**. Recherches à faire sur Commons : « Shixart1985 tablet », « Shixart1985 couple sofa ».

**Mieux encore, si tu peux télécharger toi-même depuis ton navigateur** des vidéos gratuites sur **Pexels** ou **Mixkit** (licences gratuites, usage commercial, sans attribution). Ces sites bloquent les robots, mais pas un navigateur. Recherches conseillées, en vertical si possible :
1. « woman sitting on sofa turning on tv » / « woman remote control living room »
2. « man using smartphone on couch »
3. « couple watching tv sofa »
4. « woman using tablet on couch »

Dépose les MP4 dans `promo/public/assets/demo-video/` et utilise-les dans Remotion avec `<OffthreadVideo src={staticFile('assets/demo-video/xxx.mp4')} />`.

## 6. Voix off

Elle est générée hors ligne avec **Piper** et la voix française **« siwis »** (licence CC BY 4.0, crédit : « Voix : Piper siwis, CC BY 4.0 »).

```bash
pip install piper-tts
mkdir -p .voices && cd .voices
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx.json
cd ..
echo "Et si votre télé devenait plus simple ?" | python3 -m piper -m .voices/fr_FR-siwis-medium.onnx -f public/audio/vo/l1.wav --length-scale 1.08
```

Pour une voix plus naturelle, enregistre les 4 phrases toi-même avec ton téléphone, ou utilise un service de voix IA (ElevenLabs, etc.), puis remplace les fichiers `l1.wav` à `l4.wav`.

## 7. Musique d'ambiance

Pas encore faite. Deux options :
- une musique libre de droits : **YouTube Audio Library** (gratuit, catégorie « Calme / Inspirant »), **Pixabay Music** ou **Mixkit Music** ;
- ou une musique générée par script, sur le même principe que `scripts/make_audio.py` (accords de piano doux + nappe, autour de 90 BPM).

Baisse automatiquement la musique pendant la voix off (ducking) : environ −10 dB quand une phrase est dite.

## 8. Écran final et bouton cliquable

Maquette : fond violet nuit, logo BEN TV au centre, « Vos programmes, à votre façon. », la ligne « iPhone · iPad · Apple TV · Fire TV Stick · Android · PC », un bouton dégradé bleu → rose arrondi **« Découvrir Ben TV → »**, et dessous `blenevez-apptv.github.io/ben-tv`.

**Un bouton dessiné dans une vidéo n'est jamais cliquable.** Pour rendre le lien cliquable, tout se règle au moment de la publication :

| Plateforme | Comment rendre le lien cliquable |
|---|---|
| **TikTok** | Mets le lien dans ta bio. Ou, en publicité (TikTok Ads Manager / « Promouvoir »), choisis l'objectif « Trafic » : TikTok ajoute un vrai bouton (ex. « En savoir plus ») qui ouvre ton site. |
| **Instagram Reels** | Lien dans la bio. En Story, ajoute le sticker « Lien ». En publicité (Meta Ads, « Booster »), choisis le bouton d'action « En savoir plus » avec l'URL. |
| **YouTube Shorts** | Lien dans la description et en commentaire épinglé. Pour une pub Google Ads, le bouton d'appel à l'action est ajouté automatiquement. |
| **Ton site** | Mets la vidéo dans une balise `<video>` et place par-dessus (ou juste dessous) un vrai bouton HTML `<a href="https://blenevez-apptv.github.io/ben-tv/">Découvrir Ben TV</a>`, aligné sur le bouton de la vidéo. |

Le bouton de la vidéo sert de repère visuel : il invite à cliquer sur le vrai bouton de la plateforme.

## 9. Fichiers utiles du projet

- `src/Promo.tsx` : composition cinématique actuelle (caméra 3D, transitions)
- `src/components/UI.tsx` : écrans BEN TV recréés, appareils, badge
- `src/timeline.ts` : timing ; `SPEED` règle le rythme global
- `scripts/make_audio.py` + `sound-events.json` : sound design
- `scripts/commons.py` : recherche et téléchargement de médias libres sur Wikimedia Commons
- `public/audio/vo/` : voix off
