// ============================================================
//  CONTENU DU SITE
//  Tous les textes sont ici. Modifier ce fichier suffit pour
//  changer ce qui s'affiche, sans toucher au reste du code.
//
//  Règles (voir BRIEF.md) :
//  - aucun chiffre, client ou expérience inventé ;
//  - une info manquante reste marquée [À COMPLÉTER] ;
//  - pas de tiret long dans les textes.
// ============================================================

export const content = {
  meta: {
    title: "Aïmen Bariout, futur ingénieur d'affaires",
    description:
      "Portfolio d'Aïmen Bariout, étudiant en Master 1 Management Business Unit à l'IAE Lille. Prospection terrain, résultats chiffrés et objectif Key Account Manager.",
  },

  hero: {
    name: 'Aïmen Bariout',
    // Accroche proposée dans le brief, à ajuster si besoin.
    tagline: "Futur ingénieur d'affaires, je transforme le terrain en résultats.",
    context: 'Master 1 Management Business Unit, IAE Lille.',
    start: { label: 'Commencer en 2022', target: '#akali' },
    contact: { label: 'Contact', target: '#contact' },
  },

  // Index de navigation, dans l'ordre du scroll.
  // `num` est affiché ; les sections sans numéro gardent un libellé court.
  index: [
    { id: 'accueil', num: '00', label: 'Accueil' },
    { id: 'akali', num: '01', label: 'AKALI' },
    { id: 'ebm', num: '02', label: 'EBM' },
    { id: 'eloquence', num: '03', label: 'Éloquence' },
    { id: 'stage', num: '04', label: 'Avril 2027' },
    { id: 'kam', num: '05', label: 'KAM 2030' },
    { id: 'construit', num: '', label: 'Ce qui m’a construit', short: 'Parcours' },
    { id: 'socle', num: '', label: 'Le socle', short: 'Socle' },
    { id: 'contact', num: '06', label: 'Contact' },
  ],

  // ----------------------------------------------------------
  //  NIVEAU 1, LE CŒUR DE MÉTIER
  //  `steps` : formes que dessinent les particules en arrivant sur
  //  le chapitre. `shape` est un texte, ou 'field' (champ diffus),
  //  ou 'network' (réseau de nœuds). `color` : 'rose' est réservé
  //  aux résultats chiffrés, 'violet' pour le reste.
  //  `caption` : texte qui accompagne la forme (sr = début lu par
  //  les lecteurs d'écran, puisque la forme est invisible pour eux).
  //  Les éléments marqués « ancien site » viennent du portfolio v1.
  // ----------------------------------------------------------
  chapters: [
    {
      id: 'akali',
      steps: [
        {
          shape: '300+',
          color: 'rose',
          caption: {
            sr: 'Plus de 300',
            text: 'foyers sensibilisés et accompagnés sur des solutions de rénovation énergétique.',
          },
        },
      ],
      role: 'Assistant Business Developer',
      company: 'AKALI Rénovation',
      place: 'Tourcoing',
      duration: '2 mois',
      period: '[À COMPLÉTER : dates]',
      did: [
        "J'ai sensibilisé et accompagné plus de 300 foyers sur des solutions de rénovation énergétique.",
        "J'ai contribué au pilotage de la prospection terrain et à la veille marché.",
      ],
      case: {
        // ancien site
        context: 'Entreprise de rénovation énergétique, dans un contexte de nouvelles normes réglementaires.',
        // ancien site
        mission: 'Analyse de marché et prospection terrain en porte-à-porte.',
        result: 'Plus de 300 foyers sensibilisés et accompagnés.',
        // ancien site
        skills: ['Analyse de marché', 'Argumentation commerciale terrain'],
      },
    },
    {
      id: 'ebm',
      steps: [
        {
          shape: '1600',
          color: 'rose',
          caption: {
            sr: 'Environ 1 600.',
            text: "C'est à peu près le nombre d'appels de prospection passés auprès d'étudiants.",
          },
        },
      ],
      role: 'Assistant Commercial',
      company: 'EBM Business School',
      place: 'Wasquehal',
      duration: '1 mois',
      period: '[À COMPLÉTER : dates]',
      did: ["Environ 1 600 appels de prospection auprès d'étudiants.", 'Participation à un job dating.'],
      case: {
        // ancien site
        context: "Mission de développement commercial B2B et B2C : prospection d'entreprises et d'étudiants.",
        mission: "Prospection téléphonique auprès d'étudiants.",
        // ancien site
        extra: ['Environ 50 contacts avec des entreprises partenaires.'],
        result: 'Environ 1 600 appels de prospection en un mois.',
        // ancien site
        proof: {
          src: '/assets/ebm-tableau-extrait.jpg',
          alt: 'Extrait du tableau de suivi de prospection : statuts, commentaires et dates de relance',
          caption: 'Extrait du tableau de suivi, coordonnées des prospects masquées.',
        },
        // ancien site
        skills: ['Volume et endurance commerciale', "Aisance à l'oral", 'Suivi de pipeline'],
      },
    },
    {
      id: 'eloquence',
      steps: [
        {
          shape: '1 300 €',
          color: 'rose',
          caption: {
            sr: '1 300 euros',
            text: 'de lots réunis en moins de deux mois, grâce à des partenariats avec des enseignes comme Boulanger.',
          },
        },
      ],
      role: "Concours d'éloquence",
      company: 'Projet Éloquence, IAE Lille',
      place: '',
      duration: '',
      period: '2026-2027',
      did: [
        "J'ai participé à l'organisation d'un concours d'éloquence.",
        "J'ai démarché des entreprises pour obtenir des lots.",
      ],
      case: {
        context: "Organisation d'un concours d'éloquence à l'IAE Lille, avec des lots à réunir auprès d'entreprises.",
        mission: '[À COMPLÉTER : ton rôle exact]',
        // Présenté comme un cycle commercial (étapes réelles, dans l'ordre).
        cycle: [
          { stage: 'Prospection', text: "Démarchage d'entreprises pour obtenir des lots." },
          { stage: 'Négociation', text: '[À COMPLÉTER : ce que tu as négocié, et avec qui]' },
          {
            stage: 'Conclusion',
            text: 'Partenariats conclus, notamment avec Boulanger. [À COMPLÉTER : autres partenaires]',
          },
        ],
        result: '1 300 € de lots réunis en moins de deux mois.',
        skills: ['Prospection', 'Négociation', 'Partenariats'],
      },
    },
    {
      id: 'stage',
      steps: [{ shape: 'field', color: 'violet' }],
      role: 'Prochain chapitre, avril 2027',
      company: "Stage de fin de M1, ingénieur d'affaires",
      place: '',
      duration: '',
      period: "À partir d'avril 2027",
      next: true, // carte « prochain chapitre », sans étude de cas
      did: ['[À COMPLÉTER : entreprise et missions]'],
    },
    {
      id: 'kam',
      steps: [
        { shape: 'network', color: 'violet' },
        {
          shape: 'KAM 2030',
          color: 'violet',
          caption: { sr: 'KAM 2030.', text: 'Objectif : Key Account Manager, vers 2029-2030.' },
        },
      ],
      role: 'Objectif Key Account Manager',
      company: "Après l'ingénierie d'affaires, la gestion de comptes clés",
      place: '',
      duration: '',
      period: 'Vers 2029-2030',
      did: [
        "Je vise d'abord un poste d'ingénieur d'affaires, puis de Key Account Manager vers 2029-2030.",
        "Je m'intéresse beaucoup à l'IA appliquée à la vente B2B. C'est le thème de mon mémoire : l'IA et la redistribution des compétences dans la vente B2B.",
      ],
    },
  ],

  // ----------------------------------------------------------
  //  NIVEAU 2, CE QUI M'A CONSTRUIT
  //  Grille sobre, sans particules. Pour chaque expérience, la
  //  compétence transférable vers la vente (`skill`) est mise en avant.
  //  `size` : 'large' ou 'medium', taille de la carte dans la grille.
  // ----------------------------------------------------------
  built: {
    title: "Ce qui m'a construit",
    jobs: [
      {
        role: 'Employé polyvalent',
        where: 'Boulangerie familiale, Wattrelos',
        period: 'De 16 à 20 ans',
        skill: 'La relation client au quotidien, la rigueur et la gestion du rush.',
        size: 'large',
      },
      {
        role: 'Professeur particulier',
        where: 'Acadomia',
        period: '[À COMPLÉTER : période]',
        skill: "Savoir expliquer simplement et s'adapter à son interlocuteur, ce qu'on fait aussi en rendez-vous client.",
        size: 'medium',
      },
    ],
    // Emplacements visibles tant que l'info manque.
    todo: [
      "[À COMPLÉTER : l'expérience « le gelé » si elle existe, ou à supprimer]",
      '[À COMPLÉTER, optionnel : achat-revente sur Vinted, pour la négociation et le sens des marges]',
    ],

    // Repris de l'ancien site.
    projectsTitle: 'Projets de cours',
    projects: [
      {
        title: "Diagnostic stratégique d'OpenAI",
        role: 'Projet en solo, cours de stratégie, IAE Lille',
        text: "Analyse externe et interne d'OpenAI, de la collecte des données jusqu'aux recommandations stratégiques.",
        image: {
          src: '/assets/openai-diagnostic.jpg',
          alt: 'Slide de couverture du diagnostic stratégique OpenAI',
          w: 1600,
          h: 899,
        },
        link: {
          href: 'https://drive.google.com/file/d/1Xacvjb3TnGZDBAnN50M165m-T0v9Z4T4/view',
          label: 'Voir le deck, 26 slides en PDF',
        },
        size: 'large',
      },
      {
        title: "Management de l'innovation : La Vie est Belt",
        role: 'Projet de groupe, ma partie : la séquence 3 (2016-2017)',
        text: "Étude du processus d'innovation d'Hubert Motte, fondateur de La Vie est Belt à Roubaix. J'ai présenté l'émergence de l'idée pendant un voyage en Colombie, puis le lancement de l'activité avec 300 €.",
        image: {
          src: '/assets/vie-est-belt-sequence3.jpg',
          alt: "Slide de la séquence 3 : l'émergence d'une idée prometteuse",
          w: 1600,
          h: 899,
        },
        size: 'medium',
      },
      {
        title: 'Géopolitique : « L’Afrique intéresse le monde »',
        role: 'Exposé en binôme, 15 slides présentées sur 31',
        text: "Ma partie : le dynamisme économique de l'Afrique et les relations Afrique-Chine.",
        size: 'medium',
      },
    ],

    engagementsTitle: 'Engagements',
    engagements: [
      {
        title: 'Act For Smile',
        text: 'Création de contenus et interventions en milieu scolaire sur le harcèlement.',
        image: {
          src: '/assets/act-for-smile-instagram.jpg',
          alt: 'Publications de sensibilisation « Le saviez-vous ? » sur le compte Instagram d’Act For Smile',
          w: 1000,
          h: 1444,
        },
      },
      {
        title: 'Parcours OSE Roubaix, Parole en Transition',
        text: 'Diplôme de parcours : Fresque du Climat, prise de parole au siège du CESER Hauts-de-France, immersion professionnelle dans une fondation boulangère, atelier cuisine et job dating.',
        image: {
          src: '/assets/diplome-ose-roubaix.jpg',
          alt: 'Diplôme du parcours Parole en Transition, OSE Roubaix',
          w: 1175,
          h: 815,
        },
      },
      {
        title: 'Actions solidaires',
        text: 'Distribution alimentaire, soutien scolaire à la Bibliothèque de Roubaix.',
      },
    ],

    interestsTitle: 'En dehors des cours',
    interests: [
      { name: 'Échecs', detail: '1500 Elo sur Chess.com' },
      { name: 'Piano' },
      { name: 'Football' },
      { name: 'Montage vidéo' },
    ],
  },

  // ----------------------------------------------------------
  //  NIVEAU 3, LE SOCLE
  //  Les particules tombent et forment quatre blocs de même taille.
  //  Un clic sur un bloc ouvre son détail. Ordre chronologique.
  // ----------------------------------------------------------
  socle: {
    title: 'Le socle',
    step: {
      shape: 'socle',
      color: 'violet',
      caption: { text: 'Quatre étapes de formation, le socle sur lequel repose tout le parcours.' },
    },
    blocks: [
      {
        id: 'bac',
        title: 'Bac général',
        years: '2022',
        quote: 'Les bases.',
        details: ['Mention bien', 'Lycée Saint Rémi, Roubaix'],
      },
      {
        id: 'prepa',
        title: 'Prépa ECG',
        years: '2022-2024',
        quote: 'La méthode et la régularité.',
        details: ['Maths approfondies et ESH', 'Lycée Gaston Berger, Lille'],
      },
      {
        id: 'licence',
        title: 'Licence 3 Gestion et Sciences Sociales',
        years: '2024-2025',
        quote: 'Les bases de la gestion.',
        details: ['Mention assez bien', 'IAE Lille'],
      },
      {
        id: 'master',
        title: 'Master Management Business Unit',
        years: 'Depuis 2026',
        quote: 'La vision business et le terrain.',
        details: ['Master 1 MBU', 'IAE Lille'],
      },
    ],
    // Bande discrète sous le socle.
    band: [
      { label: 'Langues', text: 'Anglais B2, espagnol B2' },
      { label: 'Outils', text: 'HubSpot et Power BI (bases), Pack Office, certification PIX' },
      { label: 'Mémoire', text: 'IA et redistribution des compétences dans la vente B2B' },
    ],
  },

  // ----------------------------------------------------------
  //  06, CONTACT
  // ----------------------------------------------------------
  contact: {
    title: 'Contact',
    cta: 'Échangeons', // bouton principal, ouvre un email
    email: 'aimenbariout@gmail.com',
    phone: '07 81 06 47 27',
    phoneHref: 'tel:+33781064727',
    linkedin: 'https://www.linkedin.com/in/aimen-bariout',
    linkedinLabel: 'linkedin.com/in/aimen-bariout',
    cv: '/assets/cv.pdf',
    cvLabel: 'Télécharger mon CV',
    cvNote: '[À CONFIRMER : CV à jour ?]',
    footer: 'Aïmen Bariout, 2026',
  },
};
