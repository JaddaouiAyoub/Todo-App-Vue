import axios from 'axios';

    /**
     * Crée une instance Axios pré-configurée.
     * C'est cette instance que TOUTE l'application utilisera pour les appels API.
     */
    const apiClient = axios.create({
        // Récupère l'URL de base depuis le fichier .env
        baseURL: import.meta.env.VITE_API_BASE_URL,
        
        // Accepte le JSON et s'identifie comme client XHR
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        }
    });

    // L'intercepteur sera ajouté ici plus tard (Étape 5)
    
    export default apiClient;