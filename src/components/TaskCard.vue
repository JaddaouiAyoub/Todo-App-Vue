<template>
  <li class="bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition flex flex-col gap-3">
    <div class="flex items-start gap-3 w-full">
      <input
        type="checkbox"
        :checked="task.completed"
        @change="$emit('toggle', task)"
        class="w-5 h-5 mt-1 accent-blue-600"
      />

      <div class="flex-1">
        <!-- Mode normal -->
        <div v-if="editingId !== task.id">
          <h3 :class="['font-semibold text-lg', task.completed ? 'line-through text-gray-400' : 'text-gray-800']">
            {{ task.title }}
          </h3>
          <p v-if="task.description" class="text-sm text-gray-500 mt-1" :class="task.completed ? 'line-through' : ''">
            {{ task.description }}
          </p>
          <small class="text-xs text-gray-400">{{ formatDate(task.created_at) }}</small>
        </div>

        <!-- Mode édition -->
        <div v-else class="space-y-2">
          <input
            :value="editTitle"
            @input="$emit('update:editTitle', $event.target.value)"
            class="w-full input-base"
          />
          <textarea
            :value="editDescription"
            @input="$emit('update:editDescription', $event.target.value)"
            rows="2"
            class="w-full textarea-base"
          ></textarea>
        </div>
      </div>
    </div>

    <div class="flex gap-2 justify-end">
      <button v-if="editingId !== task.id" @click="$emit('startEdit', task)" class="btn-ghost-sm">Éditer</button>
      <button v-else @click="$emit('saveEdit', task)" class="btn-primary-sm">Sauver</button>
      <button v-if="editingId === task.id" @click="$emit('cancelEdit')" class="btn-ghost-sm">Annuler</button>
      <button @click="$emit('remove', task.id)" class="btn-danger-sm">Supprimer</button>
    </div>
  </li>
</template>

<script setup>
defineProps(['task', 'editingId', 'editTitle', 'editDescription']);
defineEmits(['toggle', 'startEdit', 'saveEdit', 'cancelEdit', 'remove', 'update:editTitle', 'update:editDescription']);

const formatDate = (d) => (d ? new Date(d).toLocaleString() : '');
</script>

<style scoped>
@reference "tailwindcss"
.btn-ghost-sm {
  @apply text-sm px-3 py-1 border rounded-md hover:bg-gray-50;
}
.btn-primary-sm {
  @apply bg-blue-600 text-white text-sm px-3 py-1 rounded-md hover:bg-blue-700;
}
.btn-danger-sm {
  @apply text-sm px-3 py-1 rounded-md bg-red-50 text-red-600 border border-red-100 hover:bg-red-100;
}
</style>
