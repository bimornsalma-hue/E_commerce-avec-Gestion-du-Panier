# E_commerce-avec-Gestion-du-Panier
Projet du développement web en utilisant JavaScript

 1. Présentation du projet

Ce projet consiste à développer une plateforme E-Commerce permettant aux utilisateurs de consulter des produits, de les ajouter à un panier et de passer des commandes en ligne.

L'objectif est de faciliter le processus d'achat grâce à une interface simple et intuitive, tout en assurant la gestion des produits, du stock, des paiements et des commandes.

Le projet est réalisé dans le cadre du module **Développement Web basé sur JavaScript**.

 2. Objectifs du projet

- Développer une plateforme de vente en ligne.
- Mettre en place un système d'authentification sécurisé.
- Permettre la gestion des produits et du stock.
- Implémenter un panier d'achat dynamique.
- Simuler un processus de paiement.
- Assurer le suivi et l'historique des commandes.
- Appliquer une architecture API REST.
- Utiliser Git et GitHub pour le travail collaboratif.

 3. Technologies utilisées

### Front-end
- HTML5 : structure des pages.
- CSS3 : design et mise en forme.
- JavaScript (ES6+) : interactions et fonctionnalités dynamiques.

### Back-end
- Node.js : environnement d'exécution JavaScript.
- Express.js : création et gestion des API REST.

### Base de données
- MongoDB : stockage des données.
- Mongoose : interaction avec MongoDB.

### Sécurité
- JWT : authentification et gestion des sessions.
- bcrypt : hachage des mots de passe.

### Outils
- Visual Studio Code : environnement de développement.
- Git : gestion des versions.
- GitHub : collaboration et partage du code.
- Postman : test des API.

 4. Fonctionnalités principales

###  Gestion des utilisateurs
- Inscription (Register).
- Connexion (Login).
- Authentification avec JWT.
- Gestion des rôles : Administrateur et Client.
- Gestion du profil utilisateur.

###  Gestion des produits
- Affichage des produits.
- Consultation des détails.
- Recherche et filtrage.
- Ajout de produits.
- Modification des produits.
- Suppression des produits.
- Gestion des quantités en stock.

###  Gestion du panier
- Ajouter des produits au panier.
- Modifier les quantités.
- Supprimer des produits.
- Calcul automatique du prix total.
- Vérification de la disponibilité des produits.

###  Gestion du paiement
- Validation du panier.
- Simulation du paiement.
- Confirmation de la transaction.

###  Gestion des commandes
- Création des commandes.
- Consultation des commandes.
- Suivi du statut des commandes.
- Historique des achats.

##  5. Organisation du travail

Le projet est réalisé par un groupe de quatre membres.

| Membre | Responsabilité |
|---|---|
| Membre 1 | Authentification et gestion des utilisateurs |
| Membre 2 | Gestion des produits et du stock |
| Membre 3 | Gestion du panier et du paiement |
| Membre 4 | Gestion des commandes et historique |

Chaque membre développe son module sur une branche GitHub dédiée. Les différentes fonctionnalités sont ensuite intégrées dans la branche principale de développement.

##  6. Structure du projet

```text
ecommerce/
│
├── frontend/
│   ├── index.html
│   ├── pages/
│   ├── css/
│   ├── js/
│   └── assets/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── server.js
│   └── .env
│
├── .gitignore
├── README.md
└── package.json
```

##  7. Sécurité

La sécurité de l'application repose sur :
- Le hachage des mots de passe avec bcrypt.
- L'authentification avec JWT.
- La validation des données saisies.
- La protection des routes selon les rôles.
- La gestion des erreurs HTTP (200, 400, 401, 404, 500).
- La vérification des quantités disponibles avant la commande.

##  8. Installation et exécution

### Prérequis
- Node.js et npm.
- MongoDB.
- Git.
- Visual Studio Code.

##  9. Travail collaboratif avec GitHub

Le travail est organisé avec les branches suivantes :

- `main` : version stable du projet.
- `develop` : intégration des fonctionnalités.
- `
