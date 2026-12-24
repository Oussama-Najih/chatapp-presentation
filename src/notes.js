// Texte à dire pour chaque slide. **mot** met un mot en valeur.
// « texte » s'affiche en haut ; pour la slide vidéo, « apres » s'affiche sous les notes synchronisées.
export const notes = {
  cover: {
    titre: "Page de garde",
    texte: [
      "Bonjour à toutes et à tous. Nous vous présentons **ChatApp**, une messagerie instantanée chiffrée de bout en bout, réalisée par Hamza El Messiaf et Oussama Najih.",
      "L’idée tient en une phrase : les messages arrivent en temps réel, mais **le serveur qui les achemine ne peut pas les lire**.",
      "On peut le comparer à un facteur : il sait à qui remettre l’enveloppe, mais il ne peut pas l’ouvrir."
    ]
  },
  plan: {
    titre: "Plan de la présentation",
    texte: [
      "La présentation suit **six parties**.",
      "Nous commençons par le contexte et la problématique : pourquoi ce projet, et quelle question il cherche à résoudre.",
      "Nous verrons ensuite les technologies choisies, puis la conception, à travers **quatre diagrammes** : cas d’utilisation, classes, séquence et architecture.",
      "Une **vidéo de quatre minutes** montrera l’application en fonctionnement. Nous terminerons par un bilan et les perspectives."
    ]
  },
  contexte: {
    titre: "Contexte",
    texte: [
      "La messagerie fait partie du quotidien. Nous y partageons des textes, des photos et des documents, dans la vie privée comme au travail.",
      "Techniquement, ces échanges passent presque toujours par **un serveur central**. Il est indispensable : il retrouve le destinataire et garde le message si celui-ci est hors ligne.",
      "Mais sans chiffrement de bout en bout, ce serveur peut aussi **lire et conserver** tout ce qui passe. Une fuite de données ou un accès abusif exposerait alors toutes les conversations.",
      "Une solution reconnue existe : le **protocole Signal**, utilisé par Signal et WhatsApp. Il combine X3DH, pour se mettre d’accord sur un secret, et le Double Ratchet, pour changer de clé à chaque message. C’est notre référence."
    ]
  },
  problematique: {
    titre: "Problématique",
    texte: [
      "Notre question est la suivante : comment acheminer des messages en temps réel, vers plusieurs appareils, **sans que le serveur puisse jamais les lire** ?",
      "Elle impose trois contraintes. La première est la **confidentialité persistante** : si une clé est volée, elle ne doit pas ouvrir les anciens messages, et les échanges suivants doivent redevenir sûrs.",
      "La deuxième est le **multi-appareils**. Une personne peut utiliser plusieurs navigateurs. Chacun a ses propres clés, donc chaque message est chiffré une fois par appareil.",
      "La troisième est la **livraison hors ligne**. Si Bob est absent, le serveur garde sa copie chiffrée, puis la supprime dès que l’appareil de Bob confirme l’avoir reçue."
    ]
  },
  technologies: {
    titre: "Technologies",
    texte: [
      "Côté serveur, nous utilisons **ASP.NET Core 10**. SignalR gère le temps réel, Entity Framework Core l’accès à la base, et des jetons JWT l’authentification.",
      "Côté navigateur, l’interface est en **React 19 et TypeScript**, avec Vite. Le typage aide à garder des échanges cohérents avec l’API.",
      "Les données du serveur sont dans SQL Server. Les clés privées et l’historique lisible restent dans **IndexedDB**, la base intégrée au navigateur.",
      "Pour la cryptographie, nous utilisons les primitives de l’**API Web Crypto** du navigateur : X25519 pour l’échange de clés, Ed25519 pour les signatures, AES-256 pour chiffrer et HMAC pour détecter les modifications.",
      "Le point à retenir : **tout le chiffrement se fait dans le navigateur**. Les clés privées n’en sortent jamais."
    ]
  },
  "cas-utilisation": {
    titre: "Cas d’utilisation",
    texte: [
      "Ce diagramme montre **qui fait quoi**. Il y a deux acteurs : l’utilisateur, à gauche, et l’administrateur, à droite.",
      "L’utilisateur s’inscrit, gère ses appareils et ses contacts, et peut bloquer quelqu’un. Il crée des conversations privées ou de groupe, puis échange des messages et des fichiers chiffrés.",
      "Il peut aussi **signaler un utilisateur**. C’est important : comme le serveur ne lit pas les messages, il ne peut pas détecter seul les abus.",
      "L’administrateur hérite de tous ces cas. Il peut en plus consulter les signalements, les traiter et **suspendre un compte**. Le premier compte inscrit reçoit automatiquement ce rôle."
    ]
  },
  classes: {
    titre: "Diagramme de classes",
    texte: [
      "Commençons par le centre : la classe **Message**. Elle contient le type, la date et l’état supprimé ou non, mais **aucun texte**.",
      "Le contenu est dans **EnvoiChiffre**, à droite. Il y en a un par appareil destinataire, et il est supprimé dès que l’appareil accuse réception.",
      "En haut, les clés publiques sont rattachées à l’**Appareil**, et non à l’utilisateur. C’est ce qui rend le multi-appareils possible. Les clés uniques servent une seule fois, à l’ouverture d’une session.",
      "En bas, **Participant** relie un utilisateur à une conversation et précise son rôle. AccuseReception garde l’état envoyé, reçu ou lu pour chaque destinataire.",
      "Pour garder le schéma lisible, les classes Contact, Signalement et Presence ne sont pas affichées."
    ]
  },
  sequence: {
    titre: "Diagramme de séquence",
    texte: [
      "Suivons **un message d’Alice à Bob**, de haut en bas.",
      "Étapes 1 à 3 : pour ouvrir la session, Alice demande les clés publiques de Bob, vérifie leur signature, puis calcule un secret partagé avec X3DH. Ensuite, le Double Ratchet donne une clé différente à chaque message.",
      "Étapes 4 à 7 : elle envoie le message chiffré à l’API. Le serveur l’enregistre, puis le hub SignalR le **pousse immédiatement** vers Bob.",
      "Étapes 8 à 11 : l’appareil de Bob déchiffre et confirme la réception. Le serveur **supprime alors la copie**, et Alice voit le statut « reçu ».",
      "Si Bob est hors ligne, sa copie attend. Son appareil la récupère à la reconnexion. Et si la liste des appareils a changé entre-temps, l’API refuse l’envoi, et le client recommence avec la bonne liste."
    ]
  },
  architecture: {
    titre: "Architecture",
    texte: [
      "L’architecture comporte trois niveaux : le navigateur, le serveur et les données.",
      "Dans le **navigateur**, l’interface React s’appuie sur un « coffre » qui chiffre et déchiffre. Les clés et l’historique sont conservés localement.",
      "Le navigateur parle au **serveur** de deux façons : en HTTPS pour les actions, comme envoyer un message, et par WebSocket pour recevoir les nouveautés en direct. Après chaque enregistrement, les contrôleurs préviennent le hub.",
      "En bas, SQL Server garde les comptes, les conversations et les copies en attente. Les fichiers sont stockés à part, **déjà chiffrés**.",
      "La frontière à retenir est entre le premier et le deuxième niveau : **le contenu lisible ne la franchit jamais**. Le serveur connaît tout de même les participants et les dates."
    ]
  },
  demo: {
    titre: "Démonstration",
    texte: [
      "**Avant de lancer** : « Voici maintenant l’application, avec deux utilisateurs côte à côte. » Puis cliquez sur « Lire la vidéo » ou appuyez sur Espace."
    ],
    apres: [
      "**Après la vidéo** : le point 3 du scénario, le message reçu hors ligne, n’apparaît pas à l’écran. Dites-le simplement : si Bob est déconnecté, sa copie chiffrée attend sur le serveur et arrive dès qu’il se reconnecte."
    ]
  },
  conclusion: {
    titre: "Conclusion",
    texte: [
      "Revenons à la question de départ : un serveur peut-il acheminer des messages sans pouvoir les lire ? **Oui**, et ChatApp le montre.",
      "Nous avons réalisé le chiffrement de bout en bout sur le modèle de Signal, le multi-appareils, la livraison hors ligne et le temps réel. Un test de bout en bout de 36 vérifications valide l’ensemble du flux.",
      "Il reste des améliorations possibles. La plus importante pour la sécurité est la **vérification des empreintes par QR code** : elle permettrait de s’assurer que les clés reçues appartiennent bien à la bonne personne.",
      "Nous aimerions aussi ajouter des notifications push, une application mobile, des appels chiffrés et une sauvegarde chiffrée de l’historique.",
      "**Merci de votre attention.** Nous sommes prêts à répondre à vos questions."
    ]
  }
};

// Notes synchronisées : temps en secondes dans la vidéo.
export const notesVideo = [
  { debut: 0, fin: 5.8, titre: "Introduction", texte: "Voici ChatApp, notre messagerie privée, qui fonctionne directement dans le navigateur." },
  { debut: 5.8, fin: 11.4, texte: "On s’inscrit avec un numéro de téléphone, puis on discute à deux ou en groupe." },
  { debut: 11.4, fin: 18.04, texte: "Chaque message est chiffré sur l’appareil de l’expéditeur : le serveur n’en voit jamais le texte." },
  { debut: 18.04, fin: 24.28, texte: "Nous allons voir comment l’application est construite, la regarder fonctionner, puis expliquer le chiffrement." },
  { debut: 24.28, fin: 26.84, titre: "Architecture", texte: "Le projet comporte trois parties." },
  { debut: 26.84, fin: 33.24, texte: "Le frontend est une application web monopage en React et TypeScript, servie par Vite en développement." },
  { debut: 33.24, fin: 41.72, texte: "Le backend est une API ASP.NET Core sur .NET 10. Il gère les comptes, les conversations, les fichiers et la modération." },
  { debut: 41.72, fin: 52.12, texte: "En plus des requêtes classiques, un hub SignalR garde une connexion ouverte avec chaque navigateur. Messages, indicateur de saisie et présence arrivent ainsi en direct." },
  { debut: 52.12, fin: 57.24, texte: "Enfin, Entity Framework Core enregistre les données dans une base SQL Server." },
  { debut: 57.24, fin: 66.48, titre: "Inscription", texte: "Passons à l’application. À gauche, Alice ; à droite, Bob. Chacun utilise son propre navigateur, comme deux personnes sur deux machines." },
  { debut: 66.48, fin: 75.48, texte: "Alice saisit son numéro, son nom et un mot de passe. Comme c’est le premier compte créé, elle devient administratrice." },
  { debut: 75.48, fin: 86.96, texte: "Bob s’inscrit à son tour. Son navigateur génère alors ses clés de chiffrement : les clés privées restent sur son appareil, seules les clés publiques partent au serveur." },
  { debut: 86.96, fin: 91.2, titre: "Conversation en temps réel", texte: "Alice ouvre une conversation en saisissant le numéro de Bob." },
  { debut: 91.2, fin: 96.56, texte: "Son message s’affiche aussitôt chez Bob, sans recharger la page." },
  { debut: 96.56, fin: 103.56, texte: "Bob ouvre la conversation : chez Alice, les coches passent au bleu. Le message est lu." },
  { debut: 103.56, fin: 108.28, texte: "Pendant que Bob répond, Alice voit qu’il est en train d’écrire." },
  { debut: 108.28, fin: 117.52, texte: "Les fichiers fonctionnent aussi. L’image est chiffrée dans le navigateur d’Alice avant l’envoi, puis déchiffrée dans celui de Bob." },
  { debut: 117.52, fin: 124.52, titre: "Chiffrement", texte: "Comment marche ce chiffrement ? Il reprend la conception du protocole Signal, en deux étapes." },
  { debut: 124.52, fin: 135.96, texte: "D’abord X3DH, l’accord de clés. Alice récupère les clés publiques de Bob, vérifie leur signature et calcule un secret partagé, même si Bob est hors ligne." },
  { debut: 135.96, fin: 142.8, texte: "Ensuite, le Double Ratchet : chaque message a sa propre clé, effacée après usage." },
  { debut: 142.8, fin: 147.52, texte: "Une clé volée ne permet donc pas de lire les messages précédents." },
  { debut: 147.52, fin: 153.68, texte: "AES chiffre le contenu, et un HMAC permet de détecter toute modification." },
  { debut: 153.68, fin: 159.88, titre: "Ce que le serveur reçoit", texte: "Voici la vraie requête envoyée par le navigateur d’Alice pour son premier message." },
  { debut: 159.88, fin: 164.84, texte: "Aucun texte lisible : seulement une copie chiffrée pour l’appareil de Bob." },
  { debut: 164.84, fin: 173.68, texte: "Le serveur sait tout de même qui parle à qui, et quand. Dès que l’appareil confirme la réception, la copie est supprimée." },
  { debut: 173.68, fin: 179.4, titre: "Groupes et appareils", texte: "Même principe pour les groupes. Alice en crée un avec Bob et Clara." },
  { debut: 179.4, fin: 186, texte: "Son navigateur chiffre le message séparément pour chaque appareil qui doit le recevoir." },
  { debut: 186, fin: 193.4, texte: "Chacun peut voir la liste de ses appareils. Chaque appareil a ses propres clés et peut être déconnecté." },
  { debut: 193.4, fin: 201.76, titre: "Modération", texte: "Le serveur ne peut pas lire les messages : la modération repose donc sur les signalements. Bob signale Clara et indique un motif." },
  { debut: 201.76, fin: 211.72, texte: "Alice, administratrice, voit le signalement. Elle peut le rejeter, le marquer comme traité ou suspendre le compte. Ici, elle le suspend." },
  { debut: 211.72, fin: 219.36, titre: "Lancer le projet", texte: "Pour lancer le projet, il faut le SDK .NET 10, Node.js et SQL Server ; la version LocalDB suffit." },
  { debut: 219.36, fin: 227.88, texte: "On démarre l’API avec dotnet run, le frontend avec npm run dev, puis on ouvre localhost, port 5173." },
  { debut: 227.88, fin: 240, texte: "Voilà ChatApp : un frontend React, une API .NET en temps réel et un chiffrement de bout en bout, d’un appareil à l’autre." }
];
