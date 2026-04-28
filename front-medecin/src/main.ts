import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
// main.ts
import '@/assets/theme-patch.css'
// Importation de nos pages (Vérifie bien que LoginView.vue existe dans ton dossier views)
import LoginView from './views/LoginView.vue'
import AddMedecin from './views/AddMedecin.vue'
import ListMedecin from './views/ListMedecin.vue'
import BilanMedecin from './views/BilanMedecin.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 1. La racine '/' doit être le LOGIN
    { path: '/', name: 'login', component: LoginView },
    
    // 2. L'accueil (Bilan) doit être sur '/home'
    { path: '/home', name: 'home', component: BilanMedecin },
    
    // 3. Les autres pages
    { path: '/enregistrement', name: 'enregistrement', component: AddMedecin },
    { path: '/liste', name: 'liste', component: ListMedecin },
  ]
})

const app = createApp(App)
app.use(router)
app.mount('#app')