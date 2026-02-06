import { createRouter, createWebHistory } from 'vue-router'

// IMPORTA TUS VISTAS
// Ajusta la ruta si moviste LoginView a la carpeta 'auth'
import LoginView from '../views/LoginView.vue' 
import RegisterView from '../views/auth/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import TransactionsView from '../views/TransactionsView.vue'
import DebtsView from '../views/DebtsView.vue'
import CategoriesView from '../views/CategoriesView.vue'
import SavingsGoalsView from '../views/SavingsGoalsView.vue'
import BudgetsView from '../views/BudgetsView.vue'
import IncomeView from '../views/IncomeView.vue'
import ReportsView from '../views/ReportsView.vue'
import AdminView from '../views/AdminView.vue' // <--- IMPORTANTE

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView
    },
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true }
    },
    {
      path: '/transactions',
      name: 'transactions',
      component: TransactionsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/debts',
      name: 'debts',
      component: DebtsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/categories',
      name: 'categories',
      component: CategoriesView,
      meta: { requiresAuth: true }
    },
    {
      path: '/savings-goals',
      name: 'savings-goals',
      component: SavingsGoalsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/budgets',
      name: 'Presupuesto',
      component: BudgetsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bills', // Corregí el nombre a minúsculas estándar
      name: 'BillsView',
      component: () => import('../views/BillsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/incomes',
      name: 'Ingresos',
      component: IncomeView,
      meta: { requiresAuth: true }
    },
    {
      path: '/reports',
      name: 'reports',
      component: ReportsView,
      meta: { requiresAuth: true }
    },
    // --- RUTA DE ADMIN ---
    {
      path: '/admin/users',
      name: 'AdminUsers',
      component: AdminView,
      meta: { requiresAuth: true }
    }
  ]
})

// --- GUARDIA DE SEGURIDAD ---
router.beforeEach((to, from, next) => {
  // CORRECCIÓN VITAL: Debe coincidir con lo que guardamos en el Login
  const token = localStorage.getItem('token'); 

  if (to.meta.requiresAuth && !token) {
    // Si la ruta es privada y no hay token -> Login
    next({ name: 'login' });
  } else if (to.name === 'login' && token) {
    // Si intenta ir al login pero ya tiene token -> Dashboard
    next({ name: 'dashboard' });
  } else {
    // Todo bien, pase
    next();
  }
});

export default router;