import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '@/plugins/axios'; // Notre instance Axios !
import { useRouter } from 'vue-router'; // On l'importera ici plus tard
// import { jwtDecode } from 'jwt-decode'; // On l'utilisera si nécessaire

/**
 * Le "cerveau" de l'authentification.
 * Il gère le state (token, user) et le persiste dans le localStorage.
 */
export const useAuthStore = defineStore('auth', () => {

    // --- STATE ---
    
    // Essaie de récupérer le token depuis le localStorage au démarrage
    const token = ref(localStorage.getItem('token') || null);
    
    // Essaie de récupérer les infos utilisateur (en JSON)
    const user = ref(JSON.parse(localStorage.getItem('user')) || null);
    
    // On garde le router en référence pour les redirections
    const router = useRouter(); 

    // --- GETTERS (Computed) ---
    
    /**
     * Getter simple pour savoir si l'utilisateur est connecté.
     * Vrai seulement si on a un token ET des infos utilisateur.
     */
    const isAuthenticated = computed(() => !!token.value && !!user.value);
    
    /**
     * Getter pour le nom de l'utilisateur (utile pour l'UI)
     * Note: 'full_name' vient de votre migration Laravel.
     */
    const userName = computed(() => user.value?.full_name || 'Utilisateur');

    
    // --- ACTIONS ---

    /**
     * Action pour stocker le token et les données utilisateur
     * @param {object} authData - Doit contenir { token, user }
     */
    function setAuthData(tokenData, userData) {
        // Stocke dans le state de Pinia
        token.value = tokenData;
        user.value = userData;

        // Persiste dans le localStorage
        localStorage.setItem('token', tokenData);
        localStorage.setItem('user', JSON.stringify(userData));

        // IMPORTANT : Configure l'intercepteur Axios (on le fera à l'étape 5)
        // Pour l'instant, on met juste le token par défaut pour les futurs appels
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokenData}`;
    }

    /**
     * Action pour vider l'authentification (Logout)
     */
    function clearAuth() {
        // Vide le state de Pinia
        token.value = null;
        user.value = null;

        // Vide le localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Retire le header d'authentification d'Axios
        delete apiClient.defaults.headers.common['Authorization'];

        // Redirige vers la page de login
        // Note: Assurez-vous que le router est bien injecté
        if (router) {
            router.push('/login');
        } else {
            // Fallback si le routeur n'est pas prêt
            window.location.href = '/login';
        }
    }

    /**
     * Action pour tenter de rafraîchir les données utilisateur au chargement de l'app.
     * Utile si le token est valide mais que l'app a été fermée.
     */
    async function fetchUser() {
        if (!token.value) {
            return; // Pas de token, rien à faire
        }
        
        // Configure le header juste pour cet appel (au cas où il ne serait pas déjà là)
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;

        try {
            // Appelle la route /me de votre backend
            const { data } = await apiClient.get('/auth/me');
            
            // Met à jour les données utilisateur dans le state
            user.value = data;
            localStorage.setItem('user', JSON.stringify(data));
            
        } catch (error) {
            // Si le token est invalide ou expiré (erreur 401)
            console.error("Échec de la récupération de l'utilisateur:", error);
            clearAuth(); // Nettoie les données invalides
        }
    }

    // --- À propos du décodage du token (votre question) ---
    // Vous avez demandé de "décoder le token".
    // C'est une bonne idée, mais surtout pour vérifier la date d'expiration.
    // Il est PLUS SÉCURISÉ de récupérer les infos utilisateur (nom, email)
    // via un appel API à `/auth/me` (ce que fait `fetchUser`).
    // Pourquoi ? Car les infos dans le token peuvent être obsolètes
    // si l'utilisateur a changé son nom, alors que `/auth/me`
    // récupère toujours les données fraîches de la base de données.
    
    // On va donc exposer ce qu'il faut à notre application
    return {
        // State
        token,
        user,
        
        // Getters
        isAuthenticated,
        userName,

        // Actions
        setAuthData,
        clearAuth,
        fetchUser
    };
});