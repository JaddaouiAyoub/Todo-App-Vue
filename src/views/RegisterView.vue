<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AuthService from '@/services/AuthService';
import { useAuthStore } from '@/stores/auth';

// UI Components (shadcn)
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';

const full_name = ref('');
const email = ref('');
const password = ref('');
const password_confirmation = ref('');
const phone_number = ref('');
const address = ref('');
const image = ref(null);

const isLoading = ref(false);
const errorMessage = ref('');

const router = useRouter();
const authStore = useAuthStore();

const handleFileChange = (event) => {
  image.value = event.target.files[0];
};

// Fonction d'inscription
const handleRegister = async () => {
  errorMessage.value = '';
  isLoading.value = true;

  // Validation simple côté front
  if (password.value !== password_confirmation.value) {
    errorMessage.value = 'Les mots de passe ne correspondent pas.';
    isLoading.value = false;
    return;
  }

  try {
    // Création du FormData pour gérer l'image
    const formData = new FormData();
    formData.append('full_name', full_name.value);
    formData.append('email', email.value);
    formData.append('password', password.value);
    formData.append('password_confirmation', password_confirmation.value);
    if (phone_number.value) formData.append('phone_number', phone_number.value);
    if (address.value) formData.append('address', address.value);
    if (image.value) formData.append('image', image.value);

    // Appel API
    const response = await AuthService.register(formData);
    console.log("Réponse d'inscription reçue dans le composant :", response);
    // Enregistrer le token et utilisateur dans le store (si ton AuthService le fait déjà)
    // authStore.setUser(response.user);
    // authStore.setToken(response.token);

    router.push({ name: 'dashboard' });
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      'Erreur lors de la création du compte. Vérifiez vos informations.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
    <Card class="w-full max-w-md shadow-lg hover:shadow-xl transition-all duration-300">
      <CardHeader class="text-center">
        <CardTitle class="text-2xl font-bold text-gray-800">Créer un compte</CardTitle>
      </CardHeader>

      <CardContent>
        <form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <Label for="fullname">Nom complet</Label>
            <Input id="fullname" v-model="full_name" placeholder="Votre nom complet" required />
          </div>

          <div>
            <Label for="email">Email</Label>
            <Input id="email" type="email" v-model="email" placeholder="votre@email.com" required />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label for="password">Mot de passe</Label>
              <Input id="password" type="password" v-model="password" required />
            </div>
            <div>
              <Label for="password_confirmation">Confirmer le mot de passe</Label>
              <Input id="password_confirmation" type="password" v-model="password_confirmation" required />
            </div>
          </div>

          <div>
            <Label for="phone">Téléphone</Label>
            <Input id="phone" v-model="phone_number" placeholder="+212..." />
          </div>

          <div>
            <Label for="address">Adresse</Label>
            <Input id="address" v-model="address" placeholder="Votre adresse" />
          </div>
<!-- 
          <div>
            <Label for="image">Photo de profil (optionnelle)</Label>
            <Input id="image" type="file" accept="image/*" @change="handleFileChange" />
          </div> -->

          <p v-if="errorMessage" class="text-sm text-red-600 text-center">
            {{ errorMessage }}
          </p>

          <Button
            type="submit"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200"
            :disabled="isLoading"
          >
            {{ isLoading ? 'Création en cours...' : "S'inscrire" }}
          </Button>
        </form>
      </CardContent>

      <CardFooter class="text-sm text-center text-gray-600">
        Déjà un compte ?
        <RouterLink to="/login" class="ml-1 font-medium text-blue-600 hover:underline">
          Se connecter
        </RouterLink>
      </CardFooter>
    </Card>
  </div>
</template>
