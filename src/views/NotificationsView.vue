<template>
  <div class="p-6 min-h-screen bg-gradient-to-b from-blue-50 to-white">
    <h2 class="text-3xl font-bold text-blue-700 mb-6 flex items-center gap-2">
      <span>📢</span> Notifications en temps réel
    </h2>

    <div
      v-if="notifications.length === 0"
      class="text-gray-500 text-center mt-10 text-lg"
    >
      Aucune notification pour le moment... ⏳
    </div>

    <transition-group name="fade" tag="ul" class="space-y-3">
      <li
        v-for="(notif, index) in notifications"
        :key="index"
        class="bg-white shadow-md border border-blue-100 p-4 rounded-2xl hover:shadow-lg transition duration-300 ease-in-out"
      >
        <div class="flex justify-between items-start">
          <h3 class="text-lg font-semibold text-blue-700">
            📝 {{ notif.task.title }}
          </h3>
          <span class="text-xs text-gray-400">
            {{ formatDate(notif.task.created_at) }}
          </span>
        </div>
        <p class="text-gray-600 mt-1">{{ notif.task.description }}</p>

        <div class="mt-3 flex justify-end">
          <span class="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
            👤 Utilisateur #{{ notif.task.user_id }}
          </span>
        </div>
      </li>
    </transition-group>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Pusher from "pusher-js";

const notifications = ref([]);

onMounted(() => {
  Pusher.logToConsole = false;

  const pusher = new Pusher(import.meta.env.VITE_PUSHER_APP_KEY, {
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER || "eu",
  });

  const channel = pusher.subscribe("tasks");

  channel.bind("task.created", (data) => {
    console.log("📨 Nouvelle notification reçue :", data);

    notifications.value.unshift({
      task: data.task,
    });
  });
});

// ✅ Formatage de la date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.5s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
