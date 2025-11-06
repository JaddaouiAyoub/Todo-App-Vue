import { createRouter, createWebHistory } from 'vue-router';
// Importe le store pour le vérifier dans le garde
import { useAuthStore } from '@/stores/auth';

// Importez vos composants de vue (on les crée à l'étape 7)
import DashboardView from '@/views/DashboardView.vue';
import RegisterView from '@/views/RegisterView.vue'; // On l'ajoute
import LoginView from '@/views/LoginView.vue';
import NotificationsView from '@/views/NotificationsView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      // meta: pour les utilisateurs déjà connectés
      meta: { requiresGuest: true } 
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { requiresGuest: true }
    },
    {
      path: '/dashboard', // Page d'accueil protégée
      name: 'dashboard',
      component: DashboardView,
      // meta: pour les pages qui nécessitent d'être connecté
      meta: { requiresAuth: true }
    },
    {
      path: '/notifications',
      name: 'notifications',
      component: () => NotificationsView,
    },
    // Redirection par défaut : si connecté -> dashboard, sinon -> login
    {
      path: '/',
      redirect: (to) => {
        const authStore = useAuthStore();
        return authStore.isAuthenticated ? '/dashboard' : '/login';
      }
    }
  ]
});

// --- LE GARDE DE NAVIGATION (Le "Vigile") ---
// S'exécute avant CHAQUE changement de route
router.beforeEach((to, from, next) => {
  // Initialise le store à l'intérieur du garde
  const authStore = useAuthStore();

  // 1. Vérifie si la page nécessite d'être connecté (ex: /dashboard)
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Si l'utilisateur n'est pas connecté, on le redirige vers le login
    next({ name: 'login' });
  
  // 2. Vérifie les pages "invité" (ex: /login)
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    // Si l'utilisateur est déjà connecté, on l'envoie au dashboard
    next({ name: 'dashboard' });

  // 3. Sinon (la route est publique ou l'utilisateur a le droit)
  } else {
    // On le laisse passer
    next();
  }
});

export default router;