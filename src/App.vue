<script setup>
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

// 1. Récupère le store
const authStore = useAuthStore();

// 2. Quand l'application se charge
onMounted(() => {
  // 3. Essaye de récupérer l'utilisateur si un token est présent
  // C'est la fonction 'fetchUser' qu'on a créée dans le store
  // Si le token est expiré, l'intercepteur Axios (401)
  // et le store (clearAuth) géreront la déconnexion.
  authStore.fetchUser();
});
</script>

<template>
  <!-- La balise 'Toaster' est nécessaire pour les notifications shadcn -->
  <!-- Vous devez l'installer/configurer avec shadcn-vue -->
  <!-- <Toaster /> --> 
  
  <!-- Affiche la page active (Login, Dashboard, etc.) -->
  <RouterView />
</template>