// French strings of the guided tour and the first lesson tip.

export const TOUR_MESSAGES = {
  welcomeTitle: (username: string) => `Bonjour ${username} !`,
  welcomeText: 'Bienvenue sur pupitre ! Je vais vous faire visiter la plateforme en quelques étapes.',
  start: "C'est parti !",
  later: 'Plus tard',
  close: 'Fermer la visite',
  laterToast: 'Vous pourrez relancer la visite depuis le menu.',
  skippedToast: 'Visite interrompue. Relancez-la depuis le menu quand vous voulez.',
  previous: 'Précédent',
  next: 'Suivant',
  finish: 'Terminer',
  skip: 'Passer la visite',
  skipTip: 'Passer',
  waiting: '…',
  announce: (n: number, total: number, title: string) => `Étape ${n} sur ${total} : ${title}`,
} as const;

type StepText = { title: string; text: string };

export const TOUR_STEP_TEXTS: Record<string, StepText> = {
  catalogue: {
    title: 'Le catalogue',
    text: 'Tous les cours sont ici. Cherchez par titre, ou filtrez par catégorie et par niveau.',
  },
  'course-card': { title: 'Un cours', text: 'Chaque carte est un cours. Ouvrons celui-ci ensemble.' },
  'course-action': {
    title: "S'inscrire",
    text: "Inscrivez-vous ici pour commencer. Ensuite, ce bloc affiche votre progression et l'XP du cours.",
  },
  'course-modules': {
    title: 'Le programme',
    text: 'Une fois inscrit, les modules s’affichent ici, à suivre dans l’ordre.',
  },
  'my-courses': {
    title: 'Mes cours',
    text: 'Retrouvez vos cours et votre progression, et reprenez là où vous vous êtes arrêté.',
  },
  paths: {
    title: 'Mes parcours',
    text: 'Des cours à suivre dans l’ordre : le suivant s’ouvre quand le précédent est terminé.',
  },
  menu: {
    title: 'Le menu',
    text: 'Tout le reste est ici : vos groupes, badges, XP et compétences, le classement et l’agenda.',
  },
  manager: { title: 'Mon espace', text: 'Suivez vos membres, vos groupes et leurs parcours.' },
  admin: {
    title: 'Administration',
    text: 'Gérez les utilisateurs, les cours et les paramètres de la plateforme.',
  },
  end: {
    title: "C'est tout !",
    text: 'Bon apprentissage ! Vous pouvez relancer cette visite depuis le menu (« Visite guidée »).',
  },
  'lesson-modules': {
    title: 'Les modules',
    text: 'Le programme du cours. La coche indique les modules terminés.',
  },
  'lesson-content': { title: 'La leçon', text: 'Lisez à votre rythme : votre progression est enregistrée.' },
  'lesson-nav': {
    title: 'Avancer',
    text: 'Passez au module suivant ici. Quand un quiz est demandé, validez-le pour continuer.',
  },
};
