# 🚀 Guide de déploiement — EACMG — Haut-Ogooué Sud
## Application PWA · Supabase · Vercel

---

## ⏱️ Temps estimé : 45 minutes

---

## ÉTAPE 1 — Installer les outils sur votre ordinateur

### 1.1 Installer Node.js
- Allez sur **https://nodejs.org**
- Téléchargez la version **LTS** (la version stable recommandée)
- Installez-la normalement (suivez l'assistant)
- Vérifiez l'installation : ouvrez le Terminal et tapez :
  ```
  node --version
  ```
  Vous devez voir quelque chose comme `v20.x.x`

### 1.2 Installer Git
- Allez sur **https://git-scm.com**
- Téléchargez et installez Git
- Lors de l'installation, choisissez toutes les options par défaut

---

## ÉTAPE 2 — Créer votre base de données Supabase (gratuit)

### 2.1 Créer un compte
- Allez sur **https://supabase.com**
- Cliquez sur **Start your project** → **Sign up with GitHub** (recommandé)

### 2.2 Créer un projet
- Cliquez sur **New project**
- Choisissez un nom : `acm-gabon`
- Choisissez un mot de passe fort pour la base de données (notez-le !)
- Région : choisissez **West EU (Paris)** ou la plus proche
- Cliquez sur **Create new project** et attendez 2 minutes

### 2.3 Créer les tables (schéma)
- Dans le menu gauche, cliquez sur **SQL Editor**
- Cliquez sur **New query**
- Copiez-collez le contenu du fichier `supabase/schema.sql`
- Cliquez sur **Run** (bouton vert)
- Vous devez voir "Success" en bas

### 2.4 Importer les données historiques
- Toujours dans SQL Editor → New query
- Copiez-collez le contenu du fichier `supabase/seed_data.sql`
- Cliquez sur **Run**
- ✅ Les 983 enregistrements historiques sont importés

### 2.5 Créer les comptes utilisateurs
- Dans le menu gauche, cliquez sur **Authentication** → **Users**
- Cliquez sur **Add user** pour chaque compte :

| Email | Mot de passe initial | Rôle |
|-------|---------------------|------|
| eacmghos@gmail.com | Admin@2025! | Superviseur |
| bakoumba@acmgabon.org | Eglise@2025! | Église |
| jerusalem@acmgabon.org | Eglise@2025! | Église |
| leyima@acmgabon.org | Eglise@2025! | Église |
| moandacentre@acmgabon.org | Eglise@2025! | Église |
| mounana@acmgabon.org | Eglise@2025! | Église |
| sucaf@acmgabon.org | Eglise@2025! | Église |
| idembemoanda@acmgabon.org | Eglise@2025! | Église |
| moanda3@acmgabon.org | Eglise@2025! | Église |
| sotraho@acmgabon.org | Eglise@2025! | Église |

> **⚠️ Important :** Après création de chaque compte, notez l'UUID généré par Supabase. Ouvrez `supabase/create_users.sql`, remplacez les UUID et exécutez-le dans SQL Editor pour lier chaque compte à son église.

### 2.6 Récupérer vos clés API
- Menu gauche → **Settings** → **API**
- Copiez :
  - **Project URL** : `https://xxxxxx.supabase.co`
  - **anon public key** : commence par `eyJ...`

---

## ÉTAPE 3 — Configurer et tester l'application

### 3.1 Ouvrir le projet dans le terminal
```bash
cd acm-gabon
```

### 3.2 Créer le fichier de configuration
- Copiez `.env.example` et renommez la copie `.env`
- Ouvrez `.env` et remplacez les valeurs :
  ```
  REACT_APP_SUPABASE_URL=https://VOTRE-ID.supabase.co
  REACT_APP_SUPABASE_ANON_KEY=votre-cle-anon-ici
  ```

### 3.3 Installer les dépendances
```bash
npm install
```
Attendez 2-3 minutes.

### 3.4 Tester en local
```bash
npm start
```
Le navigateur s'ouvre sur **http://localhost:3000**  
Connectez-vous avec : `eacmghos@gmail.com` / `Admin@2025!`

---

## ÉTAPE 4 — Publier sur Vercel (accessible depuis internet)

### 4.1 Créer un compte GitHub
- Allez sur **https://github.com** et créez un compte (gratuit)

### 4.2 Mettre le code sur GitHub
Dans le terminal :
```bash
git init
git add .
git commit -m "EACMG — Haut-Ogooué Sud - déploiement initial"
```
- Sur GitHub, créez un nouveau dépôt nommé `acm-gabon` (bouton **+** → **New repository**)
- Copiez les 2 commandes affichées par GitHub et exécutez-les dans le terminal

### 4.3 Déployer sur Vercel
- Allez sur **https://vercel.com**
- Cliquez sur **Sign up with GitHub**
- Cliquez sur **New Project** → importez `acm-gabon`
- Cliquez sur **Environment Variables** et ajoutez :
  - `REACT_APP_SUPABASE_URL` → votre URL Supabase
  - `REACT_APP_SUPABASE_ANON_KEY` → votre clé anon
- Cliquez sur **Deploy**
- En 3 minutes, votre URL est disponible : `https://eacmg-hos.vercel.app`

> 💡 Chaque fois que vous modifiez le code et le poussez sur GitHub, Vercel redéploie automatiquement.

---

## ÉTAPE 5 — Installer sur mobile

### Android (Chrome)
1. Ouvrez **Chrome** sur le téléphone
2. Allez sur `https://eacmg-hos.vercel.app`
3. Menu (3 points) → **Ajouter à l'écran d'accueil**
4. Appuyez sur **Ajouter**
5. ✅ L'icône EACMG — Haut-Ogooué Sud apparaît sur l'écran d'accueil

### iPhone / iPad (Safari uniquement)
1. Ouvrez **Safari** (pas Chrome)
2. Allez sur `https://eacmg-hos.vercel.app`
3. Bouton **Partager** (📤 en bas de l'écran)
4. Faites défiler → **Sur l'écran d'accueil**
5. Appuyez sur **Ajouter**
6. ✅ L'icône EACMG — Haut-Ogooué Sud apparaît sur l'écran d'accueil

---

## ÉTAPE 6 — Distribuer les accès aux églises

Envoyez à chaque responsable d'église :

---
**Application EACMG — Haut-Ogooué Sud — Accès**

Lien : https://eacmg-hos.vercel.app

Identifiant : [email de l'église]  
Mot de passe : Eglise@2025!

**Comment installer sur votre téléphone :**
- Android : ouvrez Chrome → menu → "Ajouter à l'écran d'accueil"
- iPhone : ouvrez Safari → bouton partager → "Sur l'écran d'accueil"

---

## 🛠️ Maintenance

### Ajouter une nouvelle église
1. Créez le compte dans Supabase Auth
2. Insérez le profil dans la table `profiles` via SQL Editor
3. Envoyez les identifiants au responsable

### Mettre à jour depuis Excel
1. Préparez votre fichier Excel selon le format habituel
2. Exécutez le script Python fourni (demandez à votre technicien)
3. Copiez-collez le SQL généré dans Supabase SQL Editor

### Sauvegarder les données
Supabase sauvegarde automatiquement toutes les 24h.  
Pour une sauvegarde manuelle : **Settings** → **Database** → **Backups**

---

## ❓ Questions fréquentes

**L'application ne se charge pas ?**  
→ Vérifiez que les variables d'environnement sont bien configurées sur Vercel.

**Un utilisateur ne peut pas se connecter ?**  
→ Vérifiez son compte dans Supabase Auth et que son profil existe dans la table `profiles`.

**Les données ne se synchronisent pas ?**  
→ Vérifiez que le Real-time est activé sur les tables dans Supabase → Database → Replication.

---

*EACMG — Haut-Ogooué Sud — Région Haut Ogooué Sud — v1.0 — Mars 2026*
