// stores/taskStore.js
import { ref } from 'vue';
import { defineStore } from 'pinia';
import apiClient from '@/plugins/axios';

// Helper : normalise la réponse pour récupérer la tâche (data.task ou data)
function extractTaskPayload(responseData) {
  if (!responseData) return null;
  if (responseData.task) return responseData.task;
  // si la réponse retourne directement l'objet task ou la liste
  return responseData;
}

export const useTaskStore = defineStore('tasks', () => {
  // --- STATE ---
  const tasks = ref([]);
  const isLoading = ref(false);
  const error = ref(null);

  // --- ACTIONS ---

  /**
   * Récupère toutes les tâches de l'utilisateur connecté depuis l'API.
   * Attend que l'API renvoie soit la liste directement, soit { success, data: [...]} ou { tasks: [...] }.
   */
  async function fetchTasks() {
    isLoading.value = true;
    error.value = null;
    try {
      const res = await apiClient.get('/tasks');
      // supporte plusieurs formats de réponse
      const payload = res.data;
      if (Array.isArray(payload)) {
        tasks.value = payload;
      } else if (payload.tasks && Array.isArray(payload.tasks)) {
        tasks.value = payload.tasks;
      } else if (payload.data && Array.isArray(payload.data)) {
        tasks.value = payload.data;
      } else {
        // fallback si backend renvoie { success: true, task: {...} } -> on met la task seule
        tasks.value = Array.isArray(payload) ? payload : [];
      }
    } catch (e) {
      console.error('Erreur de fetchTasks:', e);
      error.value = 'Impossible de charger les tâches.';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Récupère le détail d'une tâche (GET /tasks/:id)
   * Retourne la tâche ou lance une erreur.
   */
  async function getTask(taskId) {
    try {
      const { data } = await apiClient.get(`/tasks/${taskId}`);
      const task = extractTaskPayload(data);
      if (!task) throw new Error('Tâche introuvable');
      return task;
    } catch (e) {
      console.error('Erreur getTask:', e);
      throw e;
    }
  }

  /**
   * Crée une nouvelle tâche.
   * @param {object} taskData - { title, description, ... }
   */
  async function createTask(taskData) {
    try {
      const { data } = await apiClient.post('/tasks', taskData);
      const task = extractTaskPayload(data);
      if (!task) throw new Error('Réponse inattendue du serveur');
      // Ajoute au début pour UX (nouvelle en haut)
      tasks.value.unshift(task);
      console.log('✅ Tâche créée avec succès:', task);
      return task;
    } catch (e) {
      console.error('Erreur de createTask:', e);
      // rethrow pour que le composant affiche le message
      const message = e.response?.data?.message || e.message || 'Impossible de créer la tâche.';
      throw new Error(message);
    }
  }

  /**
   * Met à jour une tâche.
   * @param {number} taskId
   * @param {object} taskData
   */
  async function updateTask(taskId, taskData) {
    try {
      const { data } = await apiClient.put(`/tasks/${taskId}`, taskData);
      const updated = extractTaskPayload(data) || data;
      // Met à jour la tâche locale si trouvée
      const index = tasks.value.findIndex(t => t.id === taskId);
      if (index !== -1) {
        tasks.value[index] = {
          ...tasks.value[index],
          ...updated
        };
      } else {
        // si absent, on l'ajoute
        tasks.value.unshift(updated);
      }
      return updated;
    } catch (e) {
      console.error('Erreur de updateTask:', e);
      const message = e.response?.data?.message || e.message || 'Impossible de mettre à jour la tâche.';
      throw new Error(message);
    }
  }

  /**
   * Supprime une tâche.
   * @param {number} taskId
   */
  async function deleteTask(taskId) {
    try {
      await apiClient.delete(`/tasks/${taskId}`);
      tasks.value = tasks.value.filter(t => t.id !== taskId);
      return true;
    } catch (e) {
      console.error('Erreur de deleteTask:', e);
      const message = e.response?.data?.message || e.message || 'Impossible de supprimer la tâche.';
      throw new Error(message);
    }
  }

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask,
  };
});
