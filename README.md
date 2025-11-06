# 📝 Todo Frontend (Vue 3 + Vite + TypeScript)

Application frontend du projet **Todo App**, développée avec **Vue 3**, **Vite**, **TypeScript**, **TailwindCSS** et **Pinia**.  
Elle interagit avec une API Laravel et affiche des notifications en temps réel grâce à **Pusher**.

---

## ⚙️ Installation

```bash
git clone https://github.com/JaddaouiAyoub/Todo-App-Vue.git
cd Todo-App-Vue
npm install
npm run dev
```

🔑 Variables d’environnement

Crée un fichier .env à la racine :

VITE_API_BASE_URL=http://localhost:8000/api
VITE_PUSHER_APP_KEY=xxxxxxxxxxxxx
VITE_PUSHER_APP_CLUSTER=eu

🧭 Routes principales (src/router/index.ts)
| Route            | Nom           | Accès  | Description                        |
| ---------------- | ------------- | ------ | ---------------------------------- |
| `/login`         | login         | invité | Page de connexion                  |
| `/register`      | register      | invité | Page d’inscription                 |
| `/dashboard`     | dashboard     | auth   | Liste des tâches                   |
| `/notifications` | notifications | invité   | Notifications temps réel           |
| `/`              | —             | —      | Redirection auto (login/dashboard) |
