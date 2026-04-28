import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import BilanMedecin from '../views/BilanMedecin.vue'
import ListMedecin from '../views/ListMedecin.vue'
import AddMedecin from '../views/AddMedecin.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'login', component: LoginView },
    { path: '/home', name: 'home', component: BilanMedecin }, // Ton accueil
    { path: '/liste', name: 'liste', component: ListMedecin },
    { path: '/enregistrement', name: 'enregistrement', component: AddMedecin }
  ]
})

export default router