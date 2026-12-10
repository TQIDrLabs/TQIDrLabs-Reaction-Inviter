<p align="center"><img src="tqidrlabs-logo.png" width="96" alt="TQIDr Labs"></p>

# TQIDr Labs Reaction Inviter

[English](README.md) | **Français** | [Español](README.es.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md) | [العربية](README.ar.md)

Extension Chrome qui invite, depuis une Page Facebook que vous administrez, les personnes ayant réagi à vos publications à aimer la Page. Elle parcourt les publications, ouvre la fenêtre des réactions et clique sur « Inviter » pour chaque personne pas encore invitée.

<p align="center">
  <img src="panneau-fr.png" width="420" alt="Fenêtre de configuration de l'extension" valign="top">
  <img src="popup-fr.png" width="300" alt="Encadré de suivi affiché en bas à droite de Facebook" valign="top">
</p>

> **Projet indépendant.** Cette extension n'est ni affiliée, ni approuvée, ni parrainée par Meta ou Facebook. « Facebook » est une marque de Meta Platforms, Inc., citée ici uniquement pour décrire la fonction.

## Nouveautés de la version 3 : les deux interfaces de Facebook

Début décembre 2026, Facebook a déployé une nouvelle interface pour les Pages. La barre « Voir qui a réagi » a disparu du fil des publications. Les versions 2.x ne trouvaient donc plus la liste des réactions : le parcours restait bloqué.

**La version 3 résout ce blocage.** Pour chaque publication, l'extension ouvre sa page de statistiques, où la liste des réactions reste accessible. Elle y accède par l'icône des vues de la publication ou par le bouton des statistiques et publicités, selon ce que Facebook affiche. Elle traite ensuite la liste, puis revient au fil et passe à la publication suivante.

**Les Pages qui ont encore l'ancienne interface fonctionnent toujours.** Elles suivent le même chemin par les statistiques. Pour une publication dont Facebook ne fournit pas de statistiques, comme certains Reels partagés, l'extension ouvre les réactions directement depuis le fil, comme le faisaient les versions précédentes.

L'extension n'a pas besoin de savoir quelle interface affiche votre Page. Les deux cas ont été testés en conditions réelles sur plusieurs Pages.

**Un affichage plus complet.**

- **Panneau de suivi sur Facebook :**
  - la version en cours s'affiche dans l'en-tête ;
  - une jauge montre les invitations envoyées par rapport au maximum choisi ;
  - le cadre « Publications » indique où en est le parcours (par exemple 26 / 27, en cours) et combien de publications vous avez passées ;
  - le cadre « Réactions » indique l'avancement de la publication en cours (réactions analysées sur le total annoncé par Facebook) et le cumul de la session ;
  - le bouton « Passer cette publication » abandonne la publication en cours et passe à la suivante ;
  - le volet repliable « Détails » regroupe les publications sans réaction, les anomalies (leur nombre s'affiche aussi sur le titre du volet), les sondages ignorés par sécurité et la liste des publications passées, avec leur lien ;
  - le bouton « Rapport » télécharge un diagnostic anonymisé de la session, conservé même après un rechargement de la page.
- **Fenêtre de l'extension :**
  - 8 drapeaux de langue, sur deux lignes ;
  - des explications réécrites pour chaque mode ;
  - les statistiques détaillées, dans un volet « Détails » replié par défaut.

## Avertissement important

- Facebook peut limiter ou suspendre un compte qui envoie beaucoup d'invitations, et ses conditions d'utilisation encadrent les automatisations. **Vous l'utilisez à vos risques**, avec modération. L'auteur n'est pas responsable des conséquences.
- Objectif raisonnable : **100 invitations par jour** (plafond par défaut). Les jours de forte activité, 100 couvre déjà beaucoup de monde ; les jours calmes, l'extension remonte vers les publications plus anciennes.
- Arrêtez-vous au moindre message de restriction de Facebook.
- L'extension ne cherche pas à imiter un comportement humain ni à échapper à des détections : elle agit sur la page affichée, visiblement, avec un délai réglable.

## Fonctionnement

- Deux modes : **Toute la Page** (parcours automatique du fil) ou **Une publication**.
- Interface en **8 langues** (français, anglais, espagnol, italien, allemand, portugais, russe, arabe) : drapeaux en haut de la fenêtre de l'extension (par défaut, la langue de Chrome).
- Détection automatique, aucun calibrage, quelle que soit l'interface de la Page.
- Chaque lancement recontrôle les publications sans rien mémoriser : de nouvelles réactions ont pu arriver. Les personnes déjà invitées sont ignorées.
- Sécurité : aucun clic n'est envoyé tant que la fenêtre n'est pas reconnue comme une vraie fenêtre de réactions ; seuls les boutons « Inviter » de cette fenêtre sont cliqués. Les réactions des commentaires ne sont jamais ouvertes, et un sondage est traité sans jamais toucher au vote.

## Utilisation

### Toute la Page

1. Ouvrez votre Page sur facebook.com, en agissant en tant que Page. Fermez toute fenêtre Facebook ouverte (messages, notifications, réactions).
2. Cliquez sur l'icône de l'extension, choisissez la limite d'invitations (100 par défaut), puis **Lancer les invitations sur la Page**.
3. La fenêtre de l'extension se ferme. Le parcours commence par la première publication de la Page et suit l'ordre du fil. Pour chaque publication, l'extension ouvre ses statistiques, puis la liste des réactions. Elle sélectionne « Toutes », invite chaque personne qui peut l'être, puis revient au fil.
4. Suivez l'avancement dans le panneau en bas à droite de Facebook. Vous pouvez le déplacer et le réduire. **Pause**, **Arrêter** et **Passer cette publication** sont toujours disponibles.
5. Quand la limite est atteinte, **Reprendre (+N)** ajoute la même quantité et continue au même endroit, sans revenir au début.

Laissez l'onglet Facebook visible pendant le parcours. Dans un onglet en arrière-plan, Chrome ralentit la page, et le parcours avance beaucoup moins vite.

### Une publication

1. Ouvrez la liste des réactions de la publication, et non celle d'un commentaire. Cliquez sur les emojis de réaction sous la publication ou, si votre Page ne les affiche pas, ouvrez les statistiques de la publication puis cliquez sur ses emojis.
2. Laissez cette fenêtre ouverte, cliquez sur l'icône de l'extension, puis sur **Lancer les invitations**.
3. L'extension sélectionne « Toutes » si besoin, fait défiler la liste jusqu'au bout et invite chaque personne qui peut l'être. Le maximum de ce mode se règle dans **Réglages avancés** (0 = pas de plafond propre à l'extension).

### Réglages avancés

- **Délai entre deux clics :** 2 500 ms par défaut, de 1 000 à 30 000 ms.
- **Maximum du mode « Une publication ».**
- **Pilotage automatisé par Claude :** réservé aux tests de développement. Laissez cette case décochée.

### Si l'extension se met en pause

Le panneau explique toujours la cause et ce qu'il faut faire. Les cas les plus courants :

- **Une autre fenêtre Facebook est ouverte** (par exemple l'annonce d'une mise à jour de votre Page) : fermez-la, puis cliquez sur **Reprendre**.
- **La fenêtre des réactions a disparu ou a changé** : vérifiez qu'elle est toujours ouverte, puis cliquez sur **Reprendre**.
- **Vous avez quitté la Page de départ** : revenez sur la Page, puis cliquez sur **Reprendre**.
- **Facebook semble limiter les invitations** : arrêtez-vous et patientez. Insister peut prolonger la restriction.

## Installation (mode développeur)

1. Téléchargez le zip de la dernière version dans l'onglet **Releases** (colonne de droite) et décompressez-le.
2. Ouvrez `chrome://extensions`, activez le **mode développeur**.
3. **Charger l'extension non empaquetée**, puis choisissez le dossier qui contient `manifest.json`.
4. Ouvrez votre Page Facebook (Facebook dans l'une de ces 8 langues), cliquez sur l'icône de l'extension, lancez.

Si vous aviez une ancienne version installée, désactivez-la d'abord pour éviter deux instances.

## Confidentialité

Aucune donnée n'est envoyée sur Internet, aucune publication ni aucun nom n'est mémorisé. Seuls des réglages locaux (délai, plafond, langue choisie) et le dernier rapport de diagnostic, anonymisé, sont conservés dans Chrome.

## Support et diagnostic

En cas de problème, ouvrez la popup, cliquez sur **« Copier le diagnostic de la session »** (disponible même sans erreur) et collez le résultat dans une *issue*. Le rapport contient des compteurs, des informations techniques (version de Chrome, langue, taille de fenêtre) et des structures de page anonymisées, sans noms, profils ni textes de publications. Relisez-le avant de le publier.

## Limites connues

- Testée en conditions réelles sur Facebook en **français**, **anglais**, **espagnol**, **italien**, **allemand**, **portugais**, **russe** et **arabe**, avec une invitation envoyée et confirmée dans chaque langue. Les autres langues de Facebook ne sont pas prises en charge (la détection s'appuie sur des libellés précis). Facebook modifie souvent sa page : une mise à jour peut casser la détection (le diagnostic aide à corriger).
- Une publication dont Facebook ne fournit pas de statistiques et qui n'affiche pas ses réactions dans le fil ne peut pas être traitée : elle est mise de côté et comptée dans les anomalies du volet « Détails ».

## Historique

[CHANGELOG.md](CHANGELOG.md)

## Licence

[MIT](LICENSE) — © 2026 TQIDr Labs. Le logo et le nom TQIDr Labs restent la propriété de leur auteur.
