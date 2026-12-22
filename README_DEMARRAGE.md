# FRAME v1.10 — projet complet

Code source récupéré le 2 novembre 2026.
Commit : d49dfc952e4a396ac49b69b5bef8dc2efff443d4.
Version courante : 1.10 (voir `VERSION`). Le projet provient de l’archive v0.58 récupérée ci-dessus. Le compteur de versions de l’hébergement est distinct.

## Lancer localement

Prérequis : Python 3 et un navigateur récent avec WebGL 2 et accélération graphique.
Depuis le dossier contenant ce README :

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Ouvrir http://127.0.0.1:8000/ dans Firefox ou Chrome.
Arrêter le serveur avec Ctrl+C. Ne pas ouvrir index.html directement en file:// : les modules JavaScript nécessitent HTTP.
Sous Windows, utiliser `py -3` à la place de `python3` si nécessaire.

## Code, ressources et dépendances

- dist/ : sources HTML, CSS, JavaScript du jeu ; ce projet ne nécessite aucune compilation.
- dist/vendor/ : Three.js et sa licence, déjà inclus ; aucune installation npm nécessaire pour jouer.
- tests/ : tests automatisés ; scripts/ : outils de diagnostic ; docs/ et fichiers Markdown : documentation et recherches conservées.
- package.json : commande de tests. Node.js 24 permet de lancer `npm test`, sans npm install (aucune dépendance npm déclarée).
- La typographie utilise Arial ou la police sans-serif du système ; aucune police externe ne doit être téléchargée.
- Les liens vers les publications scientifiques sont des références documentaires et ne sont pas nécessaires au jeu.

Le fichier LISEZ-MOI.md et les notes de version anciennes sont conservés tels quels et décrivent des étapes historiques. Ce README contient la commande de lancement de cette archive.
Les données enregistrées dans le navigateur ne font pas partie du code source et ne sont pas exportées.
L’archive conserve tous les fichiers suivis par Git, sans le répertoire .git ni identifiants d’accès.

## Tester la version publiée sur GitHub Pages

Dans le dépôt GitHub : **Settings → Pages → Build and deployment → Source →
GitHub Actions**. Puis ouvrir **Actions → Publier le billard sur GitHub Pages →
Run workflow → main → Run workflow** pour lancer la première publication si
elle n’a pas déjà démarré. Attendre que l’exécution soit verte puis ouvrir le
lien du déploiement `github-pages`.

L’adresse prévue avec les paramètres GitHub Pages par défaut est
https://smoulbi.github.io/Billard/ . Les mises à jour de `main` relancent
automatiquement les tests et la publication. Seul le contenu de `dist/` est
publié ; aucun serveur ni installation de dépendances n’est nécessaire.

## Commandes dans la vue de jeu

Le panneau « COMMANDES DE JEU » regroupe la puissance, le point d’impact
(rétro, coulé, effet latéral), l’élévation de la queue, les annonces et le tir.
Il reste accessible en plein écran, avec les joueurs et les décisions de l’arbitre.
Utiliser le bouton « PLEIN ÉCRAN » ou la touche F depuis la table.
Cliquer sur l’en-tête du panneau pour le replier ou le rouvrir.
Sur petit écran, les réglages se trouvent sous la table et défilent ;
le bouton Tirer reste visible. Le point d’impact se règle aussi avec les
flèches du clavier après sélection de la bille de réglage ; Origine le centre.

## Vue à la première personne (PC)

Le bouton CHANGER DE VUE ou la touche V depuis la table alterne désormais
Perspective → Dessus → Première personne → Perspective.
Dans la nouvelle vue, la caméra se place automatiquement derrière la blanche,
penchée dans l’axe du coup. Déplacer la souris horizontalement pour orienter le tir.
Un clic droit active/désactive la visée fine (sensibilité divisée par dix) ;
un clic gauche verrouille/déverrouille la direction. Le statut est affiché en haut
à gauche. Les réglages de puissance et d’effet et le bouton Tirer / Espace
restent identiques. La molette ne déplace pas cette caméra.

Pendant le tir, la caméra reste au point de départ, même si la blanche est
empochée. Une fois les billes arrêtées, elle se replace derrière la blanche ;
la visée est déverrouillée et revient en sensibilité normale. Les autres vues
restent accessibles pendant le mouvement. Pour déplacer la blanche, utiliser
PLACER LA BLANCHE (ou les positions rapides à la casse) ; la vue de dessus
reste disponible pour faciliter ce placement. La vue à la première personne
nécessite le rendu 3D et n’est pas proposée dans le mode 2D de secours.

Dans la vue joueur, le réglage « ZOOM · VUE JOUEUR » modifie le champ de vision
en direct de 35° (rapproché) à 85° (large), y compris en plein écran et pendant
un tir. Le réglage initial est désormais de 60°, plus large que l’ancienne vue
à 40°. Il est conservé entre les coups et les changements de caméra durant
la session ; le bouton Réinitialiser le ramène à 60°.

Le placement de la blanche impose désormais la vue de dessus (placement
obligatoire après faute, bouton de placement, glisser et positions de casse
rapides). Pendant le placement actif, changer de caméra conserve la vue de
dessus. Une fois le placement terminé, les trois vues redeviennent disponibles.
L’effet choisi est automatiquement centré à la fin de chaque coup et au
démarrage d’une nouvelle partie ; l’effet du tir en cours reste appliqué.

La vue joueur propose aussi « HAUTEUR DES YEUX » (12–50 cm au-dessus du tapis)
et « RECUL DERRIÈRE LA BLANCHE » (30–110 cm), réglables en direct dans le panneau.
Le bouton Réinitialiser la position restaure 23 cm de hauteur et 52 cm de recul.
Les valeurs restent sélectionnées entre les coups et changements de vue durant
la session. Pendant un tir, les ajustements se font autour du point de tir initial,
sans suivre la blanche. Le zoom conserve son réglage indépendant.

En vue joueur, déplacer la souris verticalement règle aussi la hauteur des yeux :
vers le haut pour les relever, vers le bas pour les abaisser (limites 12–50 cm).
Le curseur et sa valeur restent synchronisés. Le clic droit réduit aussi la
sensibilité verticale ; le clic gauche verrouille la direction et la hauteur.
Pendant le mouvement des billes, la souris ne déplace pas la caméra.

## Jeu de la 9

Choisir « JEU DE LA 9 » dans Nouvelle partie. Neuf billes sont disposées en
losange, la 1 en tête et la 9 au centre. Il faut toucher la plus petite bille
présente en premier ; toute bille légalement empochée permet de continuer.
La 9 empochée légalement gagne immédiatement, y compris par combinaison
ou sur une casse régulière. Aucune annonce de bille/poche n’est requise.

Une casse sans bille empochée exige quatre billes distinctes aux bandes.
Une faute donne la blanche en main partout sur la table à l’adversaire ;
la 9 empochée sur faute est replacée. Trois fautes consécutives du même
joueur font perdre la partie, avec avertissement affiché après la deuxième.
Un coup régulier remet à zéro le compteur de fautes du joueur.

Juste après une casse régulière, le joueur à la table peut annoncer un
push-out dans les commandes de jeu. Le premier contact et la bande ne sont
alors pas obligatoires, mais empocher la blanche reste une faute. Une 9
empochée sur push-out est replacée. L’adversaire choisit de jouer la position
ou de rendre la main. Le push-out n’est disponible que pour ce premier coup.

Le jeu de la 8 reste disponible. Au chargement, le modèle de bande par défaut
est désormais Pool v0.21 et l’assistance de trajectoire est désactivée.
Ces deux réglages restent modifiables.

## Puissance linéaire et visée à la souris

La puissance indique une fraction de la vitesse maximale de la blanche sur
une frappe centrée : 25 % = 3 m/s, 50 % = 6 m/s, 100 % = 12 m/s.
Le minimum de 1 % conserve les tirs très doux. Les pourcentages du laboratoire
ont été recalés pour conserver leurs vitesses physiques de référence.

La touche V et le bouton Changer de vue laissent la souris libre. En première
personne, cliquez sur la table ou sur Reprendre la visée. Le curseur se masque
sur le tapis. Les mouvements pilotent la direction et la hauteur. Le clic droit
active la précision fine. Au bord de la fenêtre, maintenez Maj pour afficher le
curseur et le replacer, puis relâchez Maj pour continuer. Échap ouvre la pause.

Après un tir joué en première personne, la caméra attend 0,45 seconde puis
recule et pivote vers la vue de dessus en 0,5 seconde. Elle reste ensuite en
vue de dessus. Changer de vue manuellement annule la transition ; un placement
obligatoire de la blanche conserve sa priorité. Les tirs des deux autres vues
ne déclenchent pas cette animation. Les réglages de la vue joueur sont conservés.

## Puissance par geste de souris (mode par défaut)

Le bouton MODE : GESTE SOURIS / MODE : JAUGE se trouve dans le bloc Puissance.
Le geste souris est sélectionné par défaut en 3D ; le mode 2D utilise la jauge.
Pour activer la visée, cliquez sur VISER À LA SOURIS ou, en première personne, sur la table.

1. Viser à la souris, puis clic gauche pour figer la direction et
   la hauteur et passer au mouvement de queue.
2. Descendre la souris pour reculer la queue, puis la remonter pour frapper.
   Le tir part au contact avec la blanche ; la vitesse d’avancée détermine
   la puissance, indépendamment de la vitesse du recul. La jauge affiche
   la puissance estimée pendant l’avancée.
3. S annule le geste sans tirer et ouvre le réglage direct de l’effet sur la
   blanche ; S valide. Échap libère le pointeur pour les autres paramètres.

Un second clic gauche pendant le geste revient à la visée. Échap, une perte
de focus ou un changement de caméra annulent aussi le geste sans tirer.
Un recul volontaire est nécessaire pour éviter les tirs sur un tremblement
de souris. Le dézoom automatique après le tir reste actif.

MODE : JAUGE restaure la puissance choisie précédemment ; Tirer et Espace
fonctionnent alors comme avant. En mode geste, ces commandes préparent
la visée et ne déclenchent pas de tir à la puissance de la jauge.

La sensibilité du geste a été réduite par trois : une avancée de 600 pixels/s
donne désormais environ 17 % (2 m/s sur une frappe centrée), au lieu de 50 %.
Ce calcul utilise les déplacements du pointeur rapportés par le navigateur,
et non la vitesse physique de la main ; le ressenti dépend donc aussi des
réglages de souris du système.

Ajustement supplémentaire : la sensibilité du geste est réduite de 20 % par
rapport au réglage précédent. Une avancée de 600 pixels/s correspond désormais
à environ 13 % de puissance, soit 1,6 m/s sur une frappe centrée.

Le curseur FORCE DU GESTE, dans Puissance en mode souris, permet de réduire
ou d’amplifier la puissance d’un même geste (10–150 %). La valeur initiale
de 80 % réduit de 20 % la sensibilité précédente. Appuyer sur Échap pour libérer
la souris et l’ajuster, puis reprendre la visée. La valeur est enregistrée
dans le navigateur ; REVENIR À 80 % restaure le réglage initial.

La nouvelle échelle de force du geste affiche le double de l’ancien pourcentage :
60 % correspond exactement à l’ancien 30 %. La valeur par défaut et le bouton
de réinitialisation sont désormais à 60 %. La plage devient 20–300 %, avec
les mêmes limites physiques qu’avant. Les anciennes préférences enregistrées
sont converties automatiquement pour conserver leur force, sans être doublées
à chaque rechargement.

## Réglage de l’effet directement sur la blanche (mode geste souris)

Appuyez sur S pour régler l’effet. Le curseur reste masqué et un point rouge
apparaît sur la surface de la blanche. Les mouvements latéraux
règlent l’effet gauche/droite ; les mouvements verticaux règlent coulé/rétro.
La queue se décale pour aligner son extrémité sur le point choisi. La direction
de visée et la hauteur des yeux restent fixes. Clic droit affine le réglage.

Un second appui sur S valide, masque le point rouge et reprend la visée.
Le clic gauche ne déclenche aucun tir durant cette sélection. Si S est pressé
pendant un recul de queue, le geste en cours est annulé sans tirer.
Échap libère le pointeur et masque le point, en conservant l’effet sélectionné,
pour accéder à la puissance, à la sensibilité et aux autres commandes.
Le système à jauge conserve son sélecteur latéral habituel.

## Version 0.59

Les tracés des billes sont désactivés au chargement. Ils restent activables
avec la case TRACÉS dans le laboratoire. La version du jeu est désormais
incrémentée à chaque mise à jour livrée, conformément à `AGENTS.md`.

## Version 0.60 — mesure du geste

La puissance du geste est mesurée à partir des positions horodatées de la
queue, sur les 80 dernières millisecondes disponibles avant le contact.
Les limites de cette fenêtre et l’instant du contact sont interpolés entre
les mesures ; aucune durée de 16 ms n’est supposée après une pause.
Le premier mouvement d’avancée sert à commencer l’enregistrement, sans
attribuer une vitesse arbitraire à son déplacement. Des événements portant
le même horaire sont regroupés sans leur ajouter du temps artificiel.

Un geste réduit à un seul événement ou à moins de 8 ms de données ne déclenche
pas de tir : le message invite à reculer davantage et recommencer.
La force du geste et ses préférences enregistrées ne changent pas :
60 % correspond toujours à l’ancien 30 %.

## Version 0.61 — visée fluide

La rotation horizontale en première personne est désormais interpolée à chaque
image avec une réponse courte de 25 ms, indépendante de la fréquence d’affichage.
Les mouvements souris s’accumulent dans une direction cible sans recalculer
la scène à chaque événement. La sensibilité et le clic droit de précision
restent identiques. Au verrouillage du tir ou au réglage d’effet, le lissage
s’arrête immédiatement sur la direction affichée, sans saut ni dérive.

## Version 0.62 — entraînement libre

Dans Nouvelle partie, sélectionner ENTRAÎNEMENT. La séance démarre avec la
blanche seule, sans assistance ni tracés. Les boutons BLANCHE SEULE, TRIANGLE
DE 8 et LOSANGE DE 9 permettent de changer la disposition sans quitter la séance.
Il n’y a ni faute, ni annonce obligatoire, ni alternance de joueurs, ni victoire
sur la 8 ou la 9. Une blanche empochée est replacée automatiquement.

PLACER LES BILLES impose la vue de dessus. Glisser une bille pour la déplacer,
ou sélectionner son numéro et cliquer sur un emplacement libre du tapis.
Pour ajouter une bille absente ou empochée, sélectionner son numéro, cliquer
AJOUTER PUIS CLIQUER, puis choisir sa position sur la table. RETIRER supprime
la bille sélectionnée ; la blanche ne peut pas être supprimée. Le placement
refuse les chevauchements, les poches et les positions hors tapis.
TERMINER PLACEMENT rend la main aux commandes de visée et de tir habituelles.

ANNULER et RÉTABLIR parcourent jusqu’à 100 actions (coups, placements et
changements de disposition), quand les billes sont arrêtées. Les positions,
les billes empochées, le compteur de coups, la direction, l’effet, la puissance,
l’élévation et le modèle de bande sont restaurés. Après annulation d’un coup,
modifier les réglages et tirer permet de rejouer la même position autrement.
Une nouvelle action après annulation abandonne la branche de rétablissement.

L’assistance et les tracés sont accessibles dans le panneau d’entraînement,
y compris en plein écran. L’historique reste en mémoire durant la séance ;
aucune sauvegarde nommée ni export de positions n’est ajouté dans cette version.
Les modes 8/9 restent séparés et conservent leurs règles.

## Version 0.63 — placement au bord des poches

En entraînement, le placement utilise maintenant le contour réel du tapis,
la limite de chute des poches et les segments de bandes du simulateur.
Les billes peuvent être placées près de la lèvre des six poches, y compris
sur les petites zones de support à l’entrée, lorsqu’elles restent stables.
Les positions dans le trou, dans le caoutchouc ou sur une autre bille restent
interdites. Les règles de placement des parties de 8 et de 9 ne changent pas.

## Version 0.64 — interface de jeu compacte

Un indicateur fixe en haut du panneau précise l’action active : visée, effet,
geste de tir, placement ou mouvement des billes, avec les raccourcis utiles.
La puissance, le mode de tir et les boutons principaux restent accessibles.
Les réglages de caméra, l’effet latéral, l’élévation, la sensibilité et les
explications se déplient à la demande. En mode souris, la jauge manuelle
désactivée est masquée ; elle réapparaît en mode jauge.
En entraînement, Placer les billes et Annuler/Rétablir restent visibles.
Le sélecteur de billes s’ouvre automatiquement en passant au placement ;
les triangles et aides sont regroupés dans Table et aides.

## Version 0.65 — petites imperfections du triangle

Les triangles de 8 et losanges de 9 utilisent un espacement virtuel augmenté
à 1,001 fois le rayon, puis un déplacement aléatoire de chaque bille allant
jusqu’à 0,029 mm. La bille de tête reste sur le point de replacement.
Méthode inspirée de [Pooltool](https://github.com/ekiefl/pooltool/blob/main/pooltool/layouts.py),
avec des espaces entre voisines compris théoriquement entre 0 et 0,114 mm.
Ces paramètres sont une convention de simulation, pas une distribution mesurée
sur une table réelle. Aucun réglage supplémentaire. Un nouveau triangle reçoit
de nouvelles imperfections ; annuler/rétablir restaure les positions exactes.

## Version 0.66 — visibilité près des bandes

En première personne, une découpe locale de la bande derrière la blanche
libère la vue sur la bille et le procédé lorsque la blanche est à moins de
12 cm d’une bande. Le tapis, les billes et la queue restent entiers.
La caméra conserve sa position et ses réglages. Le rendu normal revient
avec les autres vues et dès le début du recul automatique après le tir.
La découpe reste au point de tir pendant le bref délai avant ce recul.
Cette modification est uniquement visuelle ; les collisions restent identiques.

## Version 0.67 — replay du dernier tir

Le bouton REPLAY, à côté de Nouvelle partie dans le panneau de jeu, montre
le dernier tir terminé en vue de dessus, à vitesse normale. Il lit les positions
et rotations enregistrées pendant le tir, sans recalculer une nouvelle casse.
La lecture ne change ni les positions actuelles, ni le joueur, ni le score,
ni l’historique d’entraînement. Retour automatique à la fin ; le bouton
Revenir au jeu ou Échap interrompt la lecture. Une nouvelle formation de table
ou un nouveau tir remplace l’enregistrement précédent. Disponible en rendu 3D.
Le bouton Rejouer du laboratoire conserve sa fonction de réexécution physique.

## Version 0.68 — contact de bande et diagnostic

Le modèle par défaut est `coupled-v068` : il conserve les paramètres de v0.21
et ajoute une contrainte passive de non-pénétration géométrique. La rotation
ne peut plus, à elle seule, faire considérer le centre comme séparé de la
bande lorsqu’il continue à avancer vers elle. L’ancien modèle v0.21 reste
sélectionnable pour comparer. Aucun coefficient de tapis ou de gomme ajouté.

Dans le laboratoire, l’exercice « Diagnostic · bande rasante » permet un tir
reproductible. Le volet « Vitesse et effet avant / après bande » affiche les
valeurs simulées au premier choc de la blanche. La comparaison américaine
et les limites des sources sont détaillées dans `docs/COMPARAISON_PHYSIQUE_v0.68.md`.

## Version 0.69 — modèle de référence pool et sélection des modèles

Le modèle par défaut `reference-v069` reprend la base empirique américaine de
v0.17, la contrainte de non-pénétration de v0.68 et une résolution plus précise
de la fin du glissement. Les coefficients de matériau ne sont pas retouchés.
Les modèles précédents restent disponibles pour comparer.

Le score pool du laboratoire utilise une vitesse incidente définie au contact
et le premier roulement réel en sortie. Les repères snooker et l’ordre de
grandeur indicatif d’Alciatore restent distincts. Les anciens scores sont
archivés avec leur ancien protocole dans le rapport de sélection.

Reproduire l’étude : `node scripts/study-pool-models.js`.
Voir `docs/SELECTION_MODELE_POOL_v0.69.md` et les résultats JSON associés.

## Version 0.70 — curseur de replay

Le curseur permet de parcourir le tir dans les deux sens. Le déplacement met
la lecture en pause ; Lecture reprend au point choisi. À la fin, le replay
reste ouvert pour permettre de revenir en arrière. Échap ou Revenir au jeu
ferme la lecture sans modifier la partie.


## Version 0.71 — audit des bandes avec effet

Un audit reproductible séparé examine 36 états incidents sur une bande droite,
avec effet latéral, miroirs, rotation de la géométrie locale et contrôles de
convergence. Il distingue la sortie immédiate du premier roulement vérifié.
Le modèle actif `reference-v069`, ses coefficients et les visuels restent inchangés.

Reproduire : `node scripts/audit-pool-spin.js`, puis `npm test`.
Voir `docs/AUDIT_BANDES_EFFET_v0.71.md` et
`docs/SOURCES_BANDES_EFFET_v0.71.md` pour le protocole, les résultats et les limites.
Ces diagnostics numériques ne constituent pas une validation expérimentale
des bandes de pool avec effet.

## Version 0.72 — matériaux et éclairage

La table conserve son style graphite avec un grain et un relief plus discrets.
Le tapis reçoit une microtrame plus sobre ; les billes et leurs numéros partagent
une finition éclairée cohérente. Un environnement de reflets est généré
localement, avec lumière plus neutre et ombres filtrées plus douces.
Aucun modèle externe ni installation supplémentaire n'est nécessaire.
La physique, les collisions et les dimensions sont inchangées.

Voir `docs/RENDU_3D_v0.72.md` pour les captures et la relecture croisée par les
deux agents.

## Version 0.73 — raccords des bandes

Les raccords bleus aux mâchoires utilisent une section commune pour supprimer
les pointes et les cassures de profil. Les capots graphite et les pièces de poche
se rejoignent sans chevauchement des biseaux ni double face interne sur les
jointures. Les arrondis extérieurs et les matériaux de la 0.72 sont conservés.
La physique et les ouvertures utilisées par les collisions restent inchangées.

Voir `docs/JOINTURES_BANDES_v0.73.md` pour les gros plans avant/après et les
vérifications effectuées par les deux agents.

## Version 0.74 — meuble de la table

La caisse devient un volume creux continu à coins arrondis, avec chants et
partie basse profilés. Les quatre pieds effilés reçoivent des tiges et patins
circulaires de mise à niveau. Une petite plaque de marque éclairée, fixée à la
façade, remplace le grand marquage précédent.
Les bandes et leurs raccords, le tapis, les poches et toute la physique restent
inchangés.

Voir `docs/MEUBLE_TABLE_v0.74.md` pour les captures avant/après et les contrôles
croisés des deux agents.

## Version 0.75 — queue américaine

La queue reçoit un modèle de 1,47 m : érable clair, bois sombre et quatre
incrustations courbes, poignée tressée, bagues fines, virole ivoire, procédé
bleu bombé et talon en caoutchouc. Ses textures sont générées localement.
Le point de contact, les commandes et la physique sont conservés.
Voir `docs/QUEUE_v0.75.md` pour les comparaisons et la validation.


## Version 0.76 — sons d’impact

Trois échantillons locaux distincts accompagnent la queue, les collisions entre
billes et les bandes. Leur amplitude suit la vitesse d’impact, sans plancher.
Le bouton SON coupe immédiatement les voix ; le replay reste silencieux.
Voir `docs/SONS_v0.76.md` pour les sources, licences et validations.


## Version 0.77 — petits impacts plus présents

Le niveau des impacts doux est relevé progressivement afin de conserver un petit
son à faible vitesse. Les impacts forts gardent leur niveau. Les échantillons,
le bouton SON, le replay silencieux et la physique sont conservés.
Voir `docs/SONS_v0.77.md`.


## Version 0.78 — son des bandes retouché

Le son des bandes utilise le WAV retouché et approuvé par l’utilisateur, conservé
tel quel. Les autres sons et la courbe de volume de la 0.77 sont conservés.
Voir `docs/SONS_v0.78.md`.


## Version 0.79 — bandes légèrement atténuées

Le son des bandes est baissé de 1 dB (amplitude ×0,89125 environ).
Le WAV fourni reste intact ; les autres sons gardent leur niveau.
Voir `docs/SONS_v0.79.md`.


## Version 0.80 — bandes encore atténuées

Le son des bandes baisse encore de 2 dB : atténuation totale de 3 dB par rapport
au WAV fourni. Les autres sons et le fichier audio sont conservés.
Voir `docs/SONS_v0.80.md`.


## Version 0.81 — niveau des bandes

Le son des bandes baisse encore de 5 dB : atténuation totale de 8 dB par rapport
au WAV fourni. Les autres sons et le fichier audio sont conservés.
Voir `docs/SONS_v0.81.md`.


## Version 0.82 — interface immersive

La table occupe toute la fenêtre. Le lancement d’une partie demande le plein écran
natif ; si le navigateur le refuse, la vue reste adaptée à toute la fenêtre.
Le bandeau supérieur affiche les joueurs, leur groupe, les billes et l’état du jeu.
Échap ou le bouton Options ouvre le menu et met le jeu en pause. On y trouve le
volume, le mode de tir, l’assistance, le modèle de bande, le laboratoire et la
calibration, ainsi que Recommencer et Menu principal. Les commandes puissance/effet
sont latérales en jauge et masquées en geste souris.
Les bandes remontent de 2 dB (atténuation totale de 6 dB).
Voir `docs/INTERFACE_v0.82.md`.


## Version 0.83 — vue de jeu épurée

Échap ouvre trois actions : Menu principal, Recommencer et Options. Les options
restent dans une page distincte. Les commandes jauge sont directement à droite ;
le mode geste souris n’affiche aucun panneau de puissance/effet. Le bandeau des
joueurs est réduit et les compteurs, messages de statut et libellés superflus
sont retirés de la vue. Seul le jeu de la 9 affiche les billes restantes au centre.
Voir `docs/INTERFACE_v0.83.md`.


## Version 0.84 — partie sans annonce

Le bloc « Annonce avant le coup » est entièrement masqué dans une partie sans
annonce. Il reste disponible en jeu de la 8 avec annonce obligatoire.

Validation : 289 tests réussis, dont un test de régression du bloc d’annonce
en jeu de la 8 avec/sans annonce, à la casse, en fin de partie et en jeu de la 9.


## Version 0.85 — billes du bandeau

Les slogans de l’accueil sont supprimés. Les billes sous les joueurs reprennent
la palette de la table, le numéro noir dans son disque ivoire, les rayures et
les reflets de la résine. Le même dessin sert aux billes restantes du jeu de la 9.
Les joueurs restent présentés dans un bandeau compact.


## Version 0.86 — commandes et typographie

Les actions Replay, Changer de vue et Placer la blanche sont en bas à droite.
Les placements rapides et les sous-titres du menu principal sont supprimés.
Les cartes joueurs gardent leur contenu mais perdent leur contour ; le nom du
joueur actif reste distingué. La police monospace est remplacée dans toute
l’interface par DM Sans. Les numéros des billes conservent leur police de jeu.


## Version 0.87 — démarrage et menu pause

Le geste souris est choisi à chaque chargement, même si une ancienne préférence
indiquait la jauge. Le choix peut être changé dans les options pendant la session.
Le menu pause propose Reprendre, Options, Recommencer et Menu principal, dans
cet ordre. Arial remplace les polices précédentes dans l’interface ; le fond des
cartes joueurs disparaît. Les choix de mode sont centrés et sans point radio
visible : Entraînement, Jouer au 8 et Jouer au 9.


## Version 0.88 — Échap, caméra et bandes

Échap ouvre la pause sans quitter la vue immersive ; F bascule le plein écran.
Le plein écran natif est employé si le navigateur autorise la capture d’Échap ;
sinon la table conserve une vue immersive dans la fenêtre. Les réglages caméra
s’ouvrent avec C (vue, champ de vision, hauteur et recul), également accessibles
depuis Options. La découpe de bande se synchronise à chaque image avec la visée
actuelle, y compris lors de la première préparation après une casse.


## Version 0.89 — aperçu caméra en direct

Les réglages caméra s’affichent en haut à droite sans assombrir ni flouter la
table. Pendant la pause, modifier un réglage redessine immédiatement la scène,
sans avancer la simulation. Le rendu reste au repos entre deux modifications.

## Version 0.90 — réglages caméra simplifiés

La vue à la première personne conserve un seul réglage Zoom et la hauteur des yeux. Le recul reste fixe à 52 cm ; le bouton de réinitialisation de hauteur ne modifie plus que celle-ci. Aperçu en direct conservé.

## Version 0.91 — jump shots

Inclinaison de queue jusqu’à 75°. En geste souris : S puis molette pour incliner, S pour valider. Le saut dépend de l’angle et de la puissance ; les frappes jusqu’à 15° conservent le modèle historique. Trajectoire verticale, collisions en hauteur, réception et replay. Sortir une bille de table provoque une faute (8 sortie : perte ; 9 sortie : replacée).

## Version 0.92 — retour de queue et rebonds

Après la frappe, l’élévation revient automatiquement à 0° ; le coup et son replay gardent l’angle utilisé. Les réceptions utilisent le son des bandes, modulé par la vitesse verticale d’impact avec le tapis, sans seuil de silence ajouté pour les petits rebonds. L’angle reste affiché sur la table après son réglage tant qu’il est non nul.

## Version 0.93 — contact bille–tapis pour les jumps

La frappe produit une impulsion descendante, suivie du même contact avec le tapis que les réceptions. Restitution nominale 0,6 (plage approximative 0,5–0,7 indiquée par Dr Dave), impulsion de frottement qui modifie vitesse et rotation, sans seuil fixe à 20°. Les petits rebonds sont coupés sous une hauteur numérique de 0,05 mm. Le coefficient de frottement d’impact 0,2 reste une hypothèse à calibrer, distincte du frottement pendant le glissement. Le contact simultané procédé–bille–tapis reste approximé par deux contacts successifs.

Les recherches pour les prochaines améliorations (collisions en vol, bandes 3D, queues et calibration) sont documentées dans [RECHERCHES_JUMPS_v0.93.md](docs/RECHERCHES_JUMPS_v0.93.md), avec les domaines de validité et un manifeste de sources consultées.

## Version 0.94 — caméra libre pendant le replay

Le replay démarre en perspective. Clic droit pour tourner, molette enfoncée pour déplacer et défilement pour zoomer, y compris en pause et à la fin de la lecture. V ou le bouton de vue alterne entre dessus et vue libre. Quitter le replay restaure la caméra et les réglages d’orbite du jeu. Les commandes de partie sont masquées pendant la lecture.

La recherche approfondie sur le frottement en vol est dans [FROTTEMENT_EN_VOL_v0.94.md](docs/FROTTEMENT_EN_VOL_v0.94.md). Elle inclut une formulation pour deux sphères libres et 500 contrôles synthétiques, séparés du moteur du jeu et des validations expérimentales restant à faire.

## Version 0.95 — frottement des billes en vol

Les collisions entre deux billes libres en vol échangent désormais mouvement et rotation via un frottement 3D limité à l’arrêt du glissement. Quand une bille est soutenue par le tapis, seule la composante tangentielle horizontale découplée du support est ajoutée ; le traitement des contacts simultanés reste approximatif. La correction des petits chevauchements ne relève plus artificiellement une bille pour la séparer d’une bille au sol. Le modèle de frottement et les coefficients restent à confronter à des mesures de chocs aériens.

## Version 0.96 — position du triangle à la casse

La bille de tête est désormais sur la mouche de pied, à 63,5 cm du centre de cette table de 2,54 m. La v0.95 la plaçait à 49 cm. La remise sur mouche et la visée du test de calibration utilisent la même coordonnée.

Comparaison sur 20 triangles de huit (générateur des tests de rack, graines 1 à 20), blanche à x = −0,76 m et z = 0, frappe horizontale centrée à 100 %, bandes de référence v0.69, pas de 1/240 s. À l’arrêt, le quart de table côté triangle contient en moyenne 3,80 billes de couleur contre 1,55 auparavant. Le nombre moyen de billes empochées passe de 0,90 à 0,25. Ces chiffres décrivent ce tir simulé et ne constituent pas une mesure sur table réelle.

## Version 0.97 — transmission du choc à la casse

Au huit et au neuf, les billes voisines se touchent dans le rack. Une petite variation d’alignement (±0,5°, choix de simulation) porte sur toute la formation. Le test de casse suit la composante de vitesse vers le joueur avant le premier contact avec une bande sur une frappe pleine, centrée et à puissance maximale. Ses seuils contrôlent une régression numérique ; ils ne sont pas des vitesses mesurées sur une table réelle.

## Version 0.98 — casse avec micro-espaces et comparaison vidéo

Le huit et le neuf utilisent de nouveau les micro-espaces aléatoires de la v0.96 en match et en entraînement. La pointe reste sur la mouche. Le rack parfaitement serré sert au test de référence. Le diamètre d’une bille est de 57,15 mm ; le jeu entre voisines dans le générateur est compris entre 0 et environ 0,114 mm. Cette plage est un choix de simulation.

Pour reproduire l’étude de sortie du triangle au huit, exécuter `node scripts/study-break-opening.mjs`. L’ordre des sorties est pointe, noire, deuxième rang gauche et droit, puis coins arrière gauche et droit (gauche et droite dans l’image, pointe en haut). Le script mesure le déplacement depuis le départ lorsque la pointe s’est écartée d’un puis de cinq diamètres. Il essaie trois vitesses, cherche sur une grille le décalage de visée qui approche la direction observée pour une formation, puis examine douze autres formations. La blanche part de l’axe avec une frappe horizontale centrée. La vitesse réelle, l’effet et la ligne d’arrivée du coup filmé sont imparfaitement connus.

Sur le plan rapproché ramené à 400 pixels de large, le diamètre apparent est voisin de 25 pixels. À 3,08 s, la pointe est près de (201,70), la noire de (201,111), les coins de (150,157) et (253,157). À 3,16 s, la pointe est près de (224,62) et les coins de (123,205) et (271,188). À 3,48 s la pointe est près de (318,18), la noire de (208,125), et les deux billes du deuxième rang près de (194,90) et (253,104), contre (189,90) et (213,90) au départ. Ces lectures manuelles sont approximatives à quelques pixels. Source : [Tima Miroshnichenko, plan rapproché](https://www.pexels.com/video/snooker-balls-spreading-on-a-pool-table-6253870/).

À la marque d’un diamètre, les coins parcourent environ 2,2 et 1,4 diamètres dans la vidéo, contre des médianes d’environ 0,2 à 0,3 et 1,1 à 1,7 dans ces essais. À cinq diamètres, la noire filmée a parcouru environ 0,6 diamètre ; les médianes simulées vont de 0,27 à 1,07. L’accord directionnel sur la pointe reste partiel (environ 114° filmés, 121–122° simulés). Ces tirs ne suffisent pas à identifier un paramètre de contact.

Sur le plan large, la bille rouge de coin touche la petite bande vers 9,17 s puis la grande bande vers 9,57 s. Le rapport longitudinal d’environ 0,7 relevé sur la petite bande ne s’applique pas directement au second choc oblique. Sur une autre trajectoire rouge, un ajustement quadratique du centre coloré, dans une copie 660 × 372, donne 28 à 30 pixels/s² de ralentissement selon la fenêtre retenue entre 12,10 et 13,75 s. La cadence de lecture et la distorsion optique limitent la conversion en décélération réelle. Source : [plan large à 49 images/s](https://github.com/fronay/trackballz/blob/master/break2.mp4).

## Version 0.99 — rendu de la table et tolérance des poches

Les numéros et les rayures tournent avec chaque bille sur une seule sphère en résine. Le jeu réutilise les textures entre les parties. Les reflets des lampes, les ombres de contact, le grain du bois et la trame du drap bleu sont calculés localement. Le rendu 2D de secours utilise aussi des bandes profilées et des billes ombrées.

L’ouverture entre les becs mesure 117,4 mm dans les coins et 130 mm sur les côtés. Les arrondis en bout de bande répondent désormais comme les mâchoires des poches. Leur coefficient de restitution passe de 0,78 à 0,48. Ce réglage de jeu favorise les entrées à vitesse modérée. Les rebonds sur la partie droite des bandes conservent leur modèle. La bille tombe lorsque son centre franchit le bord de l’ouverture, sans attraction.

Pour vérifier les deux côtés de chaque poche à plusieurs vitesses, exécuter `node --test tests/pocket-tolerance.test.js`.

## Version 1.00 — hauteur des bandes

Sur la table de 9 pieds, la surface de jeu mesure 2,54 × 1,27 m et se trouve à 76 cm du sol. Le tapis visible et le plan physique sont désormais au même niveau. Le nez des bandes reste à 36,29 mm au-dessus du tapis, soit 63,5 % du diamètre des billes, conformément aux [spécifications WPA, sections 2, 5 à 7 et 16](https://wpapool.com/wp-content/uploads/2024/01/RECOMMENDED-EQUIPMENT-SPECIFICATIONS.pdf).

Le dessus du cadre, les plaques de coin et les 18 repères sont alignés à 45 mm. Cette hauteur reprend le seuil de franchissement des bandes déjà utilisé pour les sauts. La WPA fixe la hauteur du nez et laisse le choix de la hauteur du cadre. Une bille de 57,15 mm dépasse donc le cadre de 12,15 mm. Les ouvertures des poches et les coefficients de rebond de la v0.99 sont conservés.

## v1.01 — Personnalisation de la queue

Depuis l’accueil (« Ma queue ») ou la pause (« Personnaliser la queue »), choisir le joueur puis les finitions du fût, de la poignée, de la flèche, des incrustations et de la craie. L’aperçu peut afficher la queue entière, le fût ou la pointe.

« Réinitialiser » restaure le modèle du joueur sélectionné. « Enregistrer » mémorise les deux modèles dans le navigateur. « Annuler » ou Échap abandonne les essais. La queue suit le tour de chaque joueur au 8 et au 9. L’entraînement utilise celle du joueur 1. Ces choix sont purement visuels, en 3D comme en mode 2D.

## v1.02 — Chute des billes dans les poches

La bille conserve sa vitesse, sa rotation et, après un saut, sa vitesse verticale au franchissement de la lèvre. Les entrées lentes basculent sur le bord. Les entrées rapides peuvent heurter le cuir arrière avant de descendre dans le panier. Le son accompagne le premier choc contre le dos ou le fond de la poche.

La simulation utilise le profil du panier 3D et avance au rythme de la physique du jeu. Les coefficients du cuir et du fond sont des approximations. La bille s’assombrit en profondeur et le replay enregistre son mouvement jusqu’au fond. La blanche est replacée après la chute. Les ouvertures, les rebonds sur les mâchoires et le seuil d’empochage restent inchangés.

## v1.03 — Visée au-dessus des bandes et des billes

Les bandes restent visibles en vue subjective. La queue se relève selon la direction, le point d’impact et les obstacles derrière la blanche. Le calcul utilise le profil des bandes, les mâchoires, les rebords des poches et les autres billes, avec une marge de 1 mm et jusqu’à 30 cm de recul. La caméra remonte si nécessaire pour garder la blanche en vue.

Dans « Caméra et queue », le curseur fixe une élévation minimale pour le coup. À zéro, le jeu choisit l’inclinaison nécessaire. En mode geste, S permet de régler l’effet, la molette augmente ou réduit le minimum et S valide. L’angle effectif sert à la visée, à la simulation du tir et au replay. Sur un coup très incliné, dosez la puissance pour limiter le saut de la blanche.

## v1.04 — Billes en équilibre et rebonds dans les poches

Une bille qui arrive presque à l’arrêt peut rester sur le bord. Elle reste en jeu et un contact ultérieur peut la faire tomber. Sur un tir puissant, le choc contre le cuir arrière peut renvoyer la bille sur le tapis. Elle peut alors toucher une autre bille ou revenir dans la poche sous l’effet de sa rotation.

Le jeu valide l’empochage quand le centre de la bille passe sous le niveau du tapis en descendant. Une blanche qui ressort ne provoque donc pas de faute d’empochage. Le replay conserve le trajet complet, y compris les sorties et les éventuelles nouvelles entrées.

Les dimensions des ouvertures restent inchangées. Le résultat dépend de la vitesse à l’entrée, de l’angle et de la rotation. La résistance du bord et les propriétés du cuir sont des approximations de simulation.

## v1.05 — Amortissement de la gorge

Une bille qui frappe le cuir au fond de la gorge reste dans la poche, même à pleine puissance ou avec de l’effet. Le coefficient de restitution du cuir passe de 0,25 à 0,08. Le jeu attend toujours que le centre de la bille descende sous le tapis pour compter l’empochage.

Les ouvertures et les mâchoires restent identiques. Une bille peut encore rebondir sur une mâchoire ou s’arrêter au bord avant de toucher la gorge.

## v1.06 — Sons de la table

La frappe F02, la collision C02 et l’empochage P01 proviennent des prises de KVV_Audio.
Le son B00 des bandes conserve son niveau. À la casse, chaque choc audible est déclenché par la simulation.
Le roulement R01 de Bunyi reste très discret. Son niveau suit la vitesse de la bille la plus rapide en roulement sur le tapis. Plusieurs billes n’augmentent donc pas le volume à vitesse égale.

Les sources et les licences figurent dans `dist/audio/NOTICE.md` et dans les crédits audio des options.

## v1.07 — Frappes douces

Le son F02 de la queue baisse d’environ 18 dB à 5 % de puissance et de 13 dB à 10 % par rapport à la v1.06. Il retrouve progressivement son niveau précédent à 25 %. Le réglage suit la puissance du geste ou de la jauge, indépendamment de l’inclinaison de la queue. Les autres sons et la physique restent inchangés.

## v1.08 — Son des poches

Chaque empochage confirmé joue P06 une seule fois. Le volume passe progressivement de 15 % à 100 % du niveau maximal de P06 entre 0 et 6 m/s, puis reste au maximum. La vitesse horizontale est mesurée à l’entrée de la poche, avant l’amortissement. La hauteur du son reste fixe. Le panier ne déclenche aucun son supplémentaire.

## v1.09 — Caméra et plein écran

La table occupe toute la fenêtre dès le lancement. F active ou quitte le plein écran natif si le navigateur le permet. Changer de vue avec V ou le bouton de caméra ne demande ni plein écran ni capture de la souris. Le bouton Viser à la souris permet toujours de passer directement en visée. Le navigateur peut afficher son propre avertissement lors de l’activation du plein écran ou de la capture.

## v1.10 — Visée sans verrouillage du pointeur

La visée, le réglage de l’effet et le geste de tir utilisent les déplacements de la souris sur la table. Le jeu ne demande plus au navigateur de verrouiller le pointeur. Maj permet de le replacer sans déplacer la queue. Maj ou une sortie du tapis annule le recul en cours pour éviter un tir involontaire au retour. F reste la commande du plein écran natif.
