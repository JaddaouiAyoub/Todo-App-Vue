<template>
  <div class="space-y-6">
    <!-- FORMULAIRE D’AJOUT -->
    <div class="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
      <h2 class="text-lg font-semibold text-gray-800 mb-4">Ajouter une nouvelle tâche</h2>

      <form @submit.prevent="onAdd" class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div class="md:col-span-2">
          <label class="text-sm font-medium text-gray-700">Titre</label>
          <input v-model="title" type="text" placeholder="Titre de la tâche" class="mt-1 w-full input-base" />
        </div>

        <div class="md:col-span-3">
          <label class="text-sm font-medium text-gray-700">Description</label>
          <textarea v-model="description" rows="2" placeholder="Description (facultatif)" class="mt-1 w-full textarea-base"></textarea>
        </div>

        <div class="md:col-span-1 flex gap-3 mt-1">
          <button type="submit" :disabled="!canAdd" class="btn-primary w-full">➕ Ajouter</button>
          <button type="button" @click="clearForm" class="btn-ghost">Annuler</button>
        </div>
      </form>
    </div>

    <!-- LISTE AVEC SPLIT VIEW -->
    <div v-if="isLoading" class="text-center text-gray-500 py-10">Chargement des tâches...</div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- TÂCHES À FAIRE -->
      <div class="bg-gray-50 p-4 rounded-2xl border border-gray-100">
        <h3 class="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
          🕓 Tâches à faire
          <span class="text-xs text-gray-400 font-normal">({{ pendingTasks.length }})</span>
        </h3>

        <ul v-if="pendingTasks.length" class="space-y-3">
          <TaskCard
            v-for="task in pendingTasks"
            :key="task.id"
            :task="task"
            :editingId="editingId"
            :editTitle="editTitle"
            :editDescription="editDescription"
            v-model:editTitle="editTitle"
            v-model:editDescription="editDescription"
            @toggle="toggle"
            @startEdit="startEdit"
            @saveEdit="saveEdit"
            @cancelEdit="cancelEdit"
            @remove="remove"
          />
        </ul>
        <p v-else class="text-gray-400 text-sm text-center py-4">Aucune tâche en attente 🎯</p>
      </div>

      <!-- TÂCHES TERMINÉES -->
      <div class="bg-gray-50 p-4 rounded-2xl border border-gray-100">
        <h3 class="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
          ✅ Tâches terminées
          <span class="text-xs text-gray-400 font-normal">({{ completedTasks.length }})</span>
        </h3>

        <ul v-if="completedTasks.length" class="space-y-3">
          <TaskCard
            v-for="task in completedTasks"
            :key="task.id"
            :task="task"
            :editingId="editingId"
            :editTitle="editTitle"
            :editDescription="editDescription"
            v-model:editTitle="editTitle"
            v-model:editDescription="editDescription"
            @toggle="toggle"
            @startEdit="startEdit"
            @saveEdit="saveEdit"
            @cancelEdit="cancelEdit"
            @remove="remove"
          />
        </ul>
        <p v-else class="text-gray-400 text-sm text-center py-4">Aucune tâche terminée 💤</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useTaskStore } from '@/stores/taskStore';
import { storeToRefs } from 'pinia';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import TaskCard from './TaskCard.vue'; // composant séparé pour une carte tâche propre

const taskStore = useTaskStore();
const { tasks, isLoading } = storeToRefs(taskStore);

const title = ref('');
const description = ref('');

const editingId = ref(null);
const editTitle = ref('');
const editDescription = ref('');

const canAdd = computed(() => title.value.trim().length > 0);

const pendingTasks = computed(() => tasks.value.filter(t => !t.completed));
const completedTasks = computed(() => tasks.value.filter(t => t.completed));

const onAdd = async () => {
  if (!canAdd.value) return;
  try {
    await taskStore.createTask({
      title: title.value,
      description: description.value || ''
    });
    title.value = '';
    description.value = '';
    toast.success('Tâche ajoutée');
  } catch (e) {
    toast.error(e.message || 'Erreur lors de la création');
  }
};

const clearForm = () => {
  title.value = '';
  description.value = '';
};

const toggle = async (task) => {
  try {
    await taskStore.updateTask(task.id, { completed: !task.completed });
    toast.info('Statut mis à jour');
  } catch (e) {
    toast.error(e.message || 'Erreur lors de la mise à jour');
  }
};

const remove = async (id) => {
  if (!confirm('Supprimer cette tâche ?')) return;
  try {
    await taskStore.deleteTask(id);
    toast.warning('Tâche supprimée');
  } catch (e) {
    toast.error(e.message || 'Impossible de supprimer');
  }
};

const startEdit = (task) => {
  editingId.value = task.id;
  editTitle.value = task.title;
  editDescription.value = task.description || '';
};

const cancelEdit = () => {
  editingId.value = null;
  editTitle.value = '';
  editDescription.value = '';
};

const saveEdit = async (task) => {
  if (!editTitle.value.trim()) {
    toast.warning('Le titre ne peut pas être vide');
    return;
  }
  try {
    await taskStore.updateTask(task.id, {
      title: editTitle.value,
      description: editDescription.value
    });
    editingId.value = null;
    toast.success('Tâche mise à jour');
  } catch (e) {
    toast.error(e.message || 'Erreur lors de la mise à jour');
  }
};

// Charger les tâches au montage
if (tasks.value.length === 0) {
  taskStore.fetchTasks();
}
</script>

<style scoped>
@reference "tailwindcss"
.input-base {
  @apply border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition;
}
.textarea-base {
  @apply border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition;
}
.btn-primary {
  @apply bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-60 transition;
}
.btn-ghost {
  @apply bg-gray-100 text-gray-700 rounded-lg px-4 py-2 hover:bg-gray-200 transition;
}
</style>
