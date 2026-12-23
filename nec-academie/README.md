# NEC Académie — Guide de mise en ligne (pas à pas)

Ce dossier contient une vraie petite application web (créée avec **Vite + React**)
qui reprend exactement l'interface et le fonctionnement de votre prototype,
mais qui enregistre désormais les données dans **Firebase Firestore**
(une base de données gratuite dans le cloud) au lieu de la mémoire du
navigateur. Résultat : un éducateur qui valide une séance sur son téléphone,
et un parent qui consulte l'appli sur sa tablette, voient **les mêmes données,
mises à jour en temps réel.**

Vous n'avez pas besoin de savoir coder pour suivre ce guide : tout se fait
dans des interfaces web (Firebase, GitHub, Vercel), à la souris.

---

## Vue d'ensemble

1. Créer une base de données Firebase (gratuite) → récupérer 6 petites clés
2. Mettre le projet en ligne sur GitHub (glisser-déposer les fichiers)
3. Connecter GitHub à Vercel et déployer (gratuit)
4. Ajouter les clés Firebase dans Vercel

Comptez environ 20 à 30 minutes la première fois.

---

## Étape 1 — Créer le projet Firebase

1. Allez sur **https://console.firebase.google.com** et connectez-vous avec
   un compte Google (créez-en un dédié au club si vous préférez).
2. Cliquez sur **"Ajouter un projet"**.
3. Donnez-lui un nom, par exemple `nec-academie`. Continuez.
4. Firebase vous propose d'activer Google Analytics : vous pouvez le
   **désactiver**, ce n'est pas utile ici. Cliquez sur **"Créer le projet"**.
5. Une fois le projet créé, cliquez sur **"Continuer"**.

### Activer Firestore (la base de données)

1. Dans le menu de gauche, cliquez sur **"Firestore Database"** (sous "Build" /
   "Compilation").
2. Cliquez sur **"Créer une base de données"**.
3. Choisissez un emplacement proche de vous, par exemple `eur3 (europe-west)`.
   Ce choix est définitif, mais peu important pour un petit club.
4. Choisissez **"Démarrer en mode test"** (test mode). Cela autorise la
   lecture/écriture pendant 30 jours — largement le temps de finaliser
   l'appli. Vous ajusterez les règles ensuite (voir l'encadré sécurité
   plus bas).
5. Cliquez sur **"Créer"**.

### Récupérer les clés de connexion

1. Cliquez sur la petite roue dentée ⚙️ en haut à gauche → **"Paramètres du
   projet"**.
2. Descendez jusqu'à **"Vos applications"** et cliquez sur l'icône `</>`
   (Web) pour ajouter une application web.
3. Donnez-lui un surnom, par exemple `nec-academie-web`. Ne cochez pas
   "Firebase Hosting" (nous utiliserons Vercel). Cliquez sur **"Enregistrer
   l'application"**.
4. Firebase affiche un bloc de code contenant un objet `firebaseConfig`
   avec 6 valeurs : `apiKey`, `authDomain`, `projectId`, `storageBucket`,
   `messagingSenderId`, `appId`. **Gardez cette page ouverte**, vous en
   aurez besoin à l'étape 4.

### ⚠️ À propos de la sécurité

Cette version utilise Firebase Authentication pour les comptes famille et
encadrants. **N'utilisez pas de règle publique** telle que
`allow read, write: if true` : elle permettrait à toute personne connaissant
le projet Firebase de lire ou modifier ses données. Configurez les règles
Firestore indiquées à l'étape 4.2 avant d'utiliser l'application avec vos
comptes réels. Le fichier `firestore.rules` fourni avec cette version est
la référence pour ces règles.

---

## Étape 2 — Mettre le projet sur GitHub

GitHub va héberger le code source ; Vercel ira le chercher là pour le
déployer à chaque modification.

1. Allez sur **https://github.com** et créez un compte gratuit si besoin.
2. Cliquez sur le **"+"** en haut à droite → **"New repository"**.
3. Nom du dépôt : `nec-academie`. Laissez-le en **Public** ou **Private**
   (Private est très bien, Vercel y aura accès). Ne cochez aucune case
   d'initialisation. Cliquez sur **"Create repository"**.
4. Sur la page qui s'affiche, cliquez sur le lien **"uploading an existing
   file"**.
5. Sur votre ordinateur, ouvrez le dossier `nec-academie` que je vous ai
   fourni, sélectionnez **tout son contenu** (tous les fichiers et dossiers :
   `src`, `index.html`, `package.json`, `package-lock.json`, `vite.config.js`,
   `firestore.rules`, `.gitignore`, `.env.example`, `README.md`) et glissez-les
   dans la zone de dépôt GitHub.
   *(Ne créez pas de `.env` avec vos vraies clés à cette étape — on ne le
   met jamais sur GitHub, c'est pour cela qu'il est dans `.gitignore`.)*
6. En bas de page, cliquez sur **"Commit changes"**.

---

## Étape 3 — Déployer sur Vercel

1. Allez sur **https://vercel.com** et cliquez sur **"Sign Up"**, puis
   choisissez **"Continue with GitHub"** pour lier directement votre compte.
2. Une fois connecté, cliquez sur **"Add New..." → "Project"**.
3. Vercel liste vos dépôts GitHub : trouvez `nec-academie` et cliquez sur
   **"Import"**.
4. Vercel détecte automatiquement qu'il s'agit d'un projet **Vite** — les
   réglages par défaut (`npm run build`, dossier `dist`) sont corrects, ne
   changez rien.
5. **Avant de cliquer sur "Deploy"**, ouvrez la section **"Environment
   Variables"** et ajoutez les 6 clés récupérées à l'étape 1, une par une :

   | Name | Value |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | valeur `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | valeur `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | valeur `projectId` |
   | `VITE_FIREBASE_STORAGE_BUCKET` | valeur `storageBucket` |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | valeur `messagingSenderId` |
   | `VITE_FIREBASE_APP_ID` | valeur `appId` |

6. Cliquez sur **"Deploy"**. Après 1 à 2 minutes, Vercel vous donne une
   adresse du type `https://nec-academie-xxxx.vercel.app` — c'est votre
   application, en ligne, accessible depuis n'importe quel appareil.

---

## Étape 4 — Mettre en place les vrais comptes (authentification)

L'appli utilise maintenant **Firebase Authentication** (e-mail + mot de
passe). Il n'y a plus d'inscription libre : c'est l'administrateur général
qui crée un compte pour chaque famille (via "Ajouter un enfant") et pour
chaque éducateur/administrateur (via "Gestion des accès"). Avant de pouvoir
utiliser ces écrans, il faut faire 3 réglages une seule fois.

### 4.1 — Activer la connexion par e-mail/mot de passe

1. Firebase Console → menu de gauche → **"Authentication"** → si besoin,
   cliquez sur **"Get started"**.
2. Onglet **"Sign-in method"** → cliquez sur **"Email/Password"** →
   activez le premier interrupteur → **Save**.

### 4.2 — Sécuriser les règles Firestore

Dans **Firestore Database → Règles**, remplacez les règles existantes par le
contenu du fichier `firestore.rules`, puis cliquez sur **Publier**. Si le
premier profil administrateur n'existe pas encore, créez-le d'abord en
suivant l'étape 4.3, sinon la règle qui protège les comptes ne pourra pas
reconnaître l'administrateur.

Le document `necAcademie/planning` est distinct des données historiques :
tous les comptes authentifiés peuvent consulter le planning, mais seul le
rôle **Administrateur général** peut le créer ou le modifier. Les règles
historiques du document `necAcademie/data` restent permissives pour les
comptes connectés, comme dans la version précédente. Cela signifie qu'un
compte famille ou encadrant peut encore techniquement modifier d'autres
informations historiques du club via les outils du navigateur ; une
sécurisation plus complète de ces données nécessiterait un chantier séparé.

### 4.3 — Créer le tout premier compte administrateur

Comme personne n'existe encore, ce premier compte se crée à la main,
directement dans Firebase (les suivants se créeront depuis l'appli) :

1. Firebase Console → **Authentication** → onglet **Users** → **"Add user"**.
   Entrez votre e-mail et un mot de passe, validez. **Copiez l'identifiant
   (UID)** affiché pour ce nouvel utilisateur (icône de copie).
2. Firestore Database → Données → **necAcademie → data**. Ouvrez le champ
   `staff` (tableau) et ajoutez un élément :
   ```
   { "id": "staff-admin1", "prenom": "Votre prénom", "nom": "Votre nom",
     "email": "votre@email.fr", "role": "Administrateur général" }
   ```
3. Toujours dans Firestore, cliquez sur **"Commencer une collection"** (ou
   "+ collection" à la racine) → nom `users` → ID du document : **collez
   l'UID copié à l'étape 1** → ajoutez deux champs :
   - `role` (string) = `Administrateur général`
   - `staffId` (string) = `staff-admin1` *(doit correspondre à l'id mis à
     l'étape 2)*
4. Rechargez l'appli en ligne et connectez-vous avec cet e-mail/mot de
   passe : vous arrivez dans l'espace éducateur avec accès complet,
   notamment **Paramètres → Gestion des accès**, pour créer les comptes
   suivants sans repasser par Firebase.

À partir de là :
- **Nouveaux éducateurs/administrateurs** → Paramètres → Gestion des accès
  (dans l'appli).
- **Nouvelles familles** → Répertoire → "+ Ajouter un enfant" (dans
  l'appli) — un compte parent est créé automatiquement pour l'e-mail
  renseigné.
- Un enfant supplémentaire pour une famille déjà existante n'est pas
  encore géré depuis l'interface (limite actuelle) — ajoutez son id dans
  le champ `childIds` du bon document `users/{uid}`, directement dans
  Firestore.

## Emploi du temps

L'onglet **Planning** est réservé à l'administrateur général dans l'espace
encadrant. Il permet de gérer les séances hebdomadaires, de modifier une
séance à une date donnée (heure, lieu, encadrant ou annulation), d'attribuer
un remplaçant et d'ajouter des événements spéciaux ou compétitions. Les
familles voient le planning de l'enfant sélectionné ; les encadrants voient
leur semaine et les remplacements qui leur sont attribués. Firestore met à
jour les vues ouvertes en temps réel. Cette version n'envoie pas d'alerte
push, SMS ou e-mail.

Au premier chargement, les horaires existants des groupes sont repris quand
le jour et les heures peuvent être reconnus dans le champ `horaire`. Vérifiez
les séances dans l'onglet Planning et corrigez celles qui ont un lieu ou un
encadrant à préciser.

## Et ensuite ?

- **Mettre à jour l'appli** : à chaque fois que vous (ou moi) modifiez le
  code et le renvoyez sur GitHub, Vercel redéploie automatiquement en
  quelques secondes.
- **Nom de domaine personnalisé** (ex. `academie.nec-natation.fr`) :
  possible gratuitement depuis Vercel → Project → Settings → Domains.
- **Vraie authentification** (comptes parents/éducateurs sécurisés) :
  prochaine étape recommandée avant un usage à grande échelle — dites-le
  moi quand vous voulez vous y mettre.
- **Tester en local avant de publier** (optionnel, nécessite d'installer
  Node.js) : copiez `.env.example` en `.env`, remplissez vos clés, puis
  dans un terminal, à l'intérieur du dossier du projet :
  ```
  npm install
  npm run dev
  ```
