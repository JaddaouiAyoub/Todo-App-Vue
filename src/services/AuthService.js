// Importe notre client Axios pré-configuré
import apiClient from '@/plugins/axios';
// Importe le store Pinia pour mettre à jour l'état
import { useAuthStore } from '@/stores/auth';

/**
 * Logique métier pour l'authentification.
 * Ce service parle à l'API et met à jour le store.
 */
const AuthService = {
  
  /**
   * Tente de connecter l'utilisateur.
   * @param {object} credentials - { email, password }
   * @returns {Promise<boolean>} Vrai si succès, jette une erreur sinon.
   */
  async login(credentials) {
    // 1. Récupère le store
    const authStore = useAuthStore();

    try {
      // 2. Appelle l'API (ex: /api/auth/login)
      // Votre backend doit retourner { token, user }
      const { data } = await apiClient.post('/auth/login', credentials);

      if (!data.token || !data.user) {
        throw new Error("Réponse invalide du serveur lors de la connexion.");
      }

      // 3. Met à jour le store Pinia (qui sauvegarde dans localStorage)
      authStore.setAuthData(data.token, data.user);
      
      return true;

    } catch (error) {
      // 4. Gère les erreurs (ex: mot de passe incorrect)
      console.error("Erreur de connexion:", error);
      // Renvoie l'erreur pour que le composant puisse l'afficher
      throw error.response?.data?.message || "Une erreur est survenue.";
    }
  },

  /**
/**
 * Tente d'inscrire un nouvel utilisateur.
 * @param {object} userData - { full_name, email, password, ... }
 * @returns {Promise<boolean>} Vrai si succès, jette une erreur sinon.
 */
async register(userData) {
  const authStore = useAuthStore();
  console.log("Données d'inscription envoyées:", userData);

  try {
    console.log("Envoi de la requête d'inscription...");
    // 1. Appelle l'API (ex: /api/auth/register)
    const { data } = await apiClient.post('/auth/register', userData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    console.log("Réponse reçue de l'API d'inscription:", data);
    // 2. Vérifie la validité de la réponse
    if (!data.success) {
      throw new Error(data.message || "Échec de l'inscription.");
    }

    if (!data.token || !data.user) {
      throw new Error("Réponse invalide du serveur (token ou utilisateur manquant).");
    }

    // 3. Met à jour le store d'authentification
    authStore.setAuthData(data.token, data.user);

    console.log("data to store:", data);
    // console.log("Inscription réussie :", data.user);
    return data;

  } catch (error) {
    // 4. Gère les erreurs (erreur réseau, email déjà pris, etc.)
    console.error("Erreur d'inscription:", error);

    // Si le backend renvoie un message d’erreur explicite
    const message = error.response?.data?.message || error.message || "Une erreur est survenue.";
    throw new Error(message);
  }
},


  /**
   * Déconnecte l'utilisateur.
   */
  async logout() {
    const authStore = useAuthStore();
    
    try {
      // 1. Appelle l'API de déconnexion (nécessite le token)
      await apiClient.post('/auth/logout');
      
    } catch (error) {
      console.error("Erreur lors de la déconnexion API:", error);
      // On continue quoi qu'il arrive, il faut déconnecter l'utilisateur localement.
    } finally {
      // 2. Nettoie le store Pinia (ce qui vide le localStorage et redirige)
      authStore.clearAuth();
    }
  }
};

export default AuthService;