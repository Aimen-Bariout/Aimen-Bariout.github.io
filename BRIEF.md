# BRIEF : refonte du portfolio (v2)

Référence du projet. À relire au début de chaque étape.

Ce dossier contient mon ancien portfolio. Je veux le refaire entièrement, avec un nouveau concept, une nouvelle structure et un nouveau rendu. L'ancien site ne sert qu'à récupérer mes textes, mes infos et mes fichiers utiles, pas son design.

Travail sur la branche git `refonte-v2` pour que l'ancienne version (branche `main`) reste récupérable.

==================================================
1. QUI JE SUIS ET CE QUE LE SITE DOIT FAIRE
==================================================

Je m'appelle Aïmen Bariout, étudiant en Master 1 Management Business Unit (MBU) à l'IAE Lille, basé près de Roubaix. Je vise un poste d'ingénieur d'affaires, puis de Key Account Manager vers 2029-2030. Je m'intéresse beaucoup à l'IA appliquée à la vente B2B (c'est le thème de mon mémoire).

Le site est destiné à des recruteurs et à des entreprises qui recrutent en alternance pour mon M2 MBU ou en stage. Un recruteur passe en général moins de 3 minutes sur un portfolio, donc l'écran d'accueil doit dire en quelques secondes qui je suis, ce que je vise et pourquoi continuer. Le site doit se lire comme un récit de progression, de mes débuts jusqu'à mon objectif de KAM, avec des résultats chiffrés comme preuves.

Beaucoup de recruteurs ouvriront le lien depuis LinkedIn sur téléphone, donc le mobile est aussi important que l'ordinateur.

==================================================
2. SITES DE RÉFÉRENCE (S'INSPIRER, NE JAMAIS COPIER)
==================================================

Analyse ces sites pour comprendre leurs mécaniques, puis reproduis les techniques avec mon propre design et mon propre contenu. Ne reprends ni leur code, ni leurs textes, ni leur direction artistique.

- https://www.andreysol.in/ , à garder pour la structure en un seul long scroll, l'index numéroté qui sert de navigation (de l'intro au contact), l'invite de départ du type « Start at 2017 ↓ » et les panneaux « Case » qu'on ouvre et qu'on ferme pour voir le détail d'une expérience.
- https://ennisz.com/ , à garder pour la sobriété, la fluidité des transitions et l'effet de particules, c'est-à-dire des milliers de petits points qui dessinent une forme (un visage par exemple), puis se dispersent et se réorganisent pour dessiner autre chose.
- https://www.awwwards.com/sites/luke-baffait , à garder pour le récit porté par le scroll. Par contre, pas de 3D WebGL lourde façon décor complet, seules les particules utilisent WebGL.

==================================================
3. STRUCTURE DU SITE
==================================================

Un seul long scroll, avec un index numéroté fixe sur le côté (sur mobile, un index compact ou un menu). Ordre des sections :

00. ACCUEIL
- Les particules dessinent mon portrait, puis mon nom et une phrase d'accroche apparaissent.
- Accroche à proposer, par exemple « Futur ingénieur d'affaires, je transforme le terrain en résultats. »
- Une invite « Start at 2022 ↓ » et un bouton de contact discret.

NIVEAU 1, LE CŒUR DE MÉTIER
Ce sont les seules expériences qui ont droit à une transition en particules et à un panneau « Case » complet (contexte, mission, ce que j'ai fait, résultat chiffré, compétences). Ordre chronologique :

01. Assistant Business Developer, AKALI Rénovation (Tourcoing), 2 mois, [À COMPLÉTER : dates]
- J'ai sensibilisé et accompagné plus de 300 foyers sur des solutions de rénovation énergétique.
- J'ai contribué au pilotage de la prospection terrain et à la veille marché.
- Transition, les particules forment « 300+ ».

02. Assistant Commercial, EBM Business School (Wasquehal), 1 mois, [À COMPLÉTER : dates]
- Environ 1 600 appels de prospection auprès d'étudiants.
- Participation à un job dating.
- Transition, les particules forment « 1600 ».

03. Concours d'éloquence, projet Éloquence, IAE Lille, 2026-2027
- J'ai participé à l'organisation d'un concours d'éloquence et j'ai démarché des entreprises pour obtenir des lots.
- Résultat, 1 300 € de lots réunis en moins de 2 mois, grâce à des partenariats avec des enseignes comme Boulanger.
- Le panneau Case présente ça comme un vrai cycle commercial, de la prospection à la négociation puis à la conclusion du partenariat.
- Transition, les particules forment « 1 300 € ».
- [À COMPLÉTER : autres partenaires, ton rôle exact]

04. Stage de fin de M1, ingénieur d'affaires, à partir d'avril 2027
- [À COMPLÉTER : entreprise et missions. Tant que ce n'est pas confirmé, afficher une carte « Prochain chapitre, avril 2027 » au lieu d'inventer.]

05. Objectif, Key Account Manager, 2030
- Un court chapitre de projection, avec mon intérêt pour l'IA dans la vente B2B.
- Transition, les particules forment un réseau de nœuds connectés, puis « KAM 2030 ».

NIVEAU 2, CE QUI M'A CONSTRUIT
Une section en bento grid, sans grosse animation. Une carte par expérience, avec le poste, la période et surtout la compétence transférable vers la vente :
- Employé polyvalent dans la boulangerie familiale à Wattrelos, de 16 à 20 ans, pour la relation client au quotidien, la rigueur et la gestion du rush.
- Professeur particulier avec Acadomia, pour savoir expliquer simplement et s'adapter à son interlocuteur, ce qu'on fait aussi en rendez-vous client.
- [À COMPLÉTER : l'expérience « le gelé » si elle existe, ou à supprimer]
- [À COMPLÉTER, optionnel : achat-revente sur Vinted, pour la négociation et le sens des marges]

NIVEAU 3, LE SOCLE
- Dernière transition, les particules tombent et s'empilent en quatre blocs de même taille, qui forment un socle sur lequel repose tout le parcours. Aucun bloc n'est plus gros que les autres.
- Bac général mention bien, Lycée Saint Rémi, Roubaix (2022), « les bases ».
- Prépa ECG, Lycée Gaston Berger, Lille, maths approfondies et ESH (2022-2024), « la méthode et la régularité ».
- Licence 3 Gestion et Sciences Sociales, IAE Lille (2024-2025), mention assez bien, « les bases de la gestion ».
- Master MBU, IAE Lille (depuis 2026), « la vision business et le terrain ».
- Un clic sur un bloc ouvre le détail.
- Sous le socle, une bande discrète avec les langues (anglais B2, espagnol B2), les outils (HubSpot et Power BI en bases, Pack Office, certification PIX) et le thème du mémoire (IA et redistribution des compétences dans la vente B2B).
- Si le socle en particules ne rend pas bien, propose-moi une version simple en cartes.

06. CONTACT
- Email aimenbariout@gmail.com, LinkedIn linkedin.com/in/aimen-bariout, téléphone 07 81 06 47 27.
- Un bouton principal clair, par exemple « Échangeons » qui ouvre un email.
- Un bouton pour télécharger mon CV en PDF [À COMPLÉTER : fichier du CV].

RÈGLE ABSOLUE SUR LE CONTENU
N'invente aucun chiffre, aucun client, aucun témoignage et aucune expérience. Utilise uniquement ce qui est écrit ici. Si une info manque, mets un emplacement visible [À COMPLÉTER] et signale-le-moi.

==================================================
4. LES PARTICULES (LA SIGNATURE DU SITE)
==================================================

- Un seul nuage de particules qui change de forme au fil du scroll, du portrait jusqu'au socle.
- Les formes sont générées à partir de mon portrait, de textes et de chiffres, donc presque aucune image n'est nécessaire.
- Portrait, j'ajouterai une photo nette sur fond uni dans le dossier public. En attendant, utilise une silhouette provisoire.
- Les particules servent aux transitions entre les chapitres du Niveau 1, à l'accueil et au socle. Le reste du site reste sobre et lisible, l'effet attire l'œil mais c'est le contenu qui convainc.
- Sur mobile, réduis fortement le nombre de particules pour rester fluide.
- Si l'utilisateur a activé « réduire les animations » sur son appareil (prefers-reduced-motion), affiche le site sans les transitions, avec des visuels fixes.

==================================================
5. DIRECTION ARTISTIQUE
==================================================

- Fond sombre, accents violet et rose néon, ambiance tech et scientifique.
- Attention, les dégradés violets sont le tic numéro un des sites faits par IA. Le violet doit se voir comme un choix assumé, avec une teinte précise et une palette courte définie en variables CSS, pas un dégradé indigo vers bleu par défaut sur les titres.
- Une typographie avec du caractère, pas Inter ni la police système par défaut. Propose-moi deux ou trois associations de polices avant de choisir.
- Beaucoup d'espace, de grands chiffres, peu d'éléments à l'écran en même temps.
- Des transitions fluides et des textes qui apparaissent progressivement au scroll.

==================================================
6. INTERDITS (TICS TYPIQUES DE L'IA)
==================================================

- Pas de petits labels en capitales au-dessus des titres (eyebrows).
- Pas de bordure colorée sur le côté des cartes.
- Pas de séparateurs décoratifs.
- Pas de numérotation décorative. L'index numéroté de navigation est autorisé, puisqu'il sert à quelque chose.
- Pas d'icônes enfermées dans des petits carrés ou ronds colorés.
- Pas de trio de cartes centré sous l'accroche.
- Pas d'emojis dans l'interface.
- Pas de faux témoignages, de faux logos clients ou de chiffres non fournis.
- Pas de tirets longs (—) dans les textes du site.

==================================================
7. TECHNIQUE
==================================================

- Propose-moi la stack la plus adaptée avant de coder (par exemple Vite ou Next.js), avec Three.js pour les particules, GSAP et ScrollTrigger pour piloter les animations au scroll, et Lenis pour un scroll fluide.
- Site rapide, responsive (tester en 375 px, 768 px, 1280 px et 1440 px), accessible au clavier, avec de bons contrastes.
- Balises SEO et Open Graph, pour que le lien s'affiche bien quand je le partage sur LinkedIn.
- Code propre et commenté, contenus regroupés dans un seul fichier de données pour que je puisse modifier mes textes facilement.

==================================================
8. MÉTHODE DE TRAVAIL
==================================================

- Utilise les skills frontend-design et impeccable avant de concevoir chaque nouvelle section, et le skill webapp-testing pour vérifier le rendu sur ordinateur et sur mobile (screenshots) avant de me montrer le résultat.
- Une fois une section terminée, passe-la au skill anti-tics d'IA (avoid-ai-design), et corrige ce qu'il relève.
- Travaille par étapes et attends mon accord avant de passer à la suivante :
  1. Analyse des sites de référence, puis proposition de stack, de palette et de polices.
  2. Prototype de l'accueil avec les particules (portrait vers « 300+ » au scroll).
  3. Chapitres du Niveau 1 et panneaux Case.
  4. Niveau 2 en bento grid.
  5. Socle et contact.
  6. Finitions, performance mobile, accessibilité et SEO.
- À chaque étape, explique-moi en quelques lignes ce que tu vas faire avant de modifier les fichiers.

==================================================
9. DÉCISIONS VALIDÉES (journal)
==================================================

Étape 1, validée le 16/12/2026 :

- Concept : chaque particule est un contact (une porte, un appel, un prospect). Le nuage passe du volume au résultat : portrait, puis « 300+ », « 1600 », « 1 300 € », puis un réseau de comptes (KAM 2030), puis le socle.
- Stack : Vite + JavaScript (pas de Next.js, site statique d'une page), Three.js (Points + shader), GSAP + ScrollTrigger, Lenis. Déploiement GitHub Pages via GitHub Actions. Contenus dans `src/content.js`.
- Particules : environ 15 000 sur ordinateur, 4 000 sur mobile, rendu figé si prefers-reduced-motion.
- Palette (variables CSS, un rôle par couleur, aucun dégradé sur les titres) :
  - Encre (fond) `#0E0B16`
  - Nuit (panneaux) `#1B1528`
  - Texte `#EDE9F5`, texte secondaire `#A39DB3`
  - Violet (particules, éléments interactifs) `#8E6BFF`
  - Rose (uniquement les résultats chiffrés) `#FF4FB8`
- Typographie : Archivo seule, largeur variable. Étirée et très grasse pour les chiffres, normale pour le texte.
- Invite d'accueil proposée en français : « Commencer en 2022 ↓ ».

Contenu, décisions du 16/12/2026 :

- Boulangerie : « de 16 à 20 ans » est la bonne version (l'ancien site disait 2 mois par an sur 3 ans).
- Le contenu réel de l'ancien site absent du brief est conservé en Niveau 2, en cartes sobres sans animation :
  - Projets : diagnostic stratégique OpenAI (solo, deck de 26 slides, lien Drive), La Vie est Belt (groupe, séquence 3), géopolitique « L'Afrique intéresse le monde » (binôme, 15 slides sur 31).
  - Engagements : Act For Smile, diplôme OSE Roubaix / Parole en Transition, actions solidaires (distribution alimentaire, soutien scolaire à la Bibliothèque de Roubaix).
  - Centres d'intérêt : échecs (1500 Elo sur Chess.com), piano, football, montage vidéo.
- CV : `assets/cv.pdf` existe dans l'ancien site. [À CONFIRMER : version à jour ?]

Restent [À COMPLÉTER] : dates AKALI et EBM, partenaires et rôle exact au concours d'éloquence, stage d'avril 2027, expérience « le gelé », Vinted (optionnel).

Étape 3, livrée le 16/12/2026 (en attente de validation) :

- Séquence du nuage : portrait, « 300+ », « 1600 », « 1 300 € » (rose), champ diffus pour le chapitre 04, réseau de nœuds puis « KAM 2030 » (violet).
- Chaque chapitre : une zone de transition avec sa légende, puis un bloc sur fond plein (poste, entreprise, durée, « Ce que j'ai fait », lien « Suivant »).
- Études de cas 01 à 03 : panneau qui s'ouvre dans la page (pas de fenêtre modale), Échap pour refermer.
- Repris de l'ancien site dans les études de cas : contexte et mission AKALI, compétences AKALI ; contexte EBM, « environ 50 contacts avec des entreprises partenaires », extrait du tableau de suivi, compétences EBM.
- Ajouté pour Éloquence : [À COMPLÉTER : ce qui a été négocié, et avec qui].

Étape 4, livrée le 16/12/2026 (en attente de validation) :

- Grille « Ce qui m'a construit » sans particules : boulangerie (grande carte), Acadomia, une carte pointillée pour « le gelé » et Vinted.
- La compétence transférable est le texte le plus fort de chaque carte.
- À la suite, repris de l'ancien site : projets de cours (OpenAI avec lien vers le deck, La Vie est Belt, géopolitique), engagements (Act For Smile, OSE Roubaix, actions solidaires), centres d'intérêt en simple ligne de texte.
- [À COMPLÉTER : période Acadomia].

Étape 5, livrée le 16/12/2026 (en attente de validation) :

- Socle : les particules tombent et remplissent quatre blocs égaux par le bas. En ligne sur ordinateur, en 2 × 2 sur écran vertical (comme les blocs de la page).
- Quatre boutons de même taille (Bac, Prépa ECG, Licence 3, Master MBU). Un clic ouvre le détail sous la rangée, un seul à la fois.
- Bande sous le socle : langues, outils, thème du mémoire.
- Contact : bouton « Échangeons » (email), « Télécharger mon CV » (cv.pdf de l'ancien site, [À CONFIRMER]), email, téléphone, LinkedIn.
- Le violet des boutons est assumé (choix de l'étape 1), noté pour avoid-ai-design.

Étape 6, livrée le 16/12/2026 (en attente de validation) :

- Performance : Three.js chargé après le texte (JS initial 62 Ko compressés au lieu de 193 Ko) ; le nuage s'arrête quand une section à fond plein le recouvre.
- Bug corrigé : en remontant la page, le nuage pouvait afficher la mauvaise forme. La position est maintenant calculée d'une seule source.
- Accessibilité : contrastes AA vérifiés (texte secondaire 6,8:1 minimum), focus clavier visible, Entrée et Échap sur les blocs, titres sans saut de niveau, toutes les images avec alt. Mode « animations réduites » testé.
- SEO et partage : canonical, Open Graph, image de partage `public/og.png` (1200 × 630), données structurées Person, favicon, robots.txt, sitemap.xml.
- Déploiement : `.github/workflows/deploy.yml` (build Vite puis GitHub Pages à chaque push sur main). Avant de fusionner dans main : Settings > Pages > Source = GitHub Actions.
- README réécrit.
