/**
 * Textes d'origine du site public. Le back-office les modifie (Réglages, « Page d'accueil » et « Pages légales ») ;
 * ce fichier sert de valeur de départ, et de secours si l'API ne répond pas. Le même fichier existe dans l'API et dans le site.
 * Pages légales : une ligne « ## Titre » fait un intertitre, « - » une liste, « 1. » une liste numérotée, **gras**, [texte](lien), {email} l'adresse de contact.
 */
export const LANDING = {
  "hero": {
    "image": "/img/priere.jpg",
    "alt": "Une femme en prière pendant un culte"
  },
  "seal": "Se rencontrer ✦ prier ✦ grandir ✦ ensemble dans la foi ✦",
  "footer": "Des rencontres chrétiennes sérieuses, une communauté qui prie ensemble, des événements et de quoi nourrir sa foi chaque jour.",
  "wordsA": [
    "Rencontre",
    "Prière",
    "Mariage",
    "Louange",
    "Fidélité",
    "Famille"
  ],
  "wordsB": [
    "Communauté",
    "Foi",
    "Témoignages",
    "Événements",
    "Espérance",
    "Amen"
  ],
  "reasons": {
    "title": "On ne vient pas tous pour la même raison",
    "text": "À l'inscription, chacun dit ce qu'il vient chercher, une ou plusieurs raisons. Seuls ceux qui cherchent l'âme sœur apparaissent dans l'espace Rencontres.",
    "items": {
      "mariage": {
        "label": "Mariage",
        "chip": "C'est réciproque !",
        "image": "/img/rencontre.jpg",
        "alt": "Un couple chrétien souriant",
        "title": "Trouver l'âme sœur",
        "text": "Rencontrer un célibataire chrétien qui partage votre foi, pour une relation sérieuse en vue du mariage."
      },
      "amis": {
        "label": "Amitié",
        "chip": "Demande d'ami acceptée",
        "image": "/img/amis.jpg",
        "alt": "Trois amies qui rient ensemble",
        "title": "Se faire des amis",
        "text": "Des frères et sœurs avec qui échanger, s'écrire et partager sa foi au quotidien."
      },
      "priere": {
        "label": "Prière",
        "chip": "Amen, on prie pour vous",
        "image": "/img/priere.jpg",
        "alt": "Une femme en prière pendant un culte",
        "title": "Être porté dans la prière",
        "text": "Confier une intention, écrite ou audio, et recevoir le soutien de toute la communauté."
      },
      "foi": {
        "label": "Foi",
        "chip": "Votre pensée du jour est prête",
        "image": "/img/foi.jpg",
        "alt": "Une jeune femme qui prie devant sa bible",
        "title": "Grandir dans sa foi",
        "text": "Une pensée du jour, des enseignements et des quiz bibliques pour approfondir sa vie chrétienne."
      },
      "oeuvres": {
        "label": "Engagement",
        "chip": "Action caritative ce samedi",
        "image": "/img/oeuvres.jpg",
        "alt": "Des mains qui servent des assiettes de nourriture à des enfants",
        "title": "Servir et s'engager",
        "text": "Des actions caritatives, du bénévolat et des événements chrétiens près de chez vous."
      }
    }
  },
  "profiles": {
    "title": "Des célibataires qui veulent s'engager",
    "text": "Ici, tout le monde cherche la même chose : une relation sérieuse, bâtie sur la foi, qui mène au mariage.",
    "note": "Profils d'exemple, pour illustrer l'application.",
    "list": [
      {
        "image": "/img/p/f1.jpg",
        "name": "Grâce",
        "age": 27,
        "city": "Abidjan",
        "confession": "Évangélique",
        "certified": true
      },
      {
        "image": "/img/p/m1.jpg",
        "name": "Samuel",
        "age": 31,
        "city": "Dakar",
        "confession": "Catholique",
        "certified": false
      },
      {
        "image": "/img/p/f2.jpg",
        "name": "Esther",
        "age": 29,
        "city": "Douala",
        "confession": "Protestante",
        "certified": false
      },
      {
        "image": "/img/p/m2.jpg",
        "name": "David",
        "age": 33,
        "city": "Lomé",
        "confession": "Évangélique",
        "certified": true
      },
      {
        "image": "/img/p/f4.jpg",
        "name": "Ruth",
        "age": 26,
        "city": "Kinshasa",
        "confession": "Catholique",
        "certified": false
      },
      {
        "image": "/img/p/m3.jpg",
        "name": "Joël",
        "age": 30,
        "city": "Cotonou",
        "confession": "Pentecôtiste",
        "certified": false
      },
      {
        "image": "/img/p/f6.jpg",
        "name": "Naomi",
        "age": 28,
        "city": "Paris",
        "confession": "Protestante",
        "certified": true
      },
      {
        "image": "/img/p/m5.jpg",
        "name": "Élie",
        "age": 34,
        "city": "Montréal",
        "confession": "Catholique",
        "certified": false
      }
    ]
  },
  "pillars": {
    "rencontre": {
      "image": "/img/rencontre.jpg",
      "alt": "Un couple chrétien souriant",
      "title": "Rencontrer quelqu'un qui partage votre foi",
      "text": "Chaque profil dit ce qui compte vraiment : la confession, la pratique, le projet de mariage et son échéance. Vous savez à qui vous parlez avant le premier message.",
      "points": [
        "Des profils pensés pour le mariage, pas pour passer le temps",
        "La conversation s'ouvre quand l'intérêt est réciproque",
        "Des filtres par confession, pays, ville et projet de vie"
      ]
    },
    "communaute": {
      "image": "/img/communaute.jpg",
      "alt": "Un groupe d'amis réunis après un culte",
      "title": "Une communauté, même avant de trouver l'amour",
      "text": "Publiez un témoignage, confiez une intention de prière, répondez « Amen » à celle d'un autre. Les événements chrétiens près de chez vous se réservent en quelques gestes.",
      "points": [
        "Témoignages, prières écrites ou audio, stories",
        "Concerts, veillées, retraites et rencontres de célibataires",
        "Billets payés par Mobile Money ou par carte"
      ]
    },
    "foi": {
      "image": "/img/foi.jpg",
      "alt": "Une jeune femme en prière devant sa bible",
      "title": "De quoi nourrir votre foi chaque jour",
      "text": "Une pensée du jour vous attend chaque matin. Des fiches préparent au couple chrétien, des quiz font réviser la Bible, des prédications se regardent quand vous avez dix minutes.",
      "points": [
        "Un verset et une méditation, tous les jours de l'année",
        "Des fiches sur les fiançailles, la prière à deux, la famille",
        "Des quiz bibliques de tous niveaux"
      ]
    }
  },
  "thought": {
    "label": "La pensée du jour, chaque matin dans l'application"
  },
  "trust": {
    "title": "Chercher l'amour demande de la confiance",
    "items": [
      {
        "title": "Des comptes certifiés",
        "text": "Un membre peut prouver son identité avec une pièce et un selfie. Notre équipe vérifie chaque demande à la main, et un badge le signale sur son profil."
      },
      {
        "title": "Un signalement en deux gestes",
        "text": "Profil douteux, propos déplacés, demande d'argent : chaque signalement est lu par un modérateur, qui peut suspendre ou fermer un compte."
      },
      {
        "title": "Vos données restent les vôtres",
        "text": "Vos documents de certification ne sont jamais publics. Vous pouvez supprimer votre compte et vos données à tout moment, depuis l'application."
      }
    ]
  },
  "events": {
    "title": "Prochains événements",
    "text": "Les places se réservent dans l'application."
  },
  "premium": {
    "title": "L'essentiel est gratuit",
    "text": "S'inscrire, créer son profil, liker, discuter après un match, prier et lire la pensée du jour ne coûtent rien. Premium vous fait gagner du temps.",
    "discovery": "Parcourir tous les profils dans l'onglet Découverte",
    "seeLikes": "Voir qui vous a liké",
    "unlimitedLikes": "Liker sans limite quotidienne",
    "advancedFilters": "Filtrer plus finement les profils",
    "longerVoice": "Envoyer des messages vocaux plus longs",
    "morePrayers": "Confier plus d'intentions de prière"
  },
  "download": {
    "title": "Votre histoire peut commencer ici",
    "text": "L'inscription est gratuite. Il faut avoir 18 ans et chercher une relation sérieuse."
  }
};

export const LEGAL = {
  "conditions": {
    "title": "Conditions d'utilisation",
    "updated": "14 décembre 2026",
    "text": "En créant un compte CoeurUni, vous acceptez les règles ci-dessous. Elles existent pour que chacun puisse chercher une relation sérieuse en confiance.\n\n## Qui peut s'inscrire\n\n- Vous avez 18 ans ou plus.\n- Vous êtes célibataire, veuf ou divorcé, et vous cherchez une relation sérieuse.\n- Vous créez un seul compte, à votre nom, avec des informations et des photos vraies.\n\n## Ce qui est interdit\n\n- Se faire passer pour quelqu'un d'autre ou publier les photos d'une autre personne.\n- Demander de l'argent à un membre, sous quelque forme que ce soit.\n- Harceler, insulter, menacer, ou tenir des propos haineux ou à caractère sexuel.\n- Faire de la publicité, du démarchage ou du prosélytisme agressif.\n- Publier un contenu dont vous ne détenez pas les droits.\n\nUn compte qui enfreint ces règles peut être suspendu ou fermé, sans remboursement de l'abonnement en cours.\n\n## Certification\n\nLa certification confirme que la personne correspond à la pièce d'identité fournie. Elle ne garantit pas ses intentions : restez prudent, et ne transmettez jamais d'argent à une personne rencontrée dans l'application.\n\n## Offres payantes\n\n- **Premium et Boost** : le prix et la durée sont affichés avant le paiement. L'accès est ouvert dès la confirmation du paiement et se termine à la date indiquée.\n- **CoeurUni Pro**, pour les organisateurs : il permet de proposer des événements sans limite et de suivre les ventes.\n- **Billets d'événements** : des frais de service s'ajoutent au prix du billet et sont affichés avant le paiement. Si un événement est annulé, les billets payés sont remboursés.\n\n## Événements\n\nLes événements proposés par des membres sont relus par notre équipe avant leur publication. L'organisateur reste seul responsable du déroulement de son événement.\n\n## Vos contenus\n\nVos publications vous appartiennent. Vous nous autorisez à les afficher dans l'application pour les autres membres. Nous pouvons retirer un contenu signalé qui enfreint ces conditions.\n\n## Fin du compte\n\nVous pouvez [supprimer votre compte](/suppression-compte) à tout moment. Vos données sont traitées selon notre [politique de confidentialité](/confidentialite).\n\n## Nous contacter\n\nUne question sur ces conditions : {email}."
  },
  "privacy": {
    "title": "Politique de confidentialité",
    "updated": "14 décembre 2026",
    "text": "CoeurUni est une application de rencontre, de communauté et de vie spirituelle destinée aux chrétiens majeurs. Cette page explique quelles données nous recueillons, pourquoi, et ce que vous pouvez faire.\n\n## Les données que nous recueillons\n\n- **Votre compte** : adresse e-mail, mot de passe (conservé sous forme chiffrée, illisible pour nous), ou identifiant Google ou Apple si vous choisissez cette connexion.\n- **Votre profil** : prénom, date de naissance, genre, pays, ville, confession, pratique religieuse, projet de vie, photos, présentation. Votre confession est une donnée sensible : vous la renseignez vous-même, et elle n'est montrée qu'aux autres membres.\n- **La certification**, si vous la demandez : une photo de votre pièce d'identité et un selfie. Ces documents ne sont jamais publics, ne sont vus que par l'équipe de vérification et sont supprimés une fois la demande traitée.\n- **Votre activité** : likes, matchs, messages, publications, intentions de prière, inscriptions aux événements, signalements.\n- **Vos paiements** : montant, moyen de paiement et référence. Nous ne conservons ni numéro de carte ni code Mobile Money ; le paiement est traité par notre prestataire.\n- **Données techniques** : adresse IP, modèle d'appareil, jeton de notification, utilisés pour la sécurité et l'envoi des notifications.\n\n## Pourquoi nous les utilisons\n\n- Faire fonctionner l'application : vous proposer des profils, ouvrir les conversations, afficher les contenus.\n- Protéger les membres : repérer les faux profils, traiter les signalements, empêcher les abus.\n- Vous écrire : codes de vérification, reçus, billets, rappels d'événements, annonces importantes.\n\nNous ne vendons pas vos données et n'affichons aucune publicité ciblée.\n\n## Qui peut les voir\n\nLes autres membres voient votre profil public. Vos messages ne sont lus que par vous et votre correspondant ; un modérateur ne peut les consulter qu'à la suite d'un signalement, et cette consultation est enregistrée. Nos prestataires techniques (hébergement, stockage des images, envoi des e-mails, notifications, paiement) traitent les données strictement nécessaires à leur service.\n\n## Combien de temps\n\nVos données sont conservées tant que votre compte existe. À la suppression du compte, votre profil, vos photos, vos messages et vos publications sont effacés. Les justificatifs de paiement sont conservés pendant la durée imposée par la loi.\n\n## Vos droits\n\nVous pouvez consulter et corriger votre profil dans l'application, et [supprimer votre compte](/suppression-compte) à tout moment. Pour toute autre demande (copie de vos données, opposition, question), écrivez à {email}. Nous répondons sous 30 jours.\n\n## Âge minimum\n\nCoeurUni est réservé aux personnes de 18 ans et plus. Un compte ouvert par une personne mineure est fermé dès que nous en avons connaissance.\n\n## Nous contacter\n\nPour toute question sur cette politique : {email}."
  },
  "deletion": {
    "title": "Supprimer mon compte CoeurUni",
    "updated": "14 décembre 2026",
    "text": "Vous pouvez supprimer votre compte et vos données à tout moment, sans avoir à vous justifier.\n\n## Depuis l'application\n\n1. Ouvrez l'onglet « Profil ».\n2. Touchez « Paramètres », puis « Supprimer mon compte ».\n3. Confirmez avec votre mot de passe.\n\nLa suppression est immédiate et un e-mail vous la confirme.\n\n## Si vous n'avez plus accès à l'application\n\nÉcrivez à {email} depuis l'adresse e-mail de votre compte. Nous supprimons le compte sous 30 jours et vous le confirmons par e-mail.\n\n## Ce qui est supprimé\n\n- Votre profil, vos photos et vos préférences.\n- Vos likes, vos matchs et vos conversations.\n- Vos publications, commentaires, stories et intentions de prière.\n- Vos documents de certification, s'il en reste.\n\n## Ce qui est conservé\n\nLes justificatifs de paiement (montant, date, référence) sont conservés pendant la durée imposée par la loi, sans lien avec votre profil. Un abonnement en cours n'est pas remboursé."
  }
};
