import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import './style.css';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'comisiones', component: () => import('./views/Comisiones.vue') },
    { path: '/vendedores', name: 'vendedores', component: () => import('./views/Vendedores.vue') },
    { path: '/ventas', name: 'ventas', component: () => import('./views/Ventas.vue') },
    { path: '/reglas', name: 'reglas', component: () => import('./views/Reglas.vue') },
  ],
});

createApp(App).use(router).mount('#app');
