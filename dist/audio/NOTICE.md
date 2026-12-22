# Sons de FRAME v1.08

## Enregistrements de Freesound

- F02 · cue.wav · [SPRTIndor-BILLIARDS_Billiard Ball Cue Hit 01_KVV AUDIO_FREE](https://freesound.org/people/KVV_Audio/sounds/851086/) — KVV_Audio
- C02 · ball.wav · [SPRTIndor-BILLIARDS_Billiard Ball Impact 01_KVV AUDIO_FREE](https://freesound.org/people/KVV_Audio/sounds/851087/) — KVV_Audio
- P06 · pocket.wav · [SPRTIndor-BILLIARDS_Dropping Ball In Pocket 01_KVV AUDIO_FREE](https://freesound.org/people/KVV_Audio/sounds/851090/) — KVV_Audio
- R01 · roll.wav · [ae.Billiard Ball Rolling.aif](https://freesound.org/people/Bunyi/sounds/45804/) — Bunyi

Ces quatre extraits sont sous [licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Les préécoutes MP3 haute qualité ont été découpées, converties en mono PCM 16 bits
à 44,1 kHz et ajustées en niveau avec de courts fondus. P06 utilise une prise à 4,653 s, ralentie à 89 %,
filtrée et enrichie de résonances courtes pour le banc d’écoute de FRAME.
Le jeu lit P06 depuis le début à hauteur constante. Il saute une partie du
silence initial de F02 et C02 et met en boucle une portion du roulement R01.
Les positions de début dans les sources, les durées et les empreintes des fichiers
figurent dans `provenance.json`.

## Bandes B00

Le jeu garde le son de tailuge retouché pour FRAME et la baisse de 6 dB à la lecture.
La source et la licence GPLv3 sont indiquées ci-dessous.

## Archives des versions 0.76 à 1.05

Ces trois sons ont été choisis et approuvés par l’utilisateur. Ils sont fournis
localement, sans chargement depuis un service tiers pendant le jeu.

| Fichier joué | Original conservé | Attribution | Licence de la source |
| --- | --- | --- | --- |
| `cue.wav` | `source/Strike.wav` | henshmi, Classic-Pool-Game (`f60e9b824648faabe1d931e9116b20333559da2a`) | MIT, texte dans `licenses/Classic-Pool-Game-MIT.txt` |
| `ball.wav` | `source/ballcollision.ogg` | tailuge, billiards (`fc83068dd0be4ff603def94c90d3b043c8bc3143`) | GPLv3, texte dans `licenses/tailuge-billiards-GPL-3.0.txt` |
| `cushion.wav` | `source/cushion-fx.wav` ; amont : `source/cushion.ogg` | Retouche fournie et approuvée par l’utilisateur, issue du son tailuge, billiards (même révision) | GPLv3 de la source, même texte |

Les mentions de droits et les conditions des auteurs sont conservées dans ces
textes de licence. Ces attributions concernent les échantillons et leurs
adaptations ; elles ne déclarent pas une nouvelle licence pour tout le projet.

Les URLs exactes, empreintes SHA-256 des originaux et adaptations, fréquences,
nombres de canaux et d’échantillons, pics décodés et gains sont consignés dans
`provenance.json`. Les trois empreintes originales ont été vérifiées avant
conversion.

Adaptation effectuée pour la version 0.76 : décodage FFmpeg en PCM flottant
32 bits, application d’un unique gain constant `0.5 / max(abs(pcm))`, puis
arrondi au PCM signé 16 bits (`round(pcm * gain * 32768)`). Aucun découpage,
filtrage, changement de fréquence, de hauteur ou synthèse. Les fréquences,
canaux et nombres d’échantillons décodés sont conservés. Le pic des trois
fichiers adaptés vaut exactement 0,5. FFmpeg et Python/NumPy ont servi à cette
préparation ponctuelle et ne sont nécessaires ni au jeu ni à `npm test`.

URLs des licences originales :

- https://raw.githubusercontent.com/henshmi/Classic-Pool-Game/f60e9b824648faabe1d931e9116b20333559da2a/LICENSE.txt
- https://raw.githubusercontent.com/tailuge/billiards/fc83068dd0be4ff603def94c90d3b043c8bc3143/LICENSE

## Retouche des bandes — version 0.78

Le fichier `cushion fx.wav` envoyé par l’utilisateur remplace le son des bandes.
Il est conservé dans `source/cushion-fx.wav` et copié **octet pour octet** dans
`cushion.wav`, sans nouvelle normalisation ni traitement. Il est en PCM16 stéréo
à 44 100 Hz, 7 284 trames (environ 0,165 s), pic 0,3286438. La préparation 0.76
décrite ci-dessus concerne les sources historiques ; le nouveau son garde son
niveau fourni. L’original amont, sa licence et sa provenance restent conservés ;
les paramètres de l’ancien fichier sont archivés dans `provenance.json`.
