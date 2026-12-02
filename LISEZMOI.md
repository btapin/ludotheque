# Ludothèque : mise en ligne

Compte une dizaine de minutes. Tout est gratuit : Firebase (base de données et comptes) et GitHub Pages (hébergement).

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `index.html` | L'application |
| `config.js` | Les identifiants de ton projet Firebase : **le seul fichier à modifier** |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Installation sur le téléphone (nom, icône, plein écran) |
| `sw.js` | Fonctionnement hors ligne |
| `firestore.rules` | Règles de sécurité à copier dans Firebase |

## 1. Créer le projet Firebase

1. Va sur https://console.firebase.google.com et connecte-toi avec un compte Google.
2. Clique sur **Créer un projet** et nomme-le par exemple `ludotheque`. Tu peux désactiver Google Analytics.

## 2. Créer la base de données

1. Dans le menu de gauche, ouvre **Firestore Database**, puis clique sur **Créer une base de données**.
2. Choisis un emplacement en Europe (par exemple `europe-west9 (Paris)`), puis le **mode production**.
3. Ouvre l'onglet **Règles**, remplace tout le contenu par celui du fichier `firestore.rules`, puis clique sur **Publier**.

Avec ces règles :
- chaque compte gère ses jeux et son cercle de joueurs ;
- les jeux sont visibles par tous les membres connectés, mais modifiables seulement par leurs propriétaires et leur créateur ;
- une partie n'est visible et modifiable que par la personne qui l'a notée et par ses participants inscrits ;
- les réglages privés (feuille de score en cours…) restent visibles par leur seul propriétaire.

### Mise à jour pour le partage entre amis (version 25)

Le partage entre amis utilise de nouvelles règles. Si tu as installé l'application avant la version 25, recopie le contenu du fichier `firestore.rules` dans l'onglet **Règles**, puis clique sur **Publier**. Tant que ce n'est pas fait, l'application fonctionne comme avant, et un bandeau rappelle la mise à jour.

Au premier lancement après la mise à jour, tes données sont recopiées dans le nouveau format partagé. L'ancienne copie est conservée telle quelle dans Firestore (`users/<ton identifiant>/games`, `plays`, `friends`).

Pour inviter un ami : onglet **Joueurs**, touche le joueur puis **Inviter**, ou **Inviter un ami dans l'appli**. L'application crée un lien et un code à envoyer avec le bouton **Partager** du téléphone.

## 3. Activer la connexion par e-mail

1. Dans le menu de gauche, ouvre **Authentication** et clique sur **Commencer**.
2. Dans l'onglet **Méthode de connexion**, choisis **Adresse e-mail/Mot de passe**, active la première option, puis enregistre.

## 4. Relier l'application à Firebase

1. Clique sur la roue crantée en haut à gauche, puis sur **Paramètres du projet**.
2. En bas, dans **Vos applications**, clique sur l'icône **`</>`** (Web). Donne un nom (`Ludothèque`), ne coche pas « Firebase Hosting », puis valide.
3. Firebase affiche un bloc `const firebaseConfig = { apiKey: "...", ... }`. Recopie ces valeurs dans `config.js`, à la place des `A_REMPLIR`, puis enregistre le fichier.

La clé `apiKey` n'est pas un secret : elle est faite pour être visible dans une page web. La protection vient des règles de l'étape 2.

## 5. Mettre l'application en ligne avec GitHub Pages

1. Crée un compte sur https://github.com si tu n'en as pas.
2. Clique sur **+** en haut à droite, puis sur **New repository**. Nomme-le `ludotheque`, laisse-le en **Public** (obligatoire pour que GitHub Pages soit gratuit), puis clique sur **Create repository**.
3. Sur la page du dépôt, clique sur **uploading an existing file**. Glisse **tous les fichiers** du dossier (pas le dossier lui-même), puis clique sur **Commit changes**.
4. Va dans **Settings**, puis **Pages**. Dans **Build and deployment**, choisis « Deploy from a branch », la branche `main` et le dossier `/ (root)`, puis clique sur **Save**.
5. Attends une à deux minutes : l'application est en ligne à l'adresse `https://TON-PSEUDO.github.io/ludotheque/`.
6. Dans Firebase, ouvre **Authentication**, onglet **Paramètres**, section **Domaines autorisés**, et ajoute `TON-PSEUDO.github.io`.

Le dépôt est public, mais tes données ne s'y trouvent pas : elles sont dans Firebase, protégées par ton compte.

## 6. Installer l'application sur le téléphone

- **iPhone** : ouvre l'adresse dans **Safari**, touche le bouton Partager, puis **Sur l'écran d'accueil**.
- **Android** : ouvre l'adresse dans **Chrome**, puis menu **⋮** et **Installer l'application** (ou **Ajouter à l'écran d'accueil**).

Au premier lancement, touche **Créer mon compte** avec ton e-mail et un mot de passe. Sur un autre appareil, connecte-toi avec le même compte : tes données y seront aussi.

## 7. Récupérer ce que tu as saisi dans la version Claude (facultatif)

1. Dans l'ancienne version, ouvre la roue crantée et touche **Copier la sauvegarde**.
2. Dans la nouvelle application, ouvre la roue crantée, colle le texte dans **Restaurer**, puis touche **Importer**.

## Mettre à jour l'application plus tard

1. Remplace les fichiers modifiés dans le dépôt GitHub (**Add file**, puis **Upload files**).
2. Dans `sw.js`, change la version (`ludo-v1` devient `ludo-v2`, etc.) pour que les téléphones téléchargent la nouvelle version.
3. Il faut parfois fermer complètement l'application et la rouvrir deux fois pour voir la mise à jour.

## En cas de souci

| Message | Solution |
|---|---|
| « Mode local : Firebase n'est pas encore configuré » | `config.js` contient encore des `A_REMPLIR` (étape 4). |
| « La connexion par e-mail n'est pas activée » | Refais l'étape 3. |
| « Accès refusé par la base » | Les règles de l'étape 2 n'ont pas été publiées. |
| L'icône ou le plein écran ne marchent pas | Sur iPhone, l'installation doit se faire depuis Safari. |

Fonctionnement hors ligne : l'application s'ouvre et reste utilisable sans réseau (dans une salle sans 4G, par exemple). Les modifications sont envoyées dès que la connexion revient.

## Numéro de version

L'appli suit le format **Majeur.Mineur.Correctif** (ex. 1.4.2) :

- **Majeur** : grosse refonte ou changement incompatible (1.x → 2.0.0) ;
- **Mineur** : nouvelles fonctionnalités (1.4.2 → 1.5.0) ;
- **Correctif** : corrections sans nouveauté visible (1.4.2 → 1.4.3).

Pour changer de version, une seule commande met tout à jour (numéro dans `src/page.html`, `src/js/01-socle.js`, `sw.js`, `version.json`, puis reconstruction d'`index.html`) :

```
python3 scripts/version.py 1.3.0 "Première nouveauté" "Deuxième nouveauté"
```

Les appareils qui ont une ancienne version ouverte vérifient `version.json` au démarrage, au retour dans l'appli et toutes les 30 minutes. Ils affichent alors le bandeau « Nouvelle version », puis « Quoi de neuf ? » après la mise à jour.

## Organisation du code

`index.html` est **généré** : on ne le modifie pas à la main. Les sources sont dans `src/` :

- `src/page.html` : la structure de la page ;
- `src/styles.css` : l'apparence ;
- `src/js/01-socle.js` … `13-demarrage-et-versions.js` : le code, découpé par thème.

Après une modification, reconstruire avec `python3 scripts/build.py`. La publication refuse un `index.html` qui ne correspond pas aux sources (`python3 scripts/build.py --verifier`).

## Tests automatiques

À chaque envoi sur GitHub, trois étapes s'enchaînent ; la publication n'a lieu que si les deux premières réussissent :

1. **Tests de l'appli** : `python3 tests/run.py` ouvre l'appli dans Chrome sans écran, avec une fausse base de données, et rejoue les parcours principaux (assistant, feuilles de score, équipes, icônes, administration…). En local il faut seulement Python 3, Node et Chrome.
2. **Tests des règles Firestore** : `tests/rules/` vérifie dans l'émulateur Firebase qui peut lire ou écrire quoi (`npm install` puis `npm test` dans ce dossier ; Java nécessaire).
3. **Publication** sur Firebase Hosting.

## Sauvegardes

Chaque dimanche à 3 h 17 (UTC), l'action « Sauvegarde » exporte toute la base, la compresse et la **chiffre** (le dépôt est public). Le fichier est gardé 90 jours dans les « Artifacts » de l'exécution. On peut aussi la lancer à la main : onglet *Actions* → *Sauvegarde* → *Run workflow*.

Prérequis (une seule fois) :

- secret GitHub `BACKUP_PASSPHRASE` : une phrase de passe longue, **à conserver précieusement** (sans elle, la sauvegarde est illisible) ;
- le compte de service de `FIREBASE_SERVICE_ACCOUNT` doit avoir le rôle **Lecteur Cloud Datastore** (console Google Cloud → IAM).

Restaurer :

```
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in sauvegarde.json.gz.enc -out sauvegarde.json.gz
gunzip sauvegarde.json.gz
cd scripts/sauvegarde && npm install
FIREBASE_SERVICE_ACCOUNT="$(cat cle.json)" node restaurer.mjs ../../sauvegarde.json            # simulation
FIREBASE_SERVICE_ACCOUNT="$(cat cle.json)" node restaurer.mjs ../../sauvegarde.json --ecrire   # écriture réelle
```

`--seulement=games` limite la restauration à une collection. La restauration écrit avec un compte ayant le droit d'écriture (pas le compte de sauvegarde, qui est en lecture seule).
