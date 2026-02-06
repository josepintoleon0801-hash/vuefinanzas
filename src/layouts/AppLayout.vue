<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const { logout } = useAuth();
const route = useRoute();
const isActive = (path) => route.path === path;
const isAdmin = ref(false);

onMounted(() => {
    // Verificar si es Admin al cargar la página
    const userStr = localStorage.getItem('user');
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            isAdmin.value = user.is_admin === true || user.is_admin === 1;
        } catch (e) {
            console.error(e);
        }
    }
});
</script>

<template>
    <div class="app-layout">
        <aside class="sidebar">
            <div class="sidebar-header">
                <div class="logo-box">TF</div>
                <h2>TuFinanza</h2>
            </div>

            <nav class="sidebar-nav">
                <router-link to="/dashboard" class="nav-item" :class="{ active: isActive('/dashboard') }">📊
                    Dashboard</router-link>
                <router-link to="/transactions" class="nav-item" :class="{ active: isActive('/transactions') }">💰
                    Movimientos</router-link>
                <router-link to="/categories" class="nav-item" :class="{ active: isActive('/categories') }">🗂️
                    Categorías</router-link>
                <router-link to="/savings-goals" class="nav-item" :class="{ active: isActive('/savings-goals') }">🐷
                    Ahorros</router-link>
                <router-link to="/debts" class="nav-item" :class="{ active: isActive('/debts') }">🏦
                    Deudas</router-link>
                <router-link to="/budgets" class="nav-item" :class="{ active: isActive('/budgets') }">📉
                    Presupuesto</router-link>
                <router-link to="/bills" class="nav-item" :class="{ active: isActive('/bills') }">🧾 Fijos</router-link>
                <router-link to="/incomes" class="nav-item" :class="{ active: isActive('/incomes') }">💸
                    Ingresos</router-link>
                <router-link to="/reports" class="nav-item" :class="{ active: isActive('/reports') }">📈 Reporte
                    Anual</router-link>

                <div v-if="isAdmin" class="admin-section">
                    <p class="section-title">ADMINISTRACIÓN</p>
                    <router-link to="/admin/users" class="nav-item admin-link"
                        :class="{ active: isActive('/admin/users') }">
                        👮‍♂️ Usuarios
                    </router-link>
                </div>
            </nav>

            <div class="sidebar-footer">
                <button @click="logout" class="btn-logout">🚪 Salir</button>
            </div>
        </aside>

        <main class="main-content">
            <header class="top-bar">
                <div class="breadcrumbs">App / {{ route.name }}</div>
                <div class="user-profile">
                    <div class="avatar">U</div>
                </div>
            </header>
            <div class="page-container">
                <slot></slot>
            </div>
        </main>
    </div>
</template>

<style scoped>
/* Tus estilos existentes + estilos de admin */
.app-layout {
    display: flex;
    min-height: 100vh;
    background: transparent;
}

.sidebar {
    width: 260px;
    background: rgba(15, 23, 42, 0.85);
    backdrop-filter: blur(10px);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    color: white;
    display: flex;
    flex-direction: column;
    position: fixed;
    height: 100%;
    z-index: 100;
}

.sidebar-header {
    padding: 2rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-box {
    width: 35px;
    height: 35px;
    background: white;
    color: #1e3a8a;
    border-radius: 8px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
}

.sidebar-nav {
    padding: 1.5rem 1rem;
    flex: 1;
    overflow-y: auto;
}

.nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0.9rem 1rem;
    color: #94a3b8;
    text-decoration: none;
    border-radius: 10px;
    margin-bottom: 0.5rem;
    font-weight: 500;
    transition: all 0.2s;
}

.nav-item:hover {
    background: rgba(255, 255, 255, 0.1);
    color: white;
}

.nav-item.active {
    background: #3b82f6;
    color: white;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.sidebar-footer {
    padding: 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.btn-logout {
    background: none;
    border: none;
    color: #fca5a5;
    cursor: pointer;
    font-weight: 500;
    width: 100%;
    text-align: left;
}

.main-content {
    flex: 1;
    margin-left: 260px;
    display: flex;
    flex-direction: column;
}

.top-bar {
    height: 70px;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 2rem;
    color: white;
}

.user-profile .avatar {
    width: 36px;
    height: 36px;
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.page-container {
    width: 100%;
    animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUpFade {
    0% {
        opacity: 0;
        transform: translateY(20px);
    }

    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

/* ADMIN STYLES */
.admin-section {
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.section-title {
    font-size: 0.7rem;
    color: #64748b;
    padding-left: 1rem;
    margin-bottom: 0.5rem;
    font-weight: 800;
    letter-spacing: 1px;
}

.admin-link {
    color: #fca5a5 !important;
}

.admin-link.active {
    background: #ef4444;
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}
</style>