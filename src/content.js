// ============================================================
//  CONTENU DU SITE (v3)
//  Tous les textes sont ici. Modifier ce fichier suffit pour
//  changer ce qui s'affiche, sans toucher au reste du code.
//
//  Règles d'écriture (voir TEXTES.md) :
//  - aucun chiffre, client ou expérience inventé ;
//  - rien d'incomplet sur le site : une info manquante est retirée ;
//  - pas de deux-points entre deux phrases (seulement dans les titres) ;
//  - pas de tiret long, aucune phrase qui commence par « Et ».
// ============================================================

export const content = {
  meta: {
    title: "Aïmen Bariout, futur ingénieur d'affaires",
  },

  hero: {
    name: 'Aïmen Bariout',
    tagline: "J'ai appris la relation client derrière le comptoir de mon père. Je veux la vivre avec des comptes clés.",
    context:
      "En Master 1 Management Business Unit à l'IAE Lille, je cherche un stage d'ingénieur d'affaires à partir d'avril 2027, ou une alternance pour mon M2.",
    start: { label: 'Commencer en 2022', target: '#presentation' },
  },

  topbar: { quick: 'Version 30 secondes', cv: 'Mon CV', contact: 'Me contacter' },

  // Résumé express, ouvert par le bouton « Version 30 secondes ».
  quick: {
    title: 'Aïmen en 30 secondes',
    rows: [
      {
        label: 'Qui je suis',
        text: "Étudiant en Master 1 MBU à l'IAE Lille, j'ai grandi entre la boulangerie de mon père à Wattrelos et une prépa ECG à Lille.",
      },
      { label: 'Ce que je vise', text: "Ingénieur d'affaires, puis Key Account Manager vers 2029-2030." },
      {
        label: 'Mes preuves',
        list: [
          'Plus de 300 foyers sensibilisés en porte-à-porte chez AKALI Rénovation.',
          'Environ 1 600 appels de prospection chez EBM Business School, auprès d’étudiants et d’entreprises.',
          "1 300 € de lots réunis en moins de deux mois pour un concours d'éloquence.",
        ],
      },
      { label: 'Ce que je cherche', text: "Un stage d'ingénieur d'affaires à partir d'avril 2027." },
    ],
    full: 'Voir le site complet',
  },

  sections: {
    presentation: {
      title: 'Qui je suis',
      short: 'Moi',
      // Le premier paragraphe sert d'accroche, en grand.
      text: [
        "J'ai grandi entre le comptoir de la boulangerie de mon père, à Wattrelos, et les bancs d'une prépa, à Lille. Deux mondes qui ne se ressemblent pas, et c'est justement ce qui m'a construit.",
        "À la boulangerie, j'ai servi mes premiers clients à 16 ans. J'y ai compris une chose simple, on ne revient pas seulement pour le pain, on revient parce qu'on a été bien reçu.",
        "En prépa ECG, j'ai appris l'autre versant, la rigueur, la régularité, et l'habitude de réfléchir avant de parler.",
        "L'IAE Lille m'a ensuite fait passer de la théorie au terrain. J'ai frappé aux portes à Tourcoing, enchaîné les appels à Wasquehal, convaincu des entreprises de soutenir un concours d'éloquence, jusqu'à présenter le projet sur scène devant plus de 200 personnes.",
        "De tout cela, je retiens une conviction. La vente qui m'intéresse ne se joue pas en un rendez-vous, elle se construit dans la durée. C'est pour ça que je veux devenir ingénieur d'affaires, puis Key Account Manager.",
      ],
      // Le ticket de caisse à côté du texte : une étape par paragraphe,
      // imprimée quand on arrive au paragraphe. Uniquement des faits
      // déjà présents sur le site.
      receipt: {
        head: 'Aïmen Bariout',
        sub: 'Métropole lilloise',
        steps: [
          [
            { k: 'Le comptoir', v: 'Wattrelos' },
            { k: 'Les bancs de prépa', v: 'Lille' },
          ],
          [{ k: 'Premiers clients', v: 'à 16 ans' }],
          [{ k: 'Prépa ECG', v: '2 ans' }],
          [
            { k: 'Tourcoing', v: 'les portes' },
            { k: 'Wasquehal', v: 'les appels' },
            { k: 'Éloquence', v: 'la scène, 200+' },
          ],
          [
            { k: 'Total', v: "Ingénieur d'affaires", total: true },
            { k: 'À suivre', v: 'Key Account Manager' },
          ],
        ],
        quote: 'Écouter, comprendre, et construire quelque chose qui tient debout.',
        hint: 'Faites-le pivoter',
      },
    },
    experiences: {
      title: 'Expériences commerciales',
      short: 'Expériences',
      intro:
        "Trois expériences, trois façons d'aller chercher un client. À sa porte, au téléphone, puis autour d'une table pour conclure un partenariat.",
    },
    construit: {
      title: "Ce qui m'a construit",
      short: 'Parcours',
      intro: "Avant la vente, il y a eu le comptoir et le tableau blanc. Ce que j'y ai appris me sert à chaque rendez-vous.",
    },
    formation: {
      title: 'Formation',
      short: 'Formation',
      intro: "Quatre étapes, posées l'une sur l'autre. Chacune m'a appris une façon de travailler.",
    },
    passions: {
      title: 'En dehors des cours',
      short: 'Passions',
      intro: 'Ce que je fais quand je ne travaille pas dit aussi comment je travaille.',
    },
    ensuite: {
      title: 'Où je vais',
      short: 'La suite',
      intro: 'Mon prochain chapitre commence en avril 2027, et je sais déjà où je veux aller.',
    },
  },

  // ----------------------------------------------------------
  //  EXPÉRIENCES COMMERCIALES (scroll horizontal)
  //  `shape` : chiffre dessiné par les particules dans le panneau.
  //  `visual` : animation propre au panneau (house, calls, gauge).
  //  `side` : côté du visuel, il alterne d'un panneau à l'autre.
  //  Dates et missions : conventions de stage.
  // ----------------------------------------------------------
  experiences: [
    {
      id: 'akali',
      label: 'Porte-à-porte, AKALI',
      shape: '300+',
      visual: 'house',
      side: 'right',
      role: 'Assistant Business Developer',
      where: 'AKALI Rénovation, Tourcoing',
      when: 'Du 18 juillet au 30 août 2025',
      hook: "Le porte-à-porte, c'est la vente sans filet. On a quelques secondes pour donner envie d'écouter.",
      number: { value: 300, prefix: 'Plus de ', suffix: '', after: ' foyers sensibilisés et accompagnés' },
      caption: 'foyers sensibilisés et accompagnés, porte après porte, sur leur projet de rénovation énergétique.',
      case: {
        context:
          "AKALI est une jeune entreprise de rénovation énergétique, installée à Tourcoing. Une nouvelle réglementation obligeait certains logements anciens à être rénovés énergétiquement. Beaucoup de propriétaires ne savaient pas par où commencer, c'est ce besoin qu'on venait combler.",
        missionsTitle: 'Mes missions',
        missions: [
          "Identifier des prospects et suivre le cycle de vente jusqu'à la proposition commerciale.",
          "Coordonner les missions de l'équipe terrain, avec le planning, les priorités et le reporting.",
          'Faire le lien entre les techniciens, les commerciaux et la direction.',
          'Mener une veille sur le secteur de la rénovation énergétique et proposer des axes de développement.',
          "Participer au pilotage de l'activité aux côtés du président, en réunion et dans le reporting de chaque semaine.",
        ],
        result:
          'Plus de 300 foyers sensibilisés et accompagnés, avec des résultats de conversion jugés dans la moyenne haute par mon tuteur.',
        skills: ['Prospection et négociation', 'Relation client', 'Analyse de marché', 'Organisation du terrain'],
        proofs: [
          {
            src: 'preuves/conventions/akali-1.jpg',
            label: 'Convention, page 1',
            alt: 'Première page de la convention de stage entre l’Université de Lille et AKALI Rénovation, données personnelles masquées',
            says: 'Le stage chez AKALI Rénovation, du 18 juillet au 30 août 2025, signé avec l’Université de Lille.',
            caption: 'Ma convention de stage. Les coordonnées et les données personnelles sont masquées.',
          },
          {
            src: 'preuves/conventions/akali-2.jpg',
            label: 'Les missions confiées',
            alt: 'Page de la convention AKALI listant les activités confiées et les compétences à développer',
            says: 'Les missions de ce cas, telles qu’elles sont écrites dans la convention.',
            caption: 'Convention de stage AKALI Rénovation, page 2.',
          },
        ],
      },
    },
    {
      id: 'ebm',
      label: 'Prospection téléphonique, EBM',
      shape: '1600',
      visual: 'calls',
      side: 'left',
      role: 'Assistant commercial',
      where: 'EBM Business School, Wasquehal',
      when: 'Automne 2025',
      hook: 'Au téléphone, on ne voit personne. Il faut accrocher en une phrase, puis ne rien oublier du suivi.',
      number: { value: 1600, prefix: 'Environ ', suffix: '', after: ' appels de prospection' },
      caption: "appels environ, à des étudiants et à des entreprises, chacun noté dans mon tableau de suivi.",
      case: {
        context:
          "EBM Business School est une école de Wasquehal. Mon rôle était d'aller chercher des étudiants, de leur présenter l'école, puis de les préparer à leurs entretiens. J'appelais aussi des entreprises, pour trouver des partenaires prêts à accueillir les alternants de l'école.",
        missionsTitle: 'Mes missions',
        missions: [
          'Prospecter et recruter des étudiants par téléphone.',
          'Appeler des entreprises pour trouver des partenaires qui accueillent les alternants.',
          'Présenter l’école et ce qu’elle propose, à des étudiants comme à des entreprises.',
          'Participer à un job dating.',
          'Animer des ateliers de préparation aux entretiens et accompagner les étudiants.',
        ],
        result: 'Environ 1 600 appels de prospection, tous tracés dans mon tableau de suivi.',
        skills: ['Volume et endurance', "Aisance à l'oral", 'Suivi de pipeline'],
        proofs: [
          {
            src: 'assets/ebm-tableau-extrait.jpg',
            label: 'Tableau de suivi',
            alt: 'Extrait du tableau de suivi de prospection, avec statuts, commentaires et dates de relance',
            caption: 'Extrait de mon tableau de suivi chez EBM. Les coordonnées des prospects sont masquées.',
            says: 'Chaque appel est noté, avec son statut, mon commentaire et la date de relance.',
          },
          {
            src: 'preuves/conventions/ebm-1.jpg',
            label: 'Convention, page 1',
            alt: 'Première page de la convention de période en milieu professionnel chez EBM, données personnelles masquées',
            says: 'La convention qui m’a accueilli chez EBM, à Wasquehal.',
            caption: 'Les coordonnées et les données personnelles sont masquées.',
          },
          {
            src: 'preuves/conventions/ebm-2.jpg',
            label: 'Les activités confiées',
            alt: 'Extrait de la convention EBM avec la période et la liste des activités confiées',
            says: 'Prospection, recrutement d’étudiants et d’entreprises, job dating, ateliers et coaching, tout est écrit noir sur blanc.',
            caption: 'Convention EBM, extrait de la page 2.',
          },
        ],
      },
    },
    {
      id: 'eloquence',
      label: "Partenariats, concours d'éloquence",
      shape: '1 300 €',
      visual: 'gauge',
      side: 'right',
      role: "Partenariats du concours d'éloquence",
      where: 'Projet Éloquence, IAE Lille',
      when: '2026-2027',
      hook: "Ici, rien à vendre. Un projet étudiant, et des entreprises à convaincre d'y croire.",
      number: { value: 1300, prefix: '', suffix: ' €', after: ' de lots en moins de deux mois' },
      caption: 'de lots réunis en moins de deux mois, grâce à des partenaires comme Boulanger.',
      case: {
        context:
          "À l'IAE Lille, j'ai fait partie de l'équipe qui a organisé un concours d'éloquence. Ma part, c'était surtout le démarchage. Pour récompenser les candidats, il fallait des lots, donc des entreprises prêtes à jouer le jeu, et il fallait aussi composer un jury.",
        missionsTitle: 'Le cycle',
        cycle: [
          { stage: 'Prospection', text: "J'ai démarché des entreprises, une par une, pour réunir les lots." },
          { stage: 'Conclusion', text: 'Des partenariats conclus, notamment avec Boulanger.' },
          { stage: 'Jury', text: "J'ai aussi participé à la recherche des membres du jury." },
          { stage: 'Sur scène', text: "Le soir de la finale, le 2 décembre 2026, j'ai présenté le projet devant plus de 200 personnes." },
        ],
        result: '1 300 € de lots réunis en moins de deux mois.',
        skills: ['Prospection', 'Partenariats', 'Persuasion', 'Prise de parole'],
        proofs: [
          {
            src: 'photos/eloquence-scene.jpg',
            label: 'Sur scène',
            alt: 'Aïmen debout sur scène devant l’écran « Concours Éloquence », face au public de la finale',
            says: 'Sur scène, le soir de la finale, pour présenter le projet devant plus de 200 personnes.',
            caption: 'Finale du concours d’éloquence, 2 décembre 2026.',
          },
          {
            src: 'photos/eloquence-equipe.jpg',
            label: "L'équipe",
            alt: 'L’équipe du projet Éloquence réunie autour d’un pupitre dans un amphithéâtre',
            says: 'Un projet mené en équipe, du premier appel au dernier lot.',
            caption: 'Toute l’équipe du projet Éloquence, moi compris.',
          },
          {
            src: 'photos/eloquence-partenaires-1.jpg',
            label: 'Les partenaires',
            alt: 'Visuel des lots offerts par Boulanger, Laser Game Evolution Lille, John Doe Escape Game, Cultura et Quiz Room',
            says: 'Boulanger, Cultura, Quiz Room et d’autres ont joué le jeu.',
            caption: 'Les lots des partenaires, annoncés sur Instagram.',
          },
          {
            src: 'photos/eloquence-partenaires-2.jpg',
            label: 'Les partenaires, suite',
            alt: 'Visuel des lots offerts par Le Grand Mix, le LaM, le Furet du Nord, le Théâtre du Nord et Metro Bowling Lille',
            says: 'Des lieux culturels de la métropole ont suivi, du LaM au Théâtre du Nord.',
            caption: 'Les lots des partenaires, annoncés sur Instagram.',
          },
          {
            src: 'photos/eloquence-affiche.jpg',
            label: "L'affiche",
            alt: 'Affiche « Le concours d’éloquence est de retour », édition 2026-2027, IAE Lille',
            says: 'Le concours, annoncé pour l’édition 2026-2027.',
            caption: 'L’affiche du concours, IAE Lille.',
          },
        ],
      },
    },
  ],

  // ----------------------------------------------------------
  //  CE QUI M'A CONSTRUIT : carte de la métropole + cartes
  //  `map` : lieux dans l'ordre du parcours (x, y dans un repère
  //  600 × 420, placés à peu près comme sur une vraie carte).
  // ----------------------------------------------------------
  built: {
    map: [
      { id: 'wattrelos', name: 'Wattrelos', x: 530, y: 125, note: 'La boulangerie de mon père' },
      { id: 'roubaix', name: 'Roubaix', x: 420, y: 195, note: 'Le bac, puis mes engagements' },
      { id: 'lille', name: 'Lille', x: 110, y: 365, note: "La prépa, puis l'IAE" },
      { id: 'tourcoing', name: 'Tourcoing', x: 340, y: 70, note: 'AKALI Rénovation' },
      { id: 'wasquehal', name: 'Wasquehal', x: 255, y: 265, note: 'EBM Business School' },
    ],
    cards: [
      {
        kind: 'job',
        stop: 'wattrelos',
        role: 'Employé polyvalent',
        where: 'La boulangerie de mon père, Wattrelos',
        period: 'De 16 à 20 ans',
        skill: 'Servir vite sans bâcler, garder le sourire quand la file s’allonge. C’est là que j’ai appris la relation client.',
      },
      {
        kind: 'job',
        stop: 'lille',
        role: 'Professeur particulier',
        where: 'Acadomia',
        skill: "Expliquer simplement et m'adapter à chaque élève. En rendez-vous client, c'est le même exercice.",
      },
      {
        kind: 'engagement',
        stop: 'roubaix',
        role: 'Engagé, à Roubaix et à Lille',
        items: [
          "Avec Act For Smile, à Lille, dans le cadre d'un projet de ma L3, j'ai créé des contenus et je suis intervenu dans des écoles contre le harcèlement.",
          "J'ai suivi le parcours Parole en Transition d'OSE Roubaix, de la Fresque du Climat à une prise de parole au siège du CESER Hauts-de-France.",
          "J'ai aussi donné du soutien scolaire à la Bibliothèque de Roubaix et participé à des distributions alimentaires.",
        ],
        // Pile de visuels qu'on feuillette.
        pile: [
          {
            src: 'assets/act-for-smile-instagram.jpg',
            alt: 'Publications de sensibilisation « Le saviez-vous ? » sur le compte Instagram d’Act For Smile',
            caption: "Les publications de sensibilisation d'Act For Smile, sur Instagram.",
          },
          {
            src: 'photos/act-for-smile-atelier.jpg',
            alt: 'Une élève écrit sur un post-it pendant une séance de sensibilisation au harcèlement',
            caption: 'Une des classes sensibilisées au harcèlement avec Act For Smile.',
          },
          {
            src: 'assets/diplome-ose-roubaix.jpg',
            alt: 'Diplôme du parcours Parole en Transition, OSE Roubaix',
            caption: 'Mon diplôme du parcours Parole en Transition, qui liste chaque étape.',
          },
          {
            src: 'photos/ceser-hemicycle.jpg',
            alt: 'L’hémicycle du CESER Hauts-de-France pendant un colloque, vu depuis les rangs',
            caption: "Le colloque au CESER Hauts-de-France, depuis l'hémicycle.",
          },
          {
            src: 'photos/ceser-groupe.jpg',
            alt: 'Photo de groupe devant le mur aux logos de la Région Hauts-de-France',
            caption: 'Photo de groupe au colloque du CESER Hauts-de-France.',
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------------
  //  FORMATION : quatre blocs égaux qui tombent et s'empilent
  //  (le Bac en bas, le Master en haut).
  // ----------------------------------------------------------
  socle: {
    blocks: [
      { years: '2022', title: 'Bac général', where: 'Lycée Saint Rémi, Roubaix, mention bien', quote: 'Les bases, à deux pas de chez moi.' },
      {
        years: '2022-2024',
        title: 'Prépa ECG',
        where: 'Lycée Gaston Berger, Lille, maths approfondies et ESH',
        quote: 'Deux ans à travailler chaque jour, donc la méthode et la régularité.',
      },
      {
        years: '2024-2025',
        title: 'Licence 3 Gestion et Sciences Sociales',
        where: 'IAE Lille, mention assez bien',
        quote: 'Les bases de la gestion, puis mes premières portes chez AKALI.',
      },
      { years: 'Depuis 2026', title: 'Master Management Business Unit', where: 'IAE Lille', quote: 'La vision business, avec le terrain en parallèle.' },
    ],
    band: [
      { label: 'Mémoire', text: "L'IA et la redistribution des compétences dans la vente B2B" },
    ],
    // Compétences, toutes visibles. `proof` dit ce qui s'ouvre au clic :
    // - 'case-…' : le cas complet d'une expérience ;
    // - 'project' : la slide du diagnostic OpenAI ;
    // - un fichier ('preuves/….jpg' ou '.pdf') : il devient cliquable
    //   tout seul dès qu'il est déposé dans public/preuves/. Tant qu'il
    //   manque, la compétence reste du texte simple.
    skillsTitle: 'Compétences',
    skillsHint: 'Touchez une compétence pour voir sa preuve.',
    skills: [
      {
        group: 'Vente',
        items: [
          { label: 'Prospection terrain', proof: 'case-akali' },
          { label: 'Prospection téléphonique', proof: 'case-ebm' },
          { label: 'Suivi de pipeline', proof: 'case-ebm' },
          { label: 'Partenariats', proof: 'case-eloquence' },
          { label: 'Prise de parole', proof: 'case-eloquence' },
          { label: 'Analyse de marché', proof: 'project' },
        ],
      },
      {
        group: 'Outils',
        items: [
          { label: 'HubSpot, les bases', proof: 'preuves/hubspot.jpg' },
          { label: 'Power BI, les bases', proof: 'preuves/power-bi.jpg' },
          { label: 'Power Query, en apprentissage', proof: 'preuves/power-query.jpg' },
          { label: 'Pack Office', proof: 'preuves/pack-office.jpg' },
          { label: 'Certification PIX', proof: 'preuves/pix.pdf' },
        ],
      },
      {
        // Badges Claude Academy, en image. On passe de l'un à l'autre
        // avec les flèches de l'image agrandie.
        group: 'IA, badges Claude Academy',
        items: [
          // `verify` : le lien officiel imprimé sous chaque badge.
          {
            label: 'Claude 101',
            proof: 'preuves/ia/claude-101.jpg',
            verify: 'https://academy.claude.com/verify/3b836918b510362ee6649c3b28f7e0ba',
          },
          {
            label: 'Claude Code 101',
            proof: 'preuves/ia/claude-code-101.jpg',
            verify: 'https://academy.claude.com/verify/f53f92db751c884d7459c0181214c916',
          },
          {
            label: 'AI Fluency, cadre et fondamentaux',
            proof: 'preuves/ia/ai-fluency.jpg',
            verify: 'https://academy.claude.com/verify/41896d6fc9247d7bee99c193f9f89c5f',
          },
          {
            label: "Capacités et limites de l'IA",
            proof: 'preuves/ia/ai-capabilities.jpg',
            verify: 'https://academy.claude.com/verify/74df1aa060b0d7565e445c80dd04d278',
          },
        ],
      },
      {
        group: 'Langues et permis',
        items: [{ label: 'Anglais B2' }, { label: 'Espagnol B2' }, { label: 'Permis B, en cours' }],
      },
    ],
    projectsTitle: 'Projets de cours',
    project: {
      title: "Diagnostic stratégique d'OpenAI",
      role: 'Projet en solo, cours de stratégie, IAE Lille',
      text: "Seul sur ce projet, j'ai analysé OpenAI de l'intérieur et de l'extérieur, de la collecte des données jusqu'aux recommandations.",
      image: { src: 'assets/openai-diagnostic.jpg', alt: 'Slide de couverture du diagnostic stratégique OpenAI', w: 1600, h: 899 },
      link: { href: 'https://drive.google.com/file/d/1Xacvjb3TnGZDBAnN50M165m-T0v9Z4T4/view', label: 'Voir le deck, 26 slides' },
    },
    otherProjects: [
      'La Vie est Belt, l’histoire d’une innovation roubaisienne racontée en groupe.',
      '« L’Afrique intéresse le monde », un exposé de géopolitique en binôme.',
    ],
  },

  // ----------------------------------------------------------
  //  EN DEHORS DES COURS
  // ----------------------------------------------------------
  interests: [
    {
      name: 'Échecs',
      model: 'echecs',
      detail: { value: 1500, after: ' Elo sur Chess.com' },
      reveals: 'Aux échecs comme en négociation, on prévoit la réponse avant de jouer.',
      puzzle: true,
    },
    { name: 'Piano', model: 'piano', reveals: "Au piano, on reprend le même passage jusqu'à ce qu'il tienne. C'est ma discipline." },
    {
      name: 'Football',
      model: 'football',
      reveals: "Au foot, personne ne gagne seul. J'aime ce collectif, et je le cherche aussi dans une équipe commerciale.",
    },
    { name: 'Montage vidéo', model: 'montage', reveals: "Monter une vidéo, c'est raconter une histoire en coupant tout ce qui ne sert pas." },
  ],
  // Problème d'échecs : mat en un coup, les blancs jouent. Le moteur
  // (chess.js) explique chaque coup raté avec la défense noire.
  puzzle: {
    open: 'Un problème en un coup ?',
    title: 'Mat en un coup',
    prompt: 'Les blancs jouent et font mat en un coup. Touchez une pièce blanche, puis sa case d’arrivée, ou faites-la glisser.',
    position: {
      a8: 'wR', a7: 'wR', b7: 'wQ', h7: 'wN', g4: 'wN', d4: 'wB', c2: 'wB', c3: 'wP', a2: 'wP', b2: 'wK',
      b8: 'bR', g8: 'bK', h2: 'bQ',
    },
    solution: { from: 'b7', to: 'b3' },
    success: "Bien vu, Db3 est mat. Anticiper, c'est aussi ce que je fais avant un rendez-vous.",
    otherMate: 'Mat aussi, bien joué. Le problème attendait pourtant Db3, plus élégant, car il profite du clouage de la tour noire.',
    solved: 'Db3, échec et mat.',
    explain: [
      'La dame attaque le roi noir sur la diagonale b3-g8, tout en restant sur la colonne b, où elle protège toujours votre roi de la tour b8.',
      'La tour en b8 pourrait la prendre, mais elle est clouée, car si elle quittait la huitième rangée, la tour blanche en a8 mettrait son propre roi en échec.',
      'Le roi n’a aucune case de fuite, puisque le cavalier h7 tient f8, le fou d4 tient g7 et h8, la dame tient f7, et la tour a7 protège le cavalier h7.',
    ],
    solve: 'Voir la solution',
    retry: 'Réessayer',
    close: 'Revenir aux passions',
  },

  // ----------------------------------------------------------
  //  OÙ JE VAIS
  // ----------------------------------------------------------
  next: [
    {
      id: 'stage',
      label: 'Stage, avril 2027',
      big: 'Avril 2027',
      title: 'Prochain chapitre, mon stage',
      text: "Je cherche un stage d'ingénieur d'affaires à partir d'avril 2027.",
      cta: { label: 'Me proposer un stage', href: '#contact' },
    },
    {
      id: 'kam',
      label: 'Objectif KAM 2030',
      big: '2029-2030',
      title: 'Objectif Key Account Manager',
      hook: "Ingénieur d'affaires d'abord, Key Account Manager ensuite.",
      text: "L'IA change la façon de vendre en B2B, c'est le sujet de mon mémoire. Je veux comprendre ce qu'elle va redistribuer entre les commerciaux et les outils, et je m'y forme déjà avec les badges de la Claude Academy.",
      shape: 'KAM 2030',
      caption: { sr: 'KAM 2030.', text: 'Key Account Manager, vers 2029-2030.' },
    },
  ],

  // ----------------------------------------------------------
  //  CONTACT
  // ----------------------------------------------------------
  contact: {
    title: 'Parlons de ce que je peux apporter à votre équipe.',
    intro: 'Un email suffit pour lancer la conversation, et mon CV est juste ici.',
    short: 'Contact',
    cta: "M'écrire un email",
    copy: "Copier l'adresse",
    copied: 'Adresse copiée',
    email: 'aimenbariout@gmail.com',
    phone: '07 81 06 47 27',
    phoneHref: 'tel:+33781064727',
    linkedin: 'https://www.linkedin.com/in/aimen-bariout',
    linkedinLabel: 'linkedin.com/in/aimen-bariout',
    cv: 'assets/cv.pdf',
    cvLabel: 'Télécharger mon CV',
    footer: 'Aïmen Bariout, 2026',
  },
};
