<script setup>
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import AuthService from '@/services/AuthService';
import { Button } from '@/components/ui/button';
import TaskList from '@/components/TaskList.vue';

const authStore = useAuthStore();

// Récupère le nom de l'utilisateur de manière réactive depuis le store
const userName = computed(() => authStore.user?.full_name || 'Utilisateur');

const handleLogout = () => {
  AuthService.logout();
  // La redirection est gérée par le 'clearAuth' et le garde de navigation
};
</script>

<!-- Extrait Dashboard.vue -->
<template>
  <div class="p-8">
    <header class="flex items-center justify-between pb-4 border-b">
      <h1 class="text-3xl font-bold">Tableau de bord</h1>
      <div class="flex items-center gap-4">
        <span class="text-lg">Bonjour, <span class="font-semibold">{{ userName }}</span></span>
        <Button @click="handleLogout" variant="outline">Se déconnecter</Button>
      </div>
    </header>

    <main class="pt-8">
      <h2 class="text-2xl mb-4">Vos tâches</h2>
      <TaskList />
    </main>
  </div>
</template>
