# E_commerce-avec-Gestion-du-Panier
Projet du développement web en utilisant JavaScript

 ## 1. Présentation du projet

Ce projet consiste à développer une plateforme E-Commerce permettant aux utilisateurs de consulter des produits, de les ajouter à un panier et de passer des commandes en ligne.

L'objectif est de faciliter le processus d'achat grâce à une interface simple et intuitive, tout en assurant la gestion des produits, du stock, des paiements et des commandes.

Le projet est réalisé dans le cadre du module **Développement Web basé sur JavaScript**.

 ## 2. Objectifs du projet

- Développer une plateforme de vente en ligne.
- Mettre en place un système d'authentification sécurisé.
- Permettre la gestion des produits et du stock.
- Implémenter un panier d'achat dynamique.
- Simuler un processus de paiement.
- Assurer le suivi et l'historique des commandes.
- Appliquer une architecture API REST.
- Utiliser Git et GitHub pour le travail collaboratif.

 ## 3. Technologies utilisées

### Front-end
- HTML5 : structure des pages.
- CSS3 : design et mise en forme.
- Bootstrap 5 : composants et mise en page responsive.
- JavaScript (ES6+) : interactions et fonctionnalités dynamiques.

### Back-end
- Node.js : environnement d'exécution JavaScript.
- Express.js : création et gestion des API REST.

### Base de données
- MySQL : stockage des données.

### Sécurité
- JWT : authentification et gestion des sessions.
- bcrypt : hachage des mots de passe.

### Outils
- Visual Studio Code : environnement de développement.
- Git : gestion des versions.
- GitHub : collaboration et partage du code.
- Postman : test des API.
- XAMPP : exécution du serveur MySQL.

 ## 4. Fonctionnalités principales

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
- Suppression des produits (administrateur).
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
| Malak | Authentification et gestion des utilisateurs |
| Arwa | Gestion des produits et du stock |
| Salma | Gestion du panier et du paiement |
| Ikram | Gestion des commandes et historique |

Chaque membre développe son module sur une branche GitHub dédiée. Les fonctionnalités sont ensuite intégrées dans la branche `develop`.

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
│   │   └── database.sql
│   │   └── database.js
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

##  7. Sécurité

- Hachage des mots de passe avec bcrypt.
- Authentification avec JWT.
- Validation des données saisies.
- Protection des routes selon les rôles.
- Gestion des erreurs HTTP (200, 400, 401, 404, 500).
- Vérification des quantités disponibles avant la commande.

##  8. Installation et exécution

### Prérequis
- Node.js et npm.
- Xampp.
- Git.
- Visual Studio Code.

### Étapes

1. Cloner le dépôt : `git clone https://github.com/bimornsalma-hue/E_commerce-avec-Gestion-du-Panier`
2. Démarrer MySQL dans XAMPP.
3. Importer `backend/config/database.sql`.
4. Créer le fichier `backend/.env` avec ce contenu :

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=ecommerce
   JWT_SECRET=
   ```

5. Installer et lancer le serveur :

   ```bash
   cd backend
   npm install
   node server.js
   ```

6. Ouvrir `frontend/index.html` avec l'extension Live Server.
  

##  9. Travail collaboratif avec GitHub

Le travail est organisé avec les branches suivantes :

| Branche | Rôle |
|---|---|
| `main` | Version stable |
| `develop` | Intégration des fonctionnalités |
| `feature/auth` | Malak |
| `feature/products` | Arwa |
| `feature/cart-payment` | Salma |
| `feature/orders` | Ikram |

Chaque fonctionnalité passe par une pull request vers `develop`,
relue par un autre membre. Après les tests, `develop` est
fusionnée dans `main`.
