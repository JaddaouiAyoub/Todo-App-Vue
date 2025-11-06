import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Vue3Toastify, { toast } from 'vue3-toastify'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// ✅ Configuration du plugin
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: "top-right",
  theme: "colored"
})

app.mount('#app')
