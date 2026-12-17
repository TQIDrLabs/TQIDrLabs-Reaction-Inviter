# Historique des modifications

## 3.0.43 — 2026-12-17 — Abandon anticipé sur une publication devenue inaccessible

Correctif de comportement, suite à un plantage apparent relevé en direct (vidéo fournie, TheQueenIsDeadRecords, 17/12/2026).

- **Avant** : quand une publication devient inaccessible (contenu supprimé ou visibilité modifiée par son propriétaire) pendant le parcours, cliquer sur son icône des vues menait à la page d'erreur native de Facebook (« Ce contenu n'est pas disponible pour le moment… »), qui ne contient ni graphique ni barre de réaction. L'extension attendait les 35 s complètes du délai normal avant d'abandonner la publication — donnant l'impression, pendant cette attente, que le parcours était bloqué.
- **Après** : si la page Statistiques reste totalement vide (aucun graphique, aucune barre « Voir qui a réagi » nulle part dans le document) pendant 12 s, la publication est abandonnée immédiatement et le parcours continue avec la suivante — sans attendre le reste des 35 s. Le reste du comportement (réessai unique en fin de fil, comptage des échecs, pause de sécurité après trois échecs consécutifs) est inchangé.
- Aucun changement pour une page qui charge normalement : le graphique ou la barre de réaction apparaît largement avant ce délai dans tous les cas déjà observés.

## 3.0.42 — 2026-12-10 — Explication du mode « Une publication » précisée

Texte seulement, sans aucun changement de fonctionnement.

- L'explication du mode « Une publication » dans la fenêtre de l'extension dit désormais :
  - qu'il faut ouvrir la liste des réactions **avant** de cliquer sur le bouton, et la laisser ouverte ;
  - qu'il s'agit des réactions de la publication, pas de celles d'un commentaire ;
  - où les trouver : sous la publication ou, si la Page ne les affiche pas, dans les statistiques de la publication ;
  - ce que fait ensuite l'extension : « Toutes » si besoin, défilement jusqu'au bout, invitation de chaque personne qui peut l'être ;
  - où se règle le maximum (réglages avancés).
- Le texte est traduit dans les 8 langues de l'interface.

**Bilan des tests en direct (3.0.36 à 3.0.41) :** 1 invitation réelle confirmée dans chacune des 8 langues :
  - français : Ivre, ;
  - anglais : The Queen Is Dead Records ;
  - espagnol : Bricoleur, ;
  - italien : The Unplugged Brains ;
  - allemand : Radionysos ;
  - portugais : Records on the road ;
  - russe : Sobre, ;
  - arabe : Radionysos, en 3.0.41, après 15 publications sans anomalie sur The Queen Is Dead Records.

## 3.0.41 — 2026-12-10 — Arabe : 1 et 2 réactions écrits en toutes lettres

**Tests en direct, 1 invitation par langue :** anglais, espagnol, italien, allemand, portugais et russe validés, chacun sur une Page différente. Arabe sur The Queen Is Dead Records (3.0.40) : 13 publications vérifiées et 12 fenêtres ouvertes. On relève aussi 3 publications mises de côté et une pause de sécurité (n° 17, « fenêtre non reconnue après « Toutes » »), sans invitation.

- **Cause :** en arabe, Facebook écrit 1 et 2 en toutes lettres, sans chiffre : « أعجبني: شخص واحد » (une personne), « أعجبني: شخصان » (deux personnes, au duel). Les pastilles de réaction des publications ayant 1 ou 2 réactions par catégorie n'étaient donc pas reconnues :
  - publication n° 10 (sans statistiques) : pas de secours depuis le fil ;
  - n° 14 : « pictogramme instable » ;
  - n° 17 : l'extension s'est probablement rabattue sur une méthode de repérage de secours, d'où la fenêtre non reconnue. Cette explication reste à confirmer.
- **Correction :** « شخص واحد », « شخصان » et « شخصين » sont acceptés comme nombre de personnes. Le libellé des onglets arabes (« عرض ٠ من الأشخاص… ») était déjà reconnu, et la fenêtre de la n° 17 a été vérifiée conforme après coup.

## 3.0.40 — 2026-12-10 — Statistiques sans données, position traitée deux fois

**Constat en direct (Radionysos, Facebook en allemand, 3.0.39) :** 1 invitation confirmée (publication n° 6). Deux défauts sont relevés.

- **Publication n° 4 mise de côté après 35 s** (« pictogramme plus identifiable », sans clic) : Reel partagé, 0 vue, aucune réaction (seul un commentaire en a une, jamais ouvert). Sa page Statistiques affiche « Keine Insights verfügbar » et « -- Interaktionen », sans aucun total ni barre « qui a réagi ».
  - **Correction :** un compteur d'interactions remplacé par « -- » compte comme « aucune réaction », mais uniquement si le bouton J'aime du fil n'affichait aucun nombre. Lecture stable de 2 s et confirmation par le fil au retour, comme pour « 0 Réactions ».
- **Publication n° 1 traitée deux fois :** redessinée par Facebook après le retour des Statistiques, la carte avait une nouvelle identité.
  - **Correction :** une position déjà prise en charge n'est plus jamais reprise, sauf réessai de fin de fil prévu.

## 3.0.39 — 2026-12-10 — Publications partagées avec Instagram

**Constat en direct (The Unplugged Brains, italien, 3.0.38) :** 1 invitation envoyée (« Inviti inviati 1 / 1 »). Les publications 1, 2, 4 et 8 sont pourtant mises de côté : « Pictogramme instable ou introuvable après repositionnement », sans clic.

- **Mesure :** ce sont des Reels publiés en même temps sur Facebook et Instagram. Leur page s'intitule « Insight sui post con cross-posting » et n'a ni barre « qui a réagi », ni total « Reazioni ». Les « 5 Likes » cumulent les deux réseaux, et la page précise « Interazioni su Facebook : 0 » (les 10 interactions viennent d'Instagram).
- **Correction :** sur la page Statistiques, « Interactions sur Facebook : 0 », quelle que soit la langue, compte comme « aucune réaction ». La publication est terminée normalement, rien à inviter. Les mêmes garde-fous que pour « 0 Réactions » s'appliquent : lecture stable de 2 s, jamais si le fil affiche un nombre de réactions, confirmation par le fil au retour.

## 3.0.38 — 2026-12-10 — Italien et allemand : fenêtre d'une seule réaction

**Constat en direct (The Unplugged Brains, italien, 3.0.37) :** 29 publications vérifiées sans anomalie (27 fenêtres ouvertes, 54 réactions vues), puis pause de sécurité sur la n° 30. Sa fenêtre était entièrement affichée (1 réaction, « Segui già »), mais restait « non reconnue » après 30 s d'attente.

- **Cause :** l'onglet d'une fenêtre à une seule réaction est au singulier : « Mostra 1 persona che ha aggiunto la reazione Mi piace ». Seul le pluriel « persone » était reconnu. Même piège en allemand (« Person » / « Personen »).
- **Correction :** singulier accepté en italien (« persona ») et en allemand (« Person »). Les autres langues l'acceptaient déjà (personne, person, persona, pessoa, человек).
- Constaté au passage : le bouton « Vedi insight e inserzioni » est bien cliqué (correctif 3.0.37). La page Statistiques ne reste affichée qu'environ une seconde quand la liste est courte et déjà entièrement invitée.

## 3.0.37 — 2026-12-10 — Italien : « Vedi insight e inserzioni »

**Constat en direct (The Unplugged Brains, Facebook en italien, 3.0.36) :** publications 1, 2 et 4 mises de côté (« Icône des vues introuvable », aucun clic). Leur bouton « Vedi insight e inserzioni » était bien reconnu par son texte, mais il mesure 162 px de large, au-delà de la limite de 160 px réglée sur l'anglais (« See insights and ads », 138 px).

- Ce libellé court (45 caractères au plus, sans aria-label) accepte désormais jusqu'à 360 px. Le compteur de vues garde sa limite de 160 px.
- Confirmé dans le même test : la publication n° 3, sans accès aux Statistiques, a été traitée par le secours depuis le fil, ajouté en 3.0.36 (`direct_open`).

## 3.0.36 — 2026-12-10 — Transition fil → Statistiques, publications sans statistiques

**Constat en direct (The Queen Is Dead Records, 3.0.35) :** publications 1 à 6 et 9 traitées sans anomalie. Échecs sur les n° 7, 8 et 11 (« La publication a disparu pendant le défilement »), sur la n° 10 (« Icône des vues introuvable »), puis pause sur la n° 12 (la fenêtre des réactions s'est refermée seule après l'onglet « All »).

- **Cause (n° 7, 8, 11, 12) :** sur cette Page, les cartes du fil portent elles aussi une barre « See who reacted to this ». Pendant la transition vers les Statistiques, elles restent un instant dans la page. L'extension pouvait retenir la barre d'une carte du fil en cours de retrait : la publication « disparaissait », ou la fenêtre ouverte depuis cette carte se refermait avec elle.
  - Mesure : sur la page Statistiques prête, l'aperçu est dans la colonne de gauche, à 32 niveaux de l'ancêtre commun avec les graphiques, et reste stable (vérifié pendant 9 s, et après défilement).
- **Correction :**
  - Sur les Statistiques, aucune barre n'est retenue tant que les graphiques ne sont pas affichés. L'attente se fait sans clic, 8 s au plus.
  - La barre voisine des graphiques est ensuite préférée. Une barre de la carte du fil d'origine, ou d'un fil, n'est jamais retenue.
  - La portée est recalculée à chaque tentative, avec attente au lieu d'abandon si la page n'est pas encore prête.
- **N° 10 :** Reel partagé dont Facebook ne fournit pas les statistiques (« More information about unavailable insights »), mais dont la carte du fil porte la barre « See who reacted to this ». Seulement dans ce cas, quand aucun accès aux Statistiques n'existe, les réactions sont ouvertes depuis le fil, avec les mêmes contrôles et jamais celles d'un commentaire. Le rapport le note (`direct_open`). Le chemin principal reste celui des Statistiques.

## 3.0.35 — 2026-12-10 — Statistiques : publications à grande image

**Constat en direct (The Queen Is Dead Records, 3.0.34) :** publications 1 à 3 traitées correctement. Les publications 4, 5 et 6, à grande image, ont échoué (« La publication a disparu pendant le défilement », aucun clic), puis pause de sécurité après 3 échecs de suite.

- **Mesure :** sur la page Statistiques, la grande image repousse la barre « See who reacted to this » sous le bandeau fixe « Creator Dashboard / Boost post » (barre à 752 px, bandeau de 696 à 776 px, fenêtre de 787 px). L'extension défile déjà pour amener la barre au centre (vérifié : 752 → 421 px).
- **Cause :** juste après l'arrivée, Facebook remplace l'aperçu de la publication par une nouvelle version. Après le défilement, l'extension cherchait encore l'ancien aperçu, devenu introuvable, et abandonnait.
- **Correction :** sur la page Statistiques, la portée est recalculée à chaque tentative, y compris après le défilement. La barre voisine des graphiques des Statistiques est préférée quand elle existe.

## 3.0.34 — 2026-12-10 — Statistiques : fenêtre des réactions qui ne s'ouvrait pas

**Constat en direct (The Queen Is Dead Records, 3.0.33) :** la publication n° 1 est bien prise en premier et la page Statistiques s'ouvre, mais la fenêtre des réactions ne s'ouvre pas (« Le pictogramme de réaction n'est plus identifiable », aucun clic).

- **Cause :** sur cette Page, l'aperçu de la publication dans les Statistiques est un `[role="article"]`, qui porte la barre « See who reacted to this ». La portée calculée remontait au-delà de cet article, et la barre était prise pour celle d'un commentaire, donc refusée.
- **Correction :** sur la page Statistiques, la portée est l'article le plus extérieur qui contient la barre. Les commentaires restent exclus : ce sont des articles imbriqués dans celui-ci. Pages sans article dans les Statistiques (« Ivre, ») : comportement inchangé.

## 3.0.33 — 2026-12-10 — Publication sautée sur une Page à colonne latérale (base 3.0.31)

**Constat en direct (The Queen Is Dead Records, Facebook en anglais, 1 invitation) :** la publication n° 1 (et les n° 2 à 5) a été sautée sans signalement ; le parcours est passé directement à la n° 6, puis s'est mis en pause « Retour au fil impossible à confirmer ».

- **Cause du saut :** l'en-tête de la Page et la colonne latérale (grille de photos, liens « Ad Choices », « Cookies ») étaient pris pour des publications sans position. Leurs liens de photos, identiques à ceux des publications récentes, faisaient passer ces publications pour déjà traitées.
  - Quand le fil numérote ses cartes, seule une carte numérotée est désormais retenue comme publication (plus les 2 fausses anomalies « Icône des vues introuvable »).
  - Une position jamais mise en file n'est plus jamais déclarée traitée par simple ressemblance de liens : elle est traitée, et le rapport le note (`position_reprise`).
- **Cause de la pause :** au retour des Statistiques, Facebook réécrit l'adresse de la Page sans la barre finale. Le retour au fil est maintenant reconnu par la Page elle-même (chemin sans barre finale), jamais par une page Statistiques.
- La bifurcation de la 3.0.32 n'est pas reprise : un seul chemin, celui des Statistiques.

## 3.0.32 — 2026-12-10 — Deux affichages de Page, bifurcation automatique

> **Version non retenue.** Sur recommandation (fiabilité avant vitesse, un seul chemin à tester), la 3.0.31 reste la référence : le code source est revenu à la 3.0.31. Le dossier 3.0.32 est conservé dans l'historique, mais ne doit pas être utilisé.

**Demande :** reconnaître l'ancien affichage (réactions visibles dans le fil, comme sur « The Queen Is Dead Records ») et le nouveau (« Ivre, »), et choisir le bon chemin selon la Page.

- Pour chaque publication, avant tout clic : si la carte du fil porte elle-même la barre « Voir qui a réagi » (boutons « J'aime : 3 personnes »…), les réactions sont ouvertes directement depuis le fil, sans passer par les Statistiques ni revenir en arrière. Jamais la barre d'un commentaire.
- Sinon, chemin habituel par la page Statistiques (compteur de vues, ou « See insights and ads » depuis la 3.0.31).
- Une publication sans réaction n'a pas de barre : elle passe toujours par les Statistiques, avec le contrôle « 0 Réactions » inchangé.
- Si la carte est démontée par Facebook avant l'ouverture, retour automatique au chemin Statistiques.
- Chaque ouverture directe est notée dans le rapport (`direct_open`).

## 3.0.31 — 2026-12-10 — Pages sans compteur de vues

**Constat en direct (Page « The Queen Is Dead Records », Facebook en anglais) :** ses publications n'affichent pas le nombre de vues, mais un bouton « See insights and ads ». L'extension ne trouvait donc pas d'accès aux Statistiques : « Icône des vues introuvable », publication mise de côté, sans aucun clic.

- Ce bouton mène à la même page Statistiques (vérifié : barre « See who reacted to this », total « 6Reactions »). Il est désormais accepté comme second chemin, uniquement s'il n'a pas d'aria-label et que son texte est court.
- Anglais vérifié en direct ; formulations des autres langues reconnues par une expression large (statistiques/insights + publicités), à confirmer pendant les tests.

## 3.0.30 — 2026-12-10 — Pilotage automatisé pour les tests

**Demande :** laisser Claude conduire seul les tests dans toutes les langues.

- Nouvelle case dans « Réglages avancés » : « Autoriser le pilotage automatisé par Claude pendant 2 h ». Décochée par défaut ; une fois cochée, l'autorisation expire seule au bout de 2 h (heure d'expiration affichée). Traduite dans les 8 langues.
- Tant qu'elle est active, le script de la page accepte quelques commandes envoyées depuis l'onglet Facebook lui-même (`window.postMessage`) : état, diagnostic, lancement (« Page entière » ou « Une publication »), arrêt, « Passer cette publication », langue de l'interface. Les mêmes actions que la fenêtre, rien de plus.
- Garde-fou : plafond forcé entre 1 et 10 invitations par lancement piloté.
- Hors de cette fenêtre de 2 h, toute commande est refusée (`pilotage_desactive`).

## 3.0.29 — 2026-12-10 — Libellés Facebook vérifiés en direct, et arabe

**Demande :** tester chaque langue, puis ajouter l'arabe (drapeaux sur deux lignes de 4).

**Vérification en direct (lecture seule, Page « Ivre, ») :** la langue du compte a été passée successivement en anglais, espagnol, italien, allemand, portugais (Portugal), russe et arabe, puis remise en français. Dans chaque langue ont été relevés : boutons du fil (J'aime, commenter, vues), page Statistiques (barre « Voir qui a réagi », boutons de comptage, « 0 Réactions »), fenêtre des réactions (onglets, statut des lignes, Fermer). Aucun clic sur J'aime/Inviter/Suivre, aucune réaction de commentaire ouverte.

**Libellés corrigés (supposés en 3.0.28, faux en réalité) :**
- Italien : barre « Scopri chi ha aggiunto una reazione » ; onglets « …che hanno aggiunto la reazione Tutte » ; statut « Utente invitato ».
- Allemand : barre « Sieh dir an, wer darauf reagiert hat ».
- Russe : onglets « …человек, оставивших реакцию Все ».
- Anglais, espagnol et portugais : tous les libellés relevés étaient déjà reconnus.

**Arabe :**
- Interface complète (251 textes fixes, 50 messages variables) ; fenêtre et panneau affichés de droite à gauche (`dir="rtl"`, jamais appliqué à la page Facebook).
- Huitième drapeau (symbole « ع », l'arabe n'étant pas la langue d'un seul pays) : deux lignes de 4.
- Détection Facebook en arabe d'après les libellés relevés en direct ; les chiffres arabes orientaux (« ٠Reactions », « ٤ أشخاص ») sont ramenés à 0-9 avant toute lecture.
- En arabe, Facebook annonce « عرض ٠ من الأشخاص… » sur des onglets qui contiennent des réactions : un total annoncé nul est désormais ignoré (affichage seulement).
- Garde-fous vote/suppression/modification, restrictions et indices de commentaires étendus à l'arabe.

## 3.0.28 — 2026-12-10 — Italien, allemand, portugais et russe

**Demande :** ajouter l'italien, l'allemand, le russe, puis le portugais.

**Interface (7 langues : FR, EN, ES, IT, DE, PT, RU) :**
- Nouveau fichier `i18n-more.js` (chargé après `i18n.js`, dans le panneau Facebook et dans la fenêtre de l'extension) : 251 textes fixes et 50 messages variables par langue.
- `i18n.js` : fonction `register()` pour les langues supplémentaires ; langue par défaut déduite du navigateur (it, de, pt, ru reconnus).
- Fenêtre de l'extension : 7 drapeaux, sur deux lignes, sélection mémorisée comme avant.
- Libellé « En cours » du panneau traduit dans les 4 nouvelles langues.

**Reconnaissance de Facebook en IT / DE / PT / RU** (libellés **supposés**, jamais observés sur le vrai Facebook) : bouton Inviter et statut « invité », onglet « Toutes », bouton Fermer, barre « Voir qui a réagi », compteurs « Mi piace : 40 persone », icône des vues, bouton J'aime du fil, « 0 réaction » et total de la page Statistiques, restrictions de Facebook, barre d'action d'une publication, et surtout les garde-fous : jamais de clic sur une commande de vote, de suppression ou de modification dans ces langues. Le russe n'utilise pas `\b` (sans effet sur le cyrillique).

**Corrections au passage :**
- Espagnol : les textes contenant une apostrophe typographique (’) n'étaient jamais traduits (clés non normalisées). Corrigé.
- Phrase devenue fausse depuis la 3.0.26 : « Sondages exclus » → « Sondages inclus, sans jamais toucher au vote », dans les 7 langues.

**Tests (simulation) :** syntaxe OK (5 fichiers). Chaque détecteur Facebook vérifié dans les 7 langues (vues, « Voir qui a réagi », compteur de personnes, J'aime, « 0 réaction », Inviter, commande de vote interdite) + 9 contrôles négatifs (aucun faux positif). Fenêtre de l'extension et panneau : aucun texte non traduit dans les 6 langues étrangères. Drapeaux vérifiés à l'écran.

## 3.0.27 — 2026-12-10 — Réessai des anomalies ; plus de « Terminé » trompeur en bas du fil

**Rapport 3.0.26 :** positions 1 à 33 continues, 0 anomalie, 25 invitations confirmées sur 25 clics, onglet masqué jusqu'à 109 s sans pause. Ces deux changements sont des sécurités supplémentaires.

**Réessai des publications mises de côté :**
- Chaque publication comptée en anomalie (icône des vues introuvable, liste des réactions non ouverte, « 0 » non confirmé ou démenti par le fil, position introuvable) est notée.
- Arrivée en bas du fil, l'extension remonte jusqu'à chacune (ordre strict des positions) et la réessaie **une fois**. Rapport : `retry_start`, puis `post_start` avec la raison `reessai_fin_de_fil`.
- Réussie : son anomalie disparaît du compteur. Échouée de nouveau : l'anomalie reste.
- Seules les publications dont la position est connue peuvent être réessayées.

**Bas du fil :**
- Plus de « Parcours terminé » automatique après ~9 s sans chargement : une fin déclarée trop tôt (réseau lent, souci Facebook) passait pour un succès.
- Message à la place : « Publication la plus ancienne atteinte pour l'instant : n° N. Facebook ne charge rien de plus ancien : nouvel essai toutes les 10 s… ». Le parcours n'est jamais bloqué ni mis en pause pour ça, et repart seul dès que Facebook charge la suite (`feed_end_resumed`). Tu arrêtes quand tu veux.
- Rapport : `feed_end_wait` avec la dernière position atteinte.
- Les défilements en bas du fil ne comptent plus dans « Douze défilements consécutifs sans ouverture » (qui aurait mis en pause pendant l'attente).

**Traductions :** messages ajoutés en anglais et en espagnol. Corrigé aussi une erreur ancienne (depuis 3.0.20) : en espagnol, les deux premiers messages à motif (« · N anomalías », « Lista recorrida por completo ») provoquaient une erreur « PES[i] is not a function ».

**Tests :** syntaxe OK (4 fichiers). Mémoire des réessais : pas de doublon, un échec au réessai ne relance pas de second réessai. Traductions EN/ES des 4 nouveaux messages vérifiées. Le parcours complet (réessai réel, attente en bas du fil) n'a pas pu être simulé : à vérifier en direct.

## 3.0.26 — 2026-12-10 — Ordre strict des positions ; sondages traités

**Rapport 3.0.23** (fenêtre de 708 px de large, onglet masqué 56 s puis 59 s) : la fenêtre posée par-dessus Chrome ne met plus en pause (`tab_hidden` en phase « running », parcours poursuivi). Mais des publications ont été **sautées** : après la position 1 (enregistrée sans position), le parcours est passé directement à la 6 (positions 2 à 5 jamais mises en file, sans `position_gap` puisque la 1 n'avait pas de position), puis de la 6 à la 11 (`position_gap` 7 à 10). Le parcours ne regardait que les cartes affichées sous ses yeux, puis défilait vers le bas.

**Ordre strict des positions :**
- Aucune publication de position N n'est prise tant que les positions 1 à N-1 n'ont pas toutes été prises en charge (traitées, reconnues déjà vues, ou signalées).
- La position attendue est recherchée : recentrage de sa carte, ou défilement vers le haut si elle est au-dessus, jusqu'à 12 essais (~7 s).
- Trouvée mais non reconnue, avec sa propre barre d'action : reprise (`position_rescued`).
- Introuvable : **anomalie** `position_introuvable`, jamais un saut silencieux.
- La position d'une carte est aussi lue quand l'élément reconnu contient la carte (cas de la position 1 « null »).
- Les positions prises en charge sont conservées à travers Pause/Reprendre, remises à zéro à chaque nouvelle session.
- Vérifié en direct (lecture seule) : positions 1 à 30 toutes présentes dans la page et lues correctement.

**Sondages :** un sondage a aussi des réactions. Il n'est plus jamais ignoré : il est ouvert par l'icône des vues comme toute publication. Seules les commandes de vote elles-mêmes restent intouchables (cases, choix, « Voter », suppression d'option), au moment de chaque clic, y compris sur l'icône des vues. Vérifié en direct : l'icône des vues des 30 premières publications reste autorisée.

**Tests :** syntaxe OK (4 fichiers). Le parcours complet avec l'ordre strict n'a pas pu être simulé de bout en bout : à vérifier sur le prochain rapport (positions continues, aucun `position_gap`, aucun `position_introuvable`).

## 3.0.25 — 2026-12-10 — « 0 réaction » : contrôle strict, quitte à perdre un peu de temps

**Demande :** un outil infaillible, même au prix d'un contrôle plus lent. La 3.0.24 acceptait encore un « 0 » sur la seule page Statistiques quand le fil était illisible.

- Chaque publication est toujours ouverte (page Statistiques). « 0 Réactions » doit y rester affiché **2 s** sans barre « Voir qui a réagi » (0,6 s avant).
- **Retour sur le fil : contre-vérification obligatoire** pour chaque publication à 0. La carte est recentrée et son bouton J’aime relu, jusqu'à ~5 s.
- « 0 réaction » n'est retenu que si **deux sources indépendantes concordent** (Statistiques « 0 » + bouton J’aime vide, avant le clic ou au retour) et qu'**aucune lecture ne montre de nombre**.
- Sinon : anomalie visible, publication NON traitée, jamais un saut silencieux. `zero_dementi` si le fil montre un nombre, `zero_non_confirme` si le fil reste illisible.
- Coût : environ 1,5 à 2 s de plus par publication sans réaction.

**Tests :** syntaxe OK (4 fichiers). Table de décision vérifiée sur les 9 combinaisons fil avant / fil après : « 0 » seulement pour zéro/zéro, zéro/illisible et illisible/zéro.

## 3.0.24 — 2026-12-10 — « 0 réaction » exige désormais deux preuves concordantes

**Question :** la publication 1 a-t-elle été sautée ? Vérifié en direct (lecture seule) : non, elle a bien 0 réaction (comme la 3) ; la publication 2 en a 9, exactement les 9 réactions analysées du rapport. Mais la conclusion « 0 réaction » ne reposait que sur une seule lecture : le texte « 0 Réactions » de la page Statistiques. Ce n'était pas infaillible.

**Seconde preuve, indépendante :** relevé en direct sur 27 publications du fil, sans erreur : le bouton « Réagir avec J’aime à la publication de … » d'une carte affichée porte le nombre de réactions dans son texte (« 9 », « 132 », « 1,2 K ») et un texte vide quand il n'y en a aucune. Une carte vidée par Facebook n'a plus ce bouton (« inconnu »).

- Lu juste avant le clic sur les vues (carte affichée), puis relu au retour sur le fil.
- **Fil « 0 » + Statistiques « 0 »** : conclusion « 0 réaction » aussi rapide qu'avant (0,6 s).
- **Fil illisible** : « 0 Réactions » doit rester affiché 4 s, puis contre-vérification au retour sur le fil (jusqu'à ~2 s).
- **Fil avec un nombre + Statistiques « 0 »** : jamais de conclusion « 0 ». L'extension attend la barre « Voir qui a réagi » jusqu'au bout du délai ; sinon la publication est comptée en **anomalie** (`zero_contradictoire`), jamais passée en silence.
- **Statistiques « 0 » mais fil avec un nombre au retour** : anomalie `zero_dementi`, publication non traitée et signalée.
- L'événement `no_reactions` du rapport indique désormais `fil_avant` / `fil_apres`.

**Tests :** syntaxe OK (content.js, i18n.js, popup.js, background.js). Fixtures FR/EN/ES (simulations : libellés EN/ES supposés, non observés) : 0 → « zero », 9 / 12 / 5 / « 1,2 K » → « positif », carte vidée → « inconnu », J’aime d'un commentaire ignoré.

## 3.0.23 — 2026-12-10 — Plus de pause quand une autre fenêtre recouvre Chrome

**Rapport de la 3.0.22 :** positions 1 à 31 sans aucun trou (la position 17, texte sur fond coloré, est bien traitée), 100 invitations confirmées, 0 anomalie. Mais une fenêtre (Claude) posée par-dessus Chrome a mis le parcours en pause pendant la publication 1 : les deux événements `tab_hidden` (32 s puis 13 s) indiquent la phase « paused ».

**Cause :** quand une autre fenêtre recouvre entièrement Chrome, Windows signale la page comme masquée ; Facebook n'y affiche plus rien de neuf et une étape de la publication échoue. Toute erreur devenait une « pause de sécurité », et sa cause n'était pas inscrite dans le rapport.

**Corrections :**
- Chaque pause de sécurité est journalisée (`safety_pause`) avec sa raison et l'état de la page (masquée ou visible).
- Si l'échec survient page masquée (ou dans les 6 s qui suivent son retour), le parcours **n'est pas mis en pause** : il affiche « Page masquée par une autre fenêtre : reprise automatique… » et reprend seul, sur la même publication, dès que la page est de nouveau visible (3 fois au plus par publication).
- Les vraies alertes restent des pauses : limitation Facebook, trois clics sans confirmation, fenêtre Facebook étrangère, changement de Page, trop d'itérations.

## 3.0.22 — 2026-12-10 — Publication texte sur fond coloré sautée ; filet de sécurité « trous de positions »

**Rapport de la 3.0.21 :** aucune anomalie, 100 invitations confirmées, 2 045 réactions analysées, la position 5 traitée une seule fois, et le parcours a continué pendant 178 s d'onglet en arrière-plan. Mais les positions mises en file vont de 1 à 16 puis de 18 à 31 : **la position 17 n'a jamais été prise en charge, sans aucune trace**.

**Cause (preuve en direct, lecture seule) :** la position 17 (« Ivre, si tu bois pas un p'tit coup avec moi… », 11 réactions, 3 702 vues) est une publication **texte sur fond coloré** : ni bloc message, ni lien de publication, ni `<time>`. Son score de reconnaissance était de 3 (seuil 4) : elle n'était jamais collectée.

**Corrections :**
- Une carte du fil `[aria-posinset]` portant sa propre barre d'action compte désormais comme publication (+2) : la position 17 passe à 5. Les cartes vides (virtualisées ou en chargement) restent à 0 et ne sont pas collectées.
- Identité de repli pour ces publications sans lien : position + texte de la carte sans chiffres ni bruit « Facebook Facebook… ». Vérifiée en direct : identique après reconstruction de la carte, donc pas de boucle.
- **Filet de sécurité « zéro publication sautée » :** toute carte du fil affichée, avec sa barre d'action, située avant la dernière position traitée et jamais mise en file, est reprise en priorité (`position_rescued` dans le rapport). Tout trou de positions est aussi noté (`position_gap`).

## 3.0.21 — 2026-12-10 — Boucle sur une publication texte (régression de la 3.0.18)

**Rapport de la 3.0.20 (récupéré via `parcours_precedent`) :** après 4 publications, celle en position 5 (« Ivre, mon pseudo MSN en 2002… », première publication sans image ni vidéo) a été mise en file **46 fois**, avec une clé différente à chaque passage (49 « publications finies », 3 209 réactions analysées en boucle), jusqu'à l'arrêt.

**Cause (preuve en direct, lecture seule) :** cette publication texte n'a aucun lien propre ni `<time>` ; son seul permalien est l'horodatage d'un de ses commentaires (`/posts/<id>?comment_id=…`). La 3.0.18 a exclu ces liens (correction de l'anomalie e6215ddb) : la publication n'avait plus de clé stable, recevait une clé provisoire liée à la carte, et la carte étant reconstruite à chaque retour au fil, elle était reprise comme nouvelle.

**Corrections :**
- Le permalien tiré de l'horodatage d'un commentaire (`/posts/<id>?comment_id=…`) redevient une clé valable, mais seulement en dernier recours, après les liens propres de la publication.
- Chaque publication prise en charge mémorise **toutes** ses identités : liens propres, permalien via ses commentaires, et texte du message à sa position dans le fil. Elle n'est jamais reprise si l'une d'elles est déjà connue, même si sa clé principale change (lien photo chargé en différé, carte reconstruite).
- Garde-fous contre les sauts à tort : un lien de publication simplement cité dans un commentaire n'est pas une identité ; un même texte à une autre position reste une autre publication.

**Vérifications :** en direct sur 42 publications du fil, chacune a une identité par lien, aucune n'en partage avec une autre, et la position 5 a désormais une clé `url:` stable. En page de test : la carte reconstruite de la position 5 n'est plus reprise ; la publication 13 (photo puis commentaires) non plus ; une autre publication, ou le même texte à une autre position, n'est pas sautée.

## 3.0.20 — 2026-12-10 — Détails repliables dans le panneau, rapport conservé après rechargement, tests FR/EN/ES

**Retour de test de la 3.0.19 :** un premier parcours, lancé juste après le chargement de la nouvelle version, a fait défiler le fil sans rien ouvrir ; après rechargement de la page, tout a fonctionné (12 publications, 581 réactions analysées, 0 anomalie). Le rapport copié ensuite était vide (parcours remis à zéro par le rechargement), si bien que la cause n'a pas pu être établie.

- **Rapport conservé :** le rapport du parcours en cours est enregistré dans le stockage local de l'extension. Après un rechargement, « Rapport » et « Copier le diagnostic » le joignent sous `parcours_precedent`.
- **Journal plus précis :** chaque publication mise en file est notée (`post_start`, avec sa position dans le fil et le type de clé). Le journal passe de 150 à 300 événements.
- **Panneau flottant :** « Détails » est un volet repliable, fermé par défaut ; s'il y a des anomalies, leur nombre s'affiche sur le titre du volet.
- **Tests simulés en français, anglais et espagnol** (structures reproduites d'après la page Facebook réelle observée en français ; les libellés anglais et espagnols de Facebook sont supposés, non observés) : bouton des vues, barre « Voir qui a réagi », total et « 0 réaction » de la page Statistiques, onglet « Toutes », total annoncé, boutons Inviter / Fermer, statut « Invité(e) », clé de publication, vrai sondage. Aucun faux positif : sondage ou « 0 réaction » dans un commentaire, « 10 réactions ». Panneau vérifié dans les trois langues.

## 3.0.19 — 2026-12-10 — Progression par publication, libellés plus clairs

**Rapport du test de la 3.0.18 :** 19 publications terminées, 2 sans réaction, 0 anomalie, 0 sondage, 1 078 réactions analysées. Plus de publication reprise en double.

- Le bouton « Suivant » devient **« Passer cette publication »**.
- « Personnes vues » devient **« Réactions analysées »** partout : une même personne peut réagir à plusieurs publications, et l'extension ne relève aucune identité.
- **Progression de l'analyse :** « En cours » affiche réactions analysées / nombre de réactions de la publication, avec une petite jauge ; « Total session » affiche le cumul analysé / total attendu. Le nombre affiché par Facebook (fenêtre des réactions ou page Statistiques) ne sert que de repère pendant l'analyse ; il n'est jamais inférieur au nombre analysé et, à la fin de chaque publication, seule la valeur réellement analysée est ajoutée au cumul.
- Popup : les statistiques détaillées sont dans un volet **Détails** repliable (fermé par défaut).

## 3.0.18 — 2026-12-10 — Publication reprise en double, onglet en arrière-plan, réactions vues uniquement ; panneau et popup

**Rapport du test de la 3.0.17 :** « They're the same picture » et « Ivres, vous êtes tous d'extrême droite » sont désormais traitées jusqu'au bout (plus de faux sondage ni de faux « Terminé »). Une anomalie restait : `e6215ddb`, « Icône des vues introuvable ».

**Anomalie e6215ddb (preuve en direct, lecture seule) :** `e6215ddb` est la seconde clé de la publication n°13 (« extrême droite »), pourtant déjà terminée sous la clé `46986f5f`. Son lien photo (`/photo?fbid=…`) n'est rendu qu'une fois l'image chargée ; avant cela, le premier lien reconnu était l'horodatage d'un **commentaire** (`/posts/…?comment_id=…`). La publication était donc reprise comme nouvelle, puis échouait.
- Les liens situés dans un commentaire, ou portant `comment_id` / `reply_comment_id`, ne servent plus jamais de clé (vérifié en direct sur les publications 1, 2, 12, 13, 14 et 16 : clés inchangées ; sans lien photo, plus aucune clé de commentaire).
- Une carte du fil garde sa première clé pendant la session, tant qu'elle reste à la même position du fil.

**Changement d'onglet :** aucun code de l'extension ne met en pause sur un changement d'onglet. En revanche, Chrome bride les minuteries d'un onglet masqué (une par seconde, puis une par minute après 5 min) et n'affiche plus rien de neuf, ce qui figeait le parcours.
- Pendant que l'onglet est masqué, chaque attente est aussi confiée au service worker de l'extension (`background.js`, non bridé).
- Les délais d'échec (14 s fil, 35 s Statistiques) ne décomptent pas le temps passé en arrière-plan, et aucune « fin de liste » ni « fin du fil » n'est conclue tant que l'onglet est masqué : le parcours continue ce qu'il peut, et termine proprement au retour.
- Le rapport note chaque passage en arrière-plan (`tab_hidden`, durée) et le total `arriere_plan_s`.

**Réactions : uniquement celles vues par l'extension.** Le total affiché par Facebook n'est plus comparé ni affiché : l'écart (profil bloqué, compte supprimé…) n'est pas une défaillance. La réouverture de la liste de la 3.0.16 est retirée (elle a reconfirmé 131/132 et 145/146). Le rapport garde seulement, pour information, `listes_plus_courtes_que_le_total_facebook`.

**Panneau flottant :** « Total session » avec « en cours » sur une ligne dédiée (taille fixe) ; « En cours » dans le cadre Réactions ; chiffres des Détails tous alignés (bouton Rapport avant le chiffre des anomalies).

**Popup :** bouton « Copier le diagnostic de la session » vert foncé, bien visible, suivi de tous les indicateurs mesurés, regroupés par type (Invitations, Publications, Réactions, Anomalies et contrôles).

## 3.0.17 — 2026-12-10 — Faux « sondage » et faux « Parcours terminé » après la relance de la liste ; panneau réorganisé

**Rapport du test de la 3.0.16 :** sur la publication « They're the same picture » (132 réactions), la liste est rouverte à cause d'un écart (131 vues / 132 annoncées) ; 150 ms plus tard, cette même publication est « ignorée par sécurité (sondage) », puis sept relevés du fil à 0 publication mènent à « Parcours terminé »… alors que l'onglet est resté sur la page Statistiques (la publication suivante, « Ivres, vous êtes tous d'extrême droite », n'a jamais été traitée).

**Cause :** à l'arrivée sur la page Statistiques, la barre de réaction de cette publication n'était pas encore affichée ; la « publication » mémorisée était donc la page entière (`document.body`). Au tour de boucle suivant — provoqué par la relance de la liste (ou, déjà avant, par Pause → Reprendre sur cette page) — le contrôle de sondage examinait cette page entière, y voyait les graphiques d'audience (« 96,0 % », barres de progression) et concluait à un sondage. La publication était abandonnée sans revenir au fil, et le parcours cherchait ensuite des publications… sur la page Statistiques.

**Corrections :**
- Le contrôle de sondage en début de tour, sur une page Statistiques, utilise la portée recalculée de la publication et n'examine **jamais** la page entière (le bouton de réaction applique déjà ce contrôle sur la vraie portée). S'il détecte un vrai sondage, l'extension revient d'abord au fil.
- Déjà sur la page Statistiques (relance, reprise) : la portée est recalculée sur place ; l'extension ne tente plus jamais de rouvrir la publication depuis une carte du fil, ce qui écrasait le chemin de retour.
- Filet de sécurité : s'il n'y a plus de publication en cours alors que l'onglet est encore sur une page ouverte par l'extension, elle revient au fil avant de chercher la suivante (noté `detour_return` dans le rapport). Un « Parcours terminé » ne peut plus être déclaré depuis une page Statistiques.

**Panneau, réorganisé comme demandé :**
- En haut, une seule mention **Invitations envoyées** (nombre confirmé à l'écran) avec sa jauge vers le maximum fixé.
- Deux cadres côte à côte : **Publications** (passées manuellement, total pour la session) et **Réactions** (publication en cours, total pour la session).
- En bas, **Détails** : publications sans réaction (0 J'aime), anomalies avec le bouton Rapport, ignorées par sécurité (sondages), et la liste des publications passées manuellement avec leurs liens. Les autres compteurs (publications finies, fenêtres ouvertes, non ouvertes, indices non reconnus, sans indice, recontrôles) ne sont plus affichés ; ils restent dans le rapport.

## 3.0.16 — 2026-12-10 — Un commentaire « c'est un sondage ? » bloquait une publication ; relance de la liste en cas d'écart ; panneau plus clair

**Anomalie du rapport (publication `46986f5f`, déjà en échec en 3.0.12) — cause trouvée et prouvée en direct :** il s'agit de la publication « Ivres, vous êtes tous d'extrême droite. » (146 réactions, 68 commentaires). Sur sa page Statistiques, la barre « Voir qui a réagi » apparaît dès 1,2 s, mais l'extension attendait 35 s sans la trouver. La portée de la publication y contient aussi ses commentaires, et l'un d'eux dit « c'est un sondage ? » : `isPollPost()` voyait le mot « sondage » et classait la publication comme sondage (aucune case de vote, aucun pourcentage), ce qui interdisait toute recherche du bouton de réaction. Le même piège pouvait aussi faire « ignorer par sécurité » sur le fil une publication dont un commentaire visible parle de sondage ou de vote.

**Correction :** la détection de sondage n'analyse plus que le contenu propre de la publication — les commentaires et réponses (`[role="article"]` imbriqués) sont exclus du texte, des boutons et des cases examinés. Garde-fou : un bloc portant le corps de la publication n'est jamais exclu. Vérifié en direct avec le code exact : sur cette page Statistiques, plus de faux sondage (corps conservé, 10 éléments exclus, tous « Commentaire de… ») ; sur les 14 premières publications du fil, seuls des « Commentaire de… »/« Réponse de… » sont exclus et le texte de chaque publication est toujours conservé.

**Écart entre réactions vues et annoncées :** au lieu d'attendre ~16 s que Facebook complète la liste, l'extension ferme la liste des réactions et la rouvre une fois sur la même page Statistiques (Facebook la renvoie alors en entier), puis recompte ; les personnes déjà invitées ne sont pas recliquées. Si l'écart persiste à la seconde lecture, il est accepté et noté comme avant. Un vrai rechargement de la page n'est pas utilisé : il effacerait l'état du parcours en cours. Chaque relance est notée dans le rapport (`list_recount`).

**Parcours qui défilait sans reconnaître aucune publication** (rapport sans événement) : chaque défilement d'amorçage ajoute désormais au rapport un relevé anonyme (`bootstrap_scan` : nombre de cartes de publication présentes/visibles/reconnues, état de la page, position), pour diagnostiquer ce cas s'il se reproduit.

**Panneau, demandé explicitement :**
- En haut : **Publications parcourues** (X / N (en cours)), **Passées manuellement**, **Réactions de la publication en cours** (vues / total annoncé) et **Réactions de la session** (vues / total annoncé).
- « Confirmées » devient **Invitations envoyées** (invitations dont le bouton est passé à « Invité(e) » à l'écran) ; la case « Clics envoyés », redondante avec la jauge, est retirée (un clic non confirmé reste compté dans Anomalies).
- La jauge « Plafond d'invitations » devient **Invitations envoyées / maximum fixé** (« 29 / 100 max · 29 % »).
- En bas : uniquement le volet **Détails**.

## 3.0.15 — 2026-12-10 — Bas du panneau : publications X/N, réactions vues, liens des publications passées, volet Détails

**Constat du test précédent :** le diagnostic envoyé indiquait `"version": "3.0.12"`. Chrome chargeait en réalité le dossier `tqidrlabs-reaction-inviter-3.0.12` de l'historique des versions, et non la copie modifiée : les 3.0.13/3.0.14 n'avaient donc jamais tourné. Les trois « non ouvertes » du rapport (« pictogramme plus identifiable ») sont exactement les publications à 0 réaction attendues 35 s, cas corrigé en 3.0.13. À partir de cette version, chaque version est livrée dans son propre dossier de l'historique (`tqidrlabs-reaction-inviter-3.0.15`), à charger dans Chrome.

**Nouveau bas du panneau (mode Page entière), demandé explicitement :**
- **Publications parcourues** : « 6 / 7 (en cours) » pendant l'examen d'une publication, « 7 / 7 » une fois terminée. Le total compte toute publication conclue (finie, sans réaction, passée manuellement, non ouverte, sondage ignoré).
- **Réactions vues** : cumul des personnes vues en faisant défiler les listes de réactions (mis à jour en direct), comparé au total annoncé par Facebook (onglet « Toutes » de la fenêtre, sinon le total « NRéactions » lu sur la page Statistiques). Une reprise sur la même liste n'est jamais comptée deux fois.
- **Passées manuellement** : nombre de publications abandonnées avec « Suivant ».
- **Volet « Détails »** (repliable) : publications finies, dont sans réaction, fenêtres ouvertes, non ouvertes (anomalies), ignorées par sécurité, indices visibles non reconnus, sans indice détecté, recontrôles — et la **liste des publications passées manuellement**, chacune avec son lien cliquable (nouvel onglet) et le début de son texte. Ces liens restent dans le panneau pour la session : ils ne sont ni enregistrés ni ajoutés au rapport anonymisé.

**Vérifié en direct sur la Page (lecture seule, code exact) :** lien et début de texte retrouvés pour les 10 premières publications (liens `photo?fbid=` ou `/posts/`) ; sur une page Statistiques, le total lu (10) correspond à la barre de réactions (7 J'aime + 3 Haha) et au compteur du fil, affiché ~1 s après l'arrivée — d'où une seconde lecture au moment d'ouvrir la liste.

## 3.0.14 — 2026-12-10 — Panneau : « Sans réaction » distinct des « Anomalies », bouton Rapport, version affichée

**Retour du test de la 3.0.13 :** deux publications à 0 J'aime ont encore provoqué une longue attente immobile sur la page Statistiques, puis ont été comptées dans « À revoir : 2 ». Or, en 3.0.13, une publication à 0 réaction ne peut pas arriver dans ce compteur (elle est terminée normalement dès que « 0 Réactions » est lu, comportement vérifié en direct sur la Page). Ce symptôme est exactement celui de la 3.0.12 : l'ancien script tournait très probablement encore (onglet Facebook non actualisé après le rechargement de l'extension, ou autre dossier chargé). Le panneau n'affichant pas la version, impossible de le vérifier — d'où l'ajout ci-dessous.

- **Version affichée dans le panneau** (« Mode Page entière · v3.0.14 ») : permet de vérifier d'un coup d'œil que la bonne version tourne sur l'onglet.
- **Nouveau compteur « Sans réaction (0 J'aime) »** (panneau et popup) : publications vérifiées sans aucune réaction, donc personne à inviter. Présenté comme une information neutre, pas comme un problème.
- **« À revoir » devient « Anomalies »**, avec une définition explicite (clics sans confirmation visuelle, publications impossibles à ouvrir, réactions restées inaccessibles). Il compte désormais aussi les publications dont la page Statistiques n'a pas pu être ouverte (auparavant absentes de ce total). Une publication à 0 réaction n'y figure jamais.
- **Bouton « Rapport »** directement dans la case Anomalies : télécharge le diagnostic anonymisé de la session (fichier `tqidr-diagnostic-….json`, même contenu que « Copier le diagnostic » de la popup) et le copie aussi dans le presse-papiers quand c'est possible.
- Le rapport inclut maintenant `sans_reaction`, `anomalies`, `inaccessible` et `zero_reactions` ; le bilan de fin de parcours les mentionne aussi.

## 3.0.13 — 2026-12-10 — Publications à 0 réaction terminées en ~1,5 s au lieu de 35 s ; bouton « Suivant » qui ne casse plus le parcours

**Délais d'ouverture.** Les 14 s (icône des vues sur le fil) et 35 s (barre de réaction sur la page Statistiques) n'étaient pas des pauses fixes mais des plafonds d'attente, consommés en entier seulement quand l'élément n'apparaît jamais. Le cas le plus fréquent : une publication à **0 réaction**, dont la page Statistiques affiche « 0 Réactions » mais n'aura jamais de barre « Voir qui a réagi ». Elle épuisait les 35 s, était comptée comme échec, et trois d'affilée déclenchaient une pause de sécurité.

- **Détection de « 0 Réactions »** (`zeroReactionsShown()`, lecture seule) : si ce compteur est lu deux fois à ≥ 0,6 s d'écart sans barre de réaction, la publication est terminée normalement (retour au fil, marquée vérifiée, aucun clic, ne compte plus comme échec). Ignore les commentaires (`role="article"`), fenêtres et menus.
- **Sondage toutes les 150 ms** (au lieu de 350/400 ms) dans les deux attentes : le clic part dès l'apparition de l'élément. Les plafonds de 14 s et 35 s sont **conservés**, pour ne pas réintroduire les faux échecs corrigés en 3.0.5–3.0.8.

**Testé en direct sur la vraie Page, avec le code exact de cette version** (navigation vers les Statistiques uniquement ; aucun clic J'aime/Inviter/Suivre, aucune réaction de commentaire ouverte) :
- Publication à 0 réaction (965 vues) : « 0Réactions » détecté **0,9 s** après le clic, puis en continu ; aucune barre — fin prévue à ~1,5 s au lieu de 35 s.
- Publication à 1 réaction : barre à 6,5 s ; publication à 132 réactions : compteur à 1,1 s, barre à 1,4 s — **jamais** de faux « 0 » pendant le chargement.
- Coût d'un appel : ≤ 0,5 ms.
- Découverte faite pendant ce test : sur la page réelle, le nombre et le libellé « Réaction » sont dans deux branches qui ne se rejoignent qu'au 4e ancêtre (`textContent` « 1Réaction ») ; la remontée a été portée à 8 niveaux en conséquence (une première version limitée à 2 niveaux n'aurait jamais rien détecté).

**Bouton « Suivant » — quatre cas où il cassait le parcours :**
- Clic pendant un défilement du fil (amorçage ou recherche de publications plus anciennes) : le parcours s'arrêtait silencieusement. Il continue désormais.
- Clic pendant le retour au fil d'une publication sans fenêtre de réactions : même arrêt silencieux, corrigé.
- Clic juste après la navigation vers la page Statistiques : l'extension « oubliait » qu'il fallait revenir au fil et restait sur les Statistiques (pause « La Page a changé »). Le retour est maintenant conservé.
- Retour au fil interrompu puis relancé : un second `history.back()` pouvait faire quitter la Page. Un seul retour est désormais émis par ouverture.

## 3.0.12 — 2026-12-10 — Blocs de Page (photo de couverture, pied de page légal) et commentaires pris pour des publications : source des longues immobilisations

**Diagnostic transmis par l'utilisateur, décortiqué en direct sur la vraie Page** : deux publications consécutives échouaient avec « Icône des vues introuvable », chacune après avoir épuisé le plein délai de patience (~14 s). Le relevé de bas de page de la première ne contenait qu'un seul élément : le bouton « Changer la photo de couverture » — ce n'était pas une publication, mais le bloc d'en-tête de la Page (photo de couverture). Celui de la seconde ne contenait que des liens « Publicités », « Cookies », « Confidentialité », « Conditions générales », une grille de miniatures « Toutes les photos » et une adresse — le pied de page légal / bloc Informations de la Page, pas davantage une publication. En testant en direct le code exact de `nearestPostShell()`/`collectPosts()`, la cause est confirmée : l'élargissement du lien reconnu comme « lien de publication » en 3.0.10 (`fbid=`, `/photo`, nécessaire pour les publications Booster) fait aussi remonter, via ces mêmes motifs présents dans la photo de couverture et la grille de photos du pied de page, des conteneurs structurels de la Page jusqu'au score minimal — qui entraient alors dans la file de traitement et consommaient inutilement tout le délai de patience avant d'échouer. Le même test en direct a aussi révélé un second cas, plus ancien et non lié à 3.0.10 : un commentaire (« Voir plus de commentaires … ») pouvait être choisi comme publication à part entière par le même mécanisme de repli, alors que la Page identifie pourtant chaque VRAIE publication par un attribut `aria-posinset` propre — jamais les commentaires.

**Correction :** `nearestPostShell()` donne maintenant systématiquement la priorité à la carte `[aria-posinset]` englobante dès qu'elle existe, avant tout autre repli — un commentaire ou tout autre sous-bloc qu'elle contient ne peut donc plus être choisi à sa place. Le repli générique (utilisé en l'absence d'`aria-posinset`) exige en plus désormais la preuve textuelle d'une vraie barre d'action (« commenter »/« partager »), comme c'était déjà le cas pour les sous-blocs de publication (3.0.11) — ce qui écarte la photo de couverture et le pied de page légal, qui n'en contiennent aucune trace. Au passage, cette même preuve textuelle (`hasOwnEngagementBar`) ne doit plus exiger le mot « j'aime » : un test en direct sur une vraie publication entièrement rendue a montré que ce mot n'apparaît que dans l'attribut `aria-label` du bouton de réaction, jamais dans son texte visible — l'exiger rejetait donc aussi, à tort, de VRAIES publications. Revérifié en direct sur la Page : les deux blocs structurels et les deux commentaires précédemment remontés disparaissent de `collectPosts()`, tandis que toutes les vraies publications testées (avec ou sans icône de vues déjà visible) restent correctement détectées.

## 3.0.11 — 2026-12-10 — La publication entière disparaissait au profit d'un sous-bloc sans barre d'action

**Testé cette fois en exécutant le vrai code de l'extension, mot pour mot, en direct sur la Page** (pas une réimplémentation) : la publication « RUN X » reste introuvable même après la 3.0.10. En instrumentant `collectPosts()` tel quel, la cause apparaît clairement : le bloc d'aperçu du lien partagé (image + titre, sans bouton J'aime/Commenter/Partager propre) obtient un score de 5-6 via les seuls critères lien + aperçu/horodatage + image. `collectPosts()` interprète ce score comme la preuve d'une publication indépendante nichée à l'intérieur, et lui préfère ce sous-bloc à la carte complète — qui porte pourtant la VRAIE barre d'action. La publication entière était donc exclue au profit d'un sous-bloc totalement inexploitable (relevé de bas de page vide, 3.0.9/3.0.10).

**Correction :** un sous-bloc n'est plus considéré comme une publication indépendante sur la seule foi d'un score élevé ; il doit désormais, comme un commentaire (`role="article"`), posséder sa PROPRE preuve textuelle d'une barre d'action (« commenter »/« partager » ET « j'aime » visibles). Revérifié en direct avec le code exact : `collectPosts()` inclut maintenant la publication, `findPostStatsOpener` y retrouve le bouton des vues (« 1 119 vues »), le clic navigue réellement vers la page Statistiques, et la barre de réaction y est retrouvée avec succès (« J'aime : 1 personne ») — confirmé jusqu'au bout, sans avoir eu besoin d'envoyer d'invitation réelle pour le prouver.

## 3.0.10 — 2026-12-09 — Une publication Booster sans lien « /posts/ » n'était jamais reconnue comme une publication

**Trouvé en inspectant en direct la publication (sponsorisée « Booster ») systématiquement zappée :** elle ne contient, nulle part dans sa carte, aucun lien `/posts/`, `story_fbid=`, `story.php` ni `permalink.php` — seul un lien vers une PHOTO (`…/photo/?fbid=…`) l'identifie. Or `extractPostKey()` accepte déjà ce type de lien pour fabriquer la clé stable de la publication (c'est ainsi qu'elle était suivie d'une session à l'autre), mais `postIndicators()` — qui calcule le score décidant si un élément « ressemble à une publication » — ne le reconnaissait pas. Résultat vérifié en direct : cette publication n'obtenait qu'un score de 3 sur un seuil minimal de 4, et `likelyPost()` la rejetait purement et simplement. Elle restait donc invisible du parcours (jamais ouverte, jamais même candidate), quel que soit le temps d'attente — ce qui explique pourquoi les corrections de patience des versions précédentes n'y changaient rien.

**Correction :** le motif de lien reconnu comme « lien de publication » est élargi (`fbid=`, `/photo`) pour couvrir aussi ce cas, en cohérence avec ce qu'`extractPostKey()` acceptait déjà. Vérifié en direct : le score de cette publication passe de 3 à 6, et `likelyPost()` la reconnaît désormais correctement.

## 3.0.9 — 2026-12-09 — Une publication (lien d'actualité) toujours zappée : la carte était vidée sans être détachée, + Suivant plus rapide

**Une publication précise (un partage de lien d'actualité) était systématiquement zappée**, avec un relevé de bas de page totalement VIDE dans le diagnostic (aucun bouton J'aime/Commenter/Partager trouvé, pas seulement l'icône des vues). Vérifié en direct : au moment même du relevé, cette même publication, inspectée fraîchement, affichait pourtant normalement son bouton de vues et tous ses boutons d'action. La cause : `openPostAway` ne résolvait la carte de la publication qu'UNE SEULE FOIS, au tout début, puis réutilisait cette même référence pendant toute l'attente (jusqu'à ~14 s depuis la 3.0.8). Facebook peut virtualiser une carte éloignée — vider tout son contenu — SANS la détacher du DOM ; `isConnected` restait donc vrai en apparence, mais la carte était vide.

**Correction :** la carte est maintenant résolue à nouveau à chaque recentrage (toutes les 4 tentatives), en préférant une correspondance fraîche par clé stable (celle que Facebook affiche réellement) à l'ancienne référence, avec cette dernière seulement en repli. Même principe que la correction 3.0.7 sur la portée des réactions, appliqué ici à la carte elle-même.

**Bouton « Suivant » trop lent :** une fois la publication en cours effectivement abandonnée, l'étape de retour depuis la page Statistiques attendait encore la restauration précise de la position de défilement (jusqu'à ~1,8 s supplémentaire) — inutile pour un abandon volontaire, puisque le parcours défile de toute façon pour retrouver la publication suivante. Cette étape est désormais sautée (un seul essai, sans attendre) lors d'un passage manuel via « Suivant ».

## 3.0.8 — 2026-12-09 — Icône des vues : un problème de patience, pas de sélecteur ; + bouton « Suivant »

**« Icône des vues introuvable » sur certaines publications :** vérifié en direct, publication par publication, que le bouton des vues existait bel et bien sur les publications mises en cause (ex. « 6 905 vues » retrouvé par une recherche manuelle, sans clic, directement dans le DOM), avec le même sélecteur que celui déjà utilisé par l'extension. Le vrai problème n'était donc pas un sélecteur manquant, mais la patience : pour une publication qui vient tout juste d'être amenée dans la zone visible (en particulier plus bas dans le fil, jamais encore affichée), Facebook peut mettre plusieurs secondes à faire apparaître son compteur de vues — le budget d'environ 1,7 s (depuis la 3.0.5) était largement insuffisant.

**Correction :** le budget d'attente de l'icône des vues sur le fil est aligné sur celui déjà utilisé pour la page Statistiques (jusqu'à ~14 s au lieu de ~1,7 s), avec un recentrage périodique de la publication. Toutes les publications devraient désormais pouvoir être ouvertes, y compris celles plus bas dans le fil.

**Nouveau bouton « Suivant » (demandé explicitement) :** un bouton « Suivant », placé au-dessus de « Reprendre »/« Arrêter », abandonne immédiatement la publication en cours (sans la terminer, sans la compter comme invitée) et passe à la suivante. Utile pour vérifier que le parcours passe bien de publication en publication pendant un test, et pour sauter volontairement une publication déjà recontrôlée récemment. N'arrête ni ne met en pause le reste du parcours. Un compteur « passée(s) manuellement » a été ajouté aux indicateurs détaillés du mode Page entière.

## 3.0.7 — 2026-12-09 — La portée « propre » n'était calculée qu'une fois, trop tôt

**Trouvé en rejouant en direct, seconde après seconde, le scénario exact d'une publication qui échouait toujours (lecture seule, aucun clic de réaction) :** la correction de la 3.0.6 (calculer une portée sans les graphiques d'audience) n'était appliquée qu'UNE SEULE FOIS, juste après la navigation — avant que « Voir qui a réagi » ait eu le temps d'apparaître. Tant qu'aucune barre de réaction n'existe encore, la fonction retombe sur tout le document (repli nécessaire), et ce repli restait figé pendant toute la suite de l'attente : son bug (détection de sondage déclenchée à tort par les graphiques) revenait donc exactement comme avant la 3.0.6, pour toute publication dont la page mettait plus de quelques secondes à afficher le bloc de réactions.

**Correction :** la portée est maintenant recalculée à chaque nouvelle tentative, pas une seule fois au départ. Dès que la barre de réaction apparaît réellement, une portée propre est retrouvée et utilisée. Le budget d'attente est aussi porté à ~35 secondes (mesuré en direct : le simple texte « 0 Réactions » a mis jusqu'à 32 s à s'afficher sur une publication très commentée).

Vérifié en direct sur deux publications : une avec 65 réactions (la barre apparaît en ~4 s, cliquée avec succès) et une à 0 réaction (aucune barre n'apparaît jamais, ce qui est normal et désormais correctement géré sans se bloquer sur une fausse détection de sondage entre-temps).

## 3.0.6 — 2026-12-09 — Le vrai bug : la détection de sondage se déclenchait à tort sur toute la page

**La cause réelle, trouvée en lisant le DOM en direct (sans aucun clic sur un bouton de réaction) :** depuis la 3.0.4, la « publication » passée au reste du code sur la page Statistiques était tout le document (`document.body`), pour que la recherche de « Voir qui a réagi » fonctionne quelle que soit sa position exacte. Mais `isPollPost()` — la protection qui évite de cliquer sur un sondage — analyse aussi tout le texte et les éléments de cette « publication ». Or la page Statistiques affiche ses propres graphiques d'audience (répartition âge/genre, pays, etc.), qui utilisent des barres de progression et une dizaine de pourcentages : exactement la signature qu'`isPollPost()` cherche pour repérer un sondage. Résultat : `isPollPost(document.body)` répondait TOUJOURS « oui, c'est un sondage », et la recherche du bouton de réaction s'arrêtait avant même de commencer — quelle que soit la durée d'attente (d'où le blocage persistant malgré le budget de 16 s ajouté en 3.0.5, et la publication restant visible sans qu'aucun clic ne soit tenté).

**Correction :** on localise d'abord la barre « Voir qui a réagi » propre à la publication (jamais celle, différente, d'un commentaire), puis on ne remonte que jusqu'au premier conteneur qui ne contient plus aucun graphique d'audience. C'est ce conteneur — et non plus tout le document — qui sert de « publication » pour la suite (`isPollPost` compris). Vérifié en direct : la détection de sondage renvoie maintenant correctement « non », et le bouton de réaction est retrouvé.

**Autre amélioration demandée :** le retour en arrière après la page Statistiques replaçait Facebook en haut du fil, obligeant à tout re-défiler à chaque publication. La position de défilement est maintenant enregistrée avant d'ouvrir la page Statistiques et restaurée juste après le retour — vérifié en direct.

## 3.0.5 — 2026-12-09 — Le budget d'attente de la page Statistiques était bien trop court

**Mesuré en direct, chronomètre à l'appui, dans ton propre onglet :** la page « Statistiques de la publication » peut mettre jusqu'à 6 à 10 secondes à afficher son contenu selon le réseau — même le simple texte (« 0 Réactions », etc.) a mis près de 10 s à apparaître lors d'un test. Le budget d'attente ajouté en 3.0.4 (3 s) abandonnait donc systématiquement AVANT que le bloc « Voir qui a réagi » ait eu le temps de s'afficher, même quand la publication avait bel et bien des réactions — exactement ce que tu as observé (« ça ouvre bien la page de statistiques mais ça ne clique pas sur les émoji »). Le budget est porté à ~16 secondes. Une publication qui a réellement 0 réaction consommera ce délai au complet avant d'être mise de côté (normal, sans danger : aucun clic n'est tenté pendant l'attente), mais une publication avec des réactions a maintenant largement le temps de s'afficher avant que l'extension n'abandonne.

Même patience ajoutée, en plus modeste (jusqu'à ~1,7 s), pour la recherche de l'icône des vues directement sur le fil avant la navigation.

## 3.0.4 — 2026-12-09 — Tests en direct dans ton propre navigateur : la stratégie « média » est abandonnée

**À partir de cette version, les corrections sont vérifiées en direct dans ton navigateur (lecture seule : inspection du DOM et clics de navigation uniquement, aucun clic de type « J'aime »/Inviter/Suivre) avant d'être livrées, plutôt que de te demander de tester à chaque fois.**

Preuve obtenue ainsi, de façon définitive :

- **La page ouverte par le clic sur l'image/vidéo d'une publication (`facebook.com/photo?...`) ne contient JAMAIS le bouton « Voir qui a réagi »**, même après plusieurs secondes d'attente. Ce n'est pas un bug de sélecteur : c'est une impasse structurelle de cette page. La stratégie « média » est donc abandonnée ; **toutes** les publications (avec ou sans média) utilisent désormais la stratégie « statistiques » (clic sur l'icône des vues).
- **Le fil principal ne contient plus du tout ce bouton pour les publications** (seuls les commentaires le gardent, sous une autre forme) — ce que tu avais signalé dès le départ est confirmé.
- **La page « Statistiques de la publication » le contient encore**, sous sa forme d'origine : `<span role="toolbar" aria-label="Voir qui a réagi">` avec un bouton par type de réaction (« J'aime : 7 personnes », etc.) — exactement la structure attendue par le code existant. Un clic dessus ouvre bien la fenêtre « Réactions » (la liste à inviter), sans aucune navigation supplémentaire.
- **`mainArticleOnAwayPage()` (ajusté en 3.0.3) cherchait un `[role="main"]`, mais sur la page Statistiques il existe deux régions `[role="main"]` dupliquées pour l'accessibilité qui ne contiennent PAS le bloc publication+commentaires.** Résultat : le bouton n'était jamais trouvé. La portée de recherche est maintenant tout le document (`document.body`) ; le filtre déjà en place (exclusion de tout bouton rattaché à un `[role="article"]`, c'est-à-dire un commentaire) continue d'écarter correctement les réactions de commentaires.
- **Après la navigation vers la page Statistiques, l'URL peut se stabiliser avant que le contenu ait fini de s'afficher** (plusieurs secondes d'écart observées en direct). La recherche du pictogramme de réaction patiente désormais jusqu'à 3 secondes avant de déclarer l'ouverture impossible, au lieu d'abandonner au premier essai.

## 3.0.3 — 2026-12-09 — Le média choisi pouvait appartenir à un commentaire, pas à la publication

**Correction issue d'un nouveau diagnostic réel :** `mainArticleOnAwayPage()` (3.0.2) écartait bien les articles de commentaires, mais `findPostMediaOpener` pouvait encore choisir, en amont, une image/vidéo jointe à un COMMENTAIRE plutôt qu'à la publication (le clic ouvrait alors la page de cette image-là, qui ne contenait donc qu'un article de commentaire — d'où « Pictogramme de réaction introuvable », de façon répétée). `findPostMediaOpener` n'accepte désormais qu'un média directement rattaché à la publication elle-même.

Le diagnostic « Icône des vues introuvable » exclut aussi maintenant les boutons de commentaires de sa capture, pour montrer la vraie rangée J'aime/Commenter/Partager/Vues même sur une publication très commentée.

## 3.0.2 — 2026-12-09 — Deux bugs trouvés grâce au diagnostic : icône des vues sans libellé, et mauvais article choisi après navigation

**Deux corrections, toutes deux issues d'un diagnostic réel montrant un échec systématique (toutes les publications mises de côté) :**

- **Icône des vues introuvable alors qu'elle existe :** le diagnostic a montré le bouton exact — `aria-label` VIDE, le nombre de vues n'existant que dans son texte visible (« 6 560 vues 6,6 K »). La détection cherche désormais aussi dans le texte visible du bouton, pas seulement dans son `aria-label`/`title`.
- **Mauvais article choisi après la navigation (/photo ou Statistiques) :** `document.querySelector('[role="article"]')` renvoyait le PREMIER article de la page, qui était en réalité un commentaire (« Commentaire de … »), imbriqué dans l'article de la publication. Toutes les publications avec au moins un commentaire tombaient alors sur « Pictogramme de réaction introuvable », sans aucun clic. La sélection écarte désormais tout article imbriqué dans un autre et tout article étiqueté comme un commentaire, pour ne retenir que l'article de la publication elle-même.

## 3.0.1 — 2026-12-09 — Correction : l'ouverture d'une publication est une navigation, pas une fenêtre

**Correction d'un diagnostic réel (capture d'écran) : la 3.0.0 cherchait une fenêtre `[role="dialog"]` après le clic sur l'image/vidéo d'une publication, ce qui échouait systématiquement.** En réalité, Facebook NAVIGUE vers une page dédiée (`facebook.com/photo?fbid=…`) — ce n'est pas une fenêtre par-dessus le fil. La publication 100% texte navigue de la même façon vers « Statistiques de la publication ». Les deux stratégies utilisent maintenant un seul mécanisme : clic → attente de la navigation → attente que l'URL se stabilise → émojis recherchés sur la nouvelle page → retour en arrière (`history.back()`) vérifié avant de passer à la publication suivante. Pendant toute cette parenthèse, contrôlée par l'extension elle-même, elle n'est plus jamais interprétée comme un changement de Page par l'utilisateur (qui mettait le parcours en pause de sécurité) ni comme une fenêtre Facebook étrangère.

Ajout d'un diagnostic (sans aucun clic) des éléments cliquables en bas de publication si l'icône des vues reste introuvable sur une publication texte, pour corriger sa détection à partir de preuves réelles plutôt qu'en devinant à nouveau.

## 3.0.0 — 2026-12-09 — Facebook a retiré le bouton « Voir qui a réagi » du fil : nouvelle façon d'ouvrir les réactions

**Changement majeur de comportement de clic.** Début décembre 2026, Facebook a retiré du fil le bouton/la barre d'outils « Voir qui a réagi » : il n'est plus possible d'ouvrir la liste des réactions directement depuis le fil, quel que soit le type de publication. L'extension ouvre donc désormais chaque publication avant de pouvoir inviter, selon l'une de deux stratégies choisies automatiquement et **une seule fois par publication** (jamais changée en cours de route, y compris après une pause) :

- **Publication avec image ou vidéo jointe (hébergée sur facebook.com) :** clic sur le média (jamais sur l'horodatage), ce qui ouvre la vue détaillée de la publication ; les émojis de réaction y sont visibles immédiatement.
- **Publication 100% texte (ou média externe non cliquable, ex. un partage de lien) :** clic sur l'icône des vues (en bas à droite de la publication, alignée avec J'aime/Commenter/Partager), ce qui ouvre la page « Statistiques de la publication » — un chemin plus long, mais où les émojis de réaction (structure antérieure à décembre 2026) restent accessibles exactement comme avant.

Dans les deux cas, le parcours est ensuite identique à avant : sélection des réactions, invitation, défilement jusqu'en bas, fermeture, puis passage à la publication suivante. La page Statistiques est une navigation interne contrôlée par l'extension elle-même (jamais traitée comme un changement de Page par l'utilisateur) ; l'extension y revient automatiquement au fil une fois la publication traitée.

Garde-fous conservés et étendus : aucune fenêtre ouverte par l'extension (vue détaillée ou liste de réactions) n'est jamais traitée comme une fenêtre Facebook « étrangère » inattendue ; toute fenêtre réellement imprévue met le parcours en pause comme avant. Deux corrections issues d'un diagnostic réel : (1) la recherche du média/de l'icône des vues a désormais lieu APRÈS le recentrage de la publication à l'écran (une publication partiellement hors écran ne faisait auparavant l'objet d'aucune tentative) ; (2) la vue détaillée n'est reconnue qu'après deux lectures consécutives identiques, pour éviter qu'une fenêtre « squelette » remplacée juste après son ouverture par Facebook ne soit prise pour une fenêtre étrangère.

Cette version s'appuie sur la 2.27.0 ci-dessous et conserve l'intégralité du support multilingue FR/EN/ES (interface et reconnaissance Facebook).

## 2.27.0 — 2026-11-11 — Espagnol, drapeaux de langue

**Type de changement : langue (aucune règle de clic modifiée, seuls des libellés sont reconnus en plus).**

- **Interface FR / EN / ES :** le sélecteur de langue en haut de la popup devient trois drapeaux (français, anglais, espagnol). Par défaut : la langue de Chrome (français, espagnol, sinon anglais).
- **Facebook en espagnol :** reconnaissance de la fenêtre des réactions (« Consulta quién ha reaccionado a esto », « Ver … personas que han reaccionado »), de l'onglet « Todo », du bouton « Invitar », des états « Invitado(a) », « Siguiendo », « Cerrar ». Même règle de sécurité : aucun clic tant que la fenêtre n'est pas reconnue.
- **Validé en conditions réelles sur Facebook en espagnol :** fenêtre des réactions reconnue, bouton « Invitar » cliqué, 8 invitations confirmées sur 8 clics.

## 2.26.0 — 2026-11-11 — Interface française / anglaise, pause « zone perdue » diagnostiquée

**Type de changement : interface et diagnostic (aucune règle de clic modifiée).**

- **Interface FR / EN :** sélecteur FR | EN en haut de la popup. La langue par défaut suit celle de Chrome (français si Chrome est en français, anglais sinon). Le choix s'applique à la popup et au panneau flottant sur Facebook. Les textes non traduits restent en français, sans rien bloquer. La traduction ne concerne que l'affichage : le moteur de détection est inchangé.
- **Validé en conditions réelles sur Facebook en anglais :** fenêtre des réactions reconnue, bouton « Invite » reconnu et cliqué, invitations confirmées (6 sur 6).
- **Pause « Zone de défilement des réactions perdue » :** l'extension attend désormais jusqu'à 4 secondes que Facebook remette la zone de défilement en place avant de se mettre en pause, et si la liste est entièrement visible (toutes les personnes annoncées ont été vues), elle conclut au lieu de s'arrêter. Dans tous les cas, un événement anonyme `scroll_lost` est ajouté au diagnostic pour comprendre ce qui se passe.
- **Rapport de diagnostic :** le champ `last_click` ne reprend plus le dernier clic d'une publication précédente.
- Conseil de prudence aligné sur 100 invitations par jour dans toute l'interface (popup, panneau, confirmations).

## 2.25.0 — 2026-11-11 — Sans mémorisation, diagnostic à toute épreuve, notice

**Type de changement : confidentialité, support, documentation (aucune règle de clic modifiée).**

- Plus aucune mémorisation des publications terminées : le stockage local n'est plus écrit, et une ancienne liste enregistrée par une version précédente est effacée au lancement. Retirés de la popup : la tuile « Anciennes publications revérifiées », le message « publications terminées mémorisées » et le bouton « Effacer l'historique local ». (L'historique ne servait qu'à compter des recontrôles, il ne faisait sauter aucune publication.)
- Rapport de diagnostic à toute épreuve : si la génération du rapport échoue côté page, un rapport partiel est renvoyé avec l'erreur ; si la page Facebook ne répond pas du tout, la popup copie un rapport minimal (dernier état connu, version, navigateur).
- Notice ajoutée au LISEZ-MOI : non-affiliation à Meta, risque de limitation de compte, objectif raisonnable de 100 invitations par jour, confidentialité, procédure de support.
- Phrase de la popup mise à jour (« zone calibrée » n'existe plus).

## 2.24.10.2 — 2026-11-11 — Le diagnostic est toujours copiable

**Type de changement : popup et diagnostic (aucune règle de clic modifiée).**

- Défaut corrigé : le bouton « Copier le diagnostic de la session » restait grisé quand le parcours se passait sans aucun échec (aucun événement à rapporter). Il est maintenant disponible dès qu'un onglet Facebook est ouvert.
- Le diagnostic contient maintenant un résumé de session : phase, publications finies, fenêtres ouvertes, clics, invitations confirmées, défilements, délai, plafond, version de Chrome, langue, taille de fenêtre et zoom. Utile pour le support.
- Résultat du test réel de la 2.24.10 (parcours arrêté à la main) : 19 publications terminées, 20 fenêtres ouvertes, 47 invitations confirmées, 0 indice non reconnu, 0 sans indice, 0 non ouverte.

## 2.24.10.1 — 2026-11-10 — Logo mis à jour

**Type de changement : visuel uniquement.**

- Logo remplacé par la nouvelle version retouchée par l'auteur (fichier pris tel quel comme source unique) : icônes 16, 32, 48 et 128 px, logo de la popup (144 px) et du panneau Facebook (96 px). Fichier de référence : docs/logo/tqidrlabs-logo-source-426.png (remplace le précédent).

## 2.24.10 — 2026-11-10 — Détection des réactions par la structure réelle de Facebook

**Type de changement : moteur (localisation du bouton de réactions et découverte des publications).**

Basé sur le diagnostic réel d'un parcours (publications zappées) qui a révélé la structure de la ligne de réactions :
`<span role="toolbar" aria-label="Voir qui a réagi">` contenant des `<div role="button" aria-label="Haha : 40 personnes">`.

- Le bouton à cliquer est désormais cet élément sémantique, sans position ni calibrage. Les barres de réactions des COMMENTAIRES (articles imbriqués) sont exclues. La détection par position (cause de deux échecs observés) est retirée du chemin de clic.
- Échec 1 corrigé : une « publication » détectée comme un bloc tronqué (statistiques + commentaires, 189 px) voyait sa ligne de réactions écartée car située dans ses 65 premiers pixels.
- Échec 2 corrigé : sur une publication de 1199 px, l'extension cliquait une icône de la barre de saisie de commentaire (aucune fenêtre ne s'ouvrait). Les icônes de la barre de saisie ne peuvent plus être choisies.
- Découverte des publications : toute barre « Voir qui a réagi » (hors commentaires) non couverte par une publication déjà trouvée en crée une.
- Testé sur réplique de la structure réelle : bloc complet, bloc tronqué, ligne en bas sans commentaires, publication en role=article, barre de saisie seule, barre sur un commentaire seul ; parcours complet « Toute la Page » sur 7 publications (42 invitations).
- NON vérifié sur le vrai Facebook. Les libellés français sont supposés (« Voir qui a réagi », « Haha : 40 personnes ») ; des variantes anglaises sont acceptées.

## 2.24.9.7 — 2026-11-10 — Relevé du fil dans le diagnostic

**Type de changement : diagnostic uniquement (aucune règle de clic modifiée).**

- À chaque défilement du fil, le diagnostic de session enregistre l'état des publications visibles : dimensions, nombre d'articles imbriqués (commentaires), retenue ou non par le parcours, bouton de réactions trouvé ou non, déjà vue ou non. Objectif : comprendre pourquoi certaines publications ne sont jamais examinées (le bilan n'en compte que quelques-unes alors que d'autres défilent). 14 relevés maximum par session, aucune donnée personnelle.
- Le délai d'attente d'ouverture reste à 6 s (2.24.9.6) ; il n'a pas changé le comportement observé : cette piste est écartée.

## 2.24.9.6 — 2026-11-10 — Diagnostic détaillé des publications zappées, attente d'ouverture rallongée

**Type de changement : diagnostic + un délai (moteur).**

- Le délai d'attente de la fenêtre des réactions après un clic passe de 1,5 s à 6 s. Le 1,5 s introduit en 2.24.2 était une cause plausible de publications zappées si Facebook affiche la fenêtre lentement (hypothèse non confirmée sur le vrai Facebook).
- Chaque publication non traitée (aucun bouton trouvé, ou fenêtre non ouverte) enregistre désormais un instantané ANONYMISÉ : géométrie de la publication et de la fenêtre d'affichage, candidats trouvés, description du clic (cible, position, élément réellement touché) et structure du bas de la publication. Seuls les mots d'interface connus et les nombres sont conservés, tout le reste devient « X ». Maximum 4 instantanés par session.
- Ces informations sont incluses dans « Copier le diagnostic de la session » (popup), sans console ni script.
- Testé : les noms, textes et auteurs d'une fausse publication n'apparaissent pas dans le diagnostic.

## 2.24.9.5 — 2026-11-10 — Correctif : le mode « Toute la Page » se lance sans calibrage

**Type de changement : correctif de lancement (moteur).**

- Défaut corrigé : la 2.24.9 retirait le calibrage de la popup, mais le moteur le réexigeait encore au démarrage du parcours (« Calibrage nécessaire », pause immédiate, rien ne se lançait). Cette exigence est supprimée ; une ancienne calibration éventuelle reste un simple indice.
- Messages restants qui parlaient de « Calibrer puis lancer » mis à jour.
- Nouveau test de bout en bout du mode « Toute la Page » sans aucun calibrage, sur une fausse Page : 4 puis 7 publications (lignes de réactions avec et sans commentaires, 1 ou 2 emojis) ; toutes ouvertes et traitées (6 invitations par publication).
- Cause du défaut non repéré avant : les tests précédents n'exerçaient pas le lancement du mode Page entière.

## 2.24.9.4 — 2026-11-10 — Logo retouché par l'auteur (fichier de référence)

**Type de changement : visuel uniquement.**

- Le logo est désormais le fichier retouché à la main par l'auteur (426 px, carré plein), pris tel quel comme SOURCE UNIQUE : toutes les icônes (16, 32, 48, 128), le logo de la popup (144) et celui du panneau Facebook (96) en sont des réductions directes, avec une netteté légère sur les petites tailles.
- Fichier de référence conservé dans docs/logo/tqidrlabs-logo-source-426.png. Les anciennes versions vectorielles redessinées ont été retirées : ne plus les utiliser.

## 2.24.9.3 — 2026-11-10 — Logo : traits épaissis, contour renforcé

**Type de changement : visuel uniquement.**

- Logo conservant la géométrie du logo d'origine : traits intérieurs modérément épaissis, contour extérieur (arêtes extérieures du polyèdre) beaucoup plus épais, ce qui garde une silhouette lisible dans la barre Chrome.
- Décalage de couleur turquoise de la charte, uniquement sur les grandes tailles (≥ 96 px).
- Sources vectorielles dans docs/logo/.

## 2.24.9.2 — 2026-11-10 — Logo redessiné d'après l'original

**Type de changement : visuel uniquement.**

- Le logo simplifié de la 2.24.9.1 est remplacé par une version vectorielle redessinée d'après le logo d'origine : mêmes sommets et mêmes lignes principales (polyèdre en fil fin), nœuds aux sommets, léger décalage de couleur aux teintes de la charte (turquoise) à la place de l'effet « glitch » rouge-vert-bleu.
- Trois niveaux de détail selon la taille : complet (≥ 144 px), allégé (96 et 128 px), contour et lignes maîtresses (16, 32, 48 px, traits épaissis).
- Sources vectorielles dans docs/logo/ (SVG et PNG 512).

## 2.24.9.1 — 2026-11-10 — Nouveau logo simplifié

**Type de changement : visuel uniquement (aucune règle de clic, de détection ni de délai modifiée).**

- Nouveau logo (traits blancs épais sur fond noir pur, marges régulières) dans la barre Chrome (icon16, icon32, icon48, icon128), la popup (tqidrlabs-logo.png) et le panneau flottant Facebook.
- Les petites tailles ont des traits épaissis pour rester lisibles ; le 16 px reste inévitablement très dense.
- Icône 32 px ajoutée (écrans à forte densité) et déclarée comme icône de l'action.

## 2.24.9 — 2026-11-10 — Détection automatique des réactions, plus de calibrage

**Type de changement : moteur et popup.**

- Le mode « Toute la Page » ne demande plus de calibrage : le bouton devient « Lancer les invitations sur la Page ». Le bouton de réactions est repéré automatiquement sur chaque publication, avec les mêmes contrôles de sûreté qu'avant (résumé de réactions reconnu, jamais le bouton « J'aime » personnel, jamais une icône de commentaire, de barre de saisie ou de palette).
- Une ancienne calibration, si elle existe, est essayée en premier puis la détection automatique prend le relais si elle ne trouve rien.
- Vérifié sur réplique : ligne avec/sans commentaires, 1 à 3 emojis, ligne + barre de saisie ; publication sans réaction mais avec emojis sur un commentaire : aucun bouton.
- NON vérifié sur le vrai Facebook. La fenêtre ouverte reste contrôlée par la signature réelle des onglets avant tout clic d'invitation.

## 2.24.8 — 2026-11-10 — Publications sans commentaires enfin détectées

**Type de changement : moteur (localisation du bouton de réactions de la publication).**

- Défaut corrigé : une publication dont la ligne de réactions est tout en bas de la carte (aucun commentaire dessous) était zappée, car l'ancienne marge de 22 px en bas de carte rejetait l'icône (≈19 px du bord). Observé sur le terrain : toutes les publications avec commentaires traitées, la plupart de celles sans commentaires zappées.
- Remplacé par un rejet ciblé des icônes de la barre « Commenter en tant que … » (emoji, photo, GIF, autocollant, champ de saisie), qui était la raison de cette marge.
- Reproduit et vérifié sur une réplique : avec commentaires, ligne en bas (1 à 3 emojis), ligne + barre de saisie : bouton trouvé ; barre de saisie seule, avec ou sans libellés : aucun bouton.
- NON vérifié sur le vrai Facebook. La 1re publication zappée (celle du calibrage) n'est pas expliquée par cette cause : à surveiller.

## 2.24.7 — 2026-11-10 — Catégorie de réaction unique sans onglet

**Type de changement : moteur (reconnaissance de fenêtre).**

- Une fenêtre à une seule catégorie de réaction, sans onglet « Toutes » ni onglet du tout, est maintenant traitée si son en-tête ne contient qu'un compteur et une icône (aucun titre en texte) et si la liste montre des avatars et des boutons « Inviter ». Une fenêtre avec titre en texte reste refusée.
- Le clic reste limité aux éléments dont le texte est exactement « Inviter », dans la fenêtre reconnue.
- NON vérifié sur le vrai Facebook (testé sur réplique supposée : fenêtre acceptée, variante avec titre refusée, fenêtre réelle à onglets inchangée).

## 2.24.6 — 2026-11-10 — Reconnaissance stricte de la fenêtre des réactions, fin de liste signalée

**Type de changement : moteur (reconnaissance de fenêtre et fin de liste). Écrit à partir de la structure réelle exportée de la fenêtre Facebook.**

- Défaut corrigé : une fenêtre étrangère contenant des boutons « Inviter » (ex. « Inviter des amis ») pouvait être acceptée à cause d'un onglet numérique ou d'une icône « J'aime » décorative. La fenêtre est désormais confirmée par la signature réelle des onglets (« Afficher les N personnes qui ont réagi avec … ») ou par l'en-tête à icônes nommées. Testé : fenêtre réelle reconnue, 3 variantes étrangères refusées (0 clic).
- Défaut corrigé : fin de liste silencieuse quand Facebook ne charge pas toutes les lignes. Le total annoncé par l'onglet « Toutes » est comparé aux personnes réellement vues ; si l'écart persiste, attente prolongée (~16 s) puis message explicite « X personne(s) vue(s) sur Y annoncée(s) » (aussi dans le bilan du mode Page entière).
- Limite connue : fenêtre à catégorie unique (sans onglet « Toutes ») non vérifiée sur la structure réelle ; elle est refusée par prudence si aucune signature forte n'est présente.

## 2.24.5 — 2026-11-10 — Panneau Facebook amélioré, popup auto-fermante

**Type de changement : affichage et messages (aucune règle de clic, de délai ni de détection modifiée).**

- Popup : se ferme automatiquement dès que le calibrage ou le parcours démarre, et à la reprise. Plus de risque d'interruption par un Échap ou un clic hors de la popup ; indication ajoutée sous les boutons de lancement.
- Panneau Facebook : logo TQIDr Labs embarqué (aucune ressource exposée), jetons de couleur communs avec la popup, étiquettes de 11 px, pastille « En cours » animée (désactivée si réduction du mouvement demandée).
- Indicateurs unifiés dans les deux modes : Confirmées / Clics envoyés (avec plafond) / À revoir (clics sans confirmation + publications non ouvertes). Barre de progression vers le plafond. Ligne de détail réservée au mode Page entière (fin du doublon).
- Panneau réductible (les boutons Pause/Arrêter restent accessibles) et déplaçable par l'en-tête.
- Messages de pause de sécurité reformulés : ce qui s'est passé + quoi faire ; le message technique d'origine reste affiché en petit. Le texte d'origine est conservé en interne pour les tests du moteur.

## 2.24.4 — 2026-11-10 — Correctif largeur de la popup

**Type de changement : mise en page uniquement (popup.css).**

- Cause : `max-width:100vw` et les règles `@media(max-width:…)` se basaient sur une fenêtre initiale minuscule de la popup Chrome, ce qui la rétrécissait (déjà le cas en 2.24.1 à 2.24.3).
- Largeur désormais fixe (760 px), indépendante du viewport ; plus de repli « une colonne » lié à la largeur.

## 2.24.3 — 2026-11-10 — Popup élargie

**Type de changement : mise en page uniquement (popup.html / popup.css).**

- Popup portée de 410 px à 760 px (Chrome limite à 800 px).
- Volets « Une publication » et « Toute la Page » côte à côte, à hauteur égale.
- Limite d'invitations à gauche, repère de calibrage et réglages avancés à droite ; statistiques sur quatre colonnes.
- Repli en une colonne sous 640 px de large. Aucun `id`, aucune logique ni aucun script modifié.

## 2.24.2 — 2026-11-10 — Audit de fiabilité

**Type de changement : fiabilité (aucune permission ni logique de clic ajoutée).**

- Ouverture des réactions : attente de la fenêtre portée de 100 ms à 1,5 s avant de mettre une publication de côté (l'ancien délai était inférieur à la latence réseau normale). Attente seule : aucun clic supplémentaire. Constante : `REACTION_NO_MODAL_WAIT_MS`.
- Confirmation d'une invitation : fenêtre d'observation de 1,8 s à environ 4 s, pour éviter les pauses de sécurité sur connexion lente.
- Fin de liste des réactions : la liste n'est plus déclarée terminée tant que sa hauteur augmente encore (chargement progressif).
- Documentation alignée : délai, version, périmètre du stockage local (identifiants de Page et références hachées de publications, sans noms de personnes ; hachage non cryptographique) et limite de la « confirmation visuelle ».
- Message d'erreur et expression régulière associés rendus indépendants de la valeur du délai.

## 2.24.1 — 2026-11-10 — Design TQIDr Labs

**Type de changement : identité visuelle / interface.**

- Nouveau logo et icônes TQIDr Labs (RGB discret).
- Popup Chrome : en-tête sombre, surfaces blanches, cartes lisibles, états, informations et actions harmonisés avec les applications TQIDr.
- Panneau Facebook : palette sombre, résumé des trois chiffres-clés, état de session, boutons et diagnostic complet maintenus.
- Champs, focus clavier, couleurs d'avertissement, contrôle des débordements et préférences de réduction du mouvement.
- Aucune modification volontaire des appels, quotas, règles de détection, envois, temporisations et protections Facebook.

## 2.24.0 — base utilisateur

Version fonctionnelle reçue, utilisée comme source de référence. L'historique antérieur figure dans `LISEZ-MOI.txt`.
