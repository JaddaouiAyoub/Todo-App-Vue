<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AuthService from '@/services/AuthService';
import { useAuthStore } from '@/stores/auth';

// Import des composants shadcn (à installer)
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';

// Références pour les champs du formulaire
const email = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

const router = useRouter();
const authStore = useAuthStore();

// Fonction de soumission
const handleLogin = async () => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    // 1. Appelle le service d'authentification
    await AuthService.login({
      email: email.value,
      password: password.value,
    });

    // 2. Si succès, redirige vers le dashboard
    router.push({ name: 'dashboard' });

  } catch (error) {
    // 3. Si erreur, affiche le message
    errorMessage.value = error.toString();
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-2xl font-bold text-center">Connexion</CardTitle>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleLogin" class="space-y-4">
          <div class="space-y-2">
            <Label for="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="votre@email.com"
              v-model="email"
              required
            />
          </div>
          <div class="space-y-2">
            <Label for="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              v-model="password"
              required
            />
          </div>
          
          <p v-if="errorMessage" class="text-sm text-red-600">
            {{ errorMessage }}
          </p>

          <Button type="submit" class="w-full" :disabled="isLoading">
            {{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}
          </Button>
        </form>
      </CardContent>
      <CardFooter class="text-sm text-center">
        Pas encore de compte ? 
        <RouterLink to="/register" class="ml-1 font-medium text-blue-600 hover:underline">
          S'inscrire
        </RouterLink>
      </CardFooter>
    </Card>
  </div>
</template>