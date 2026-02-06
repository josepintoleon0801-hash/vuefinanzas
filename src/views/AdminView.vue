<script setup>
import { ref, onMounted } from 'vue';
import api from '../api/axios';
import { useRouter } from 'vue-router';

const users = ref([]);
const isLoading = ref(true);
const router = useRouter();

// Variables para el Modal de Detalles
const showModal = ref(false);
const selectedUser = ref(null);
const isLoadingDetails = ref(false);

// 1. CARGAR USUARIOS
const fetchUsers = async () => {
    try {
        const response = await api.get('/admin/users');
        users.value = response.data;
    } catch (error) {
        if (error.response?.status === 403) {
            alert("⛔ No tienes permiso.");
            router.push('/dashboard');
        }
    } finally {
        isLoading.value = false;
    }
};

// 2. ELIMINAR USUARIO
const deleteUser = async (user) => {
    if (!confirm(`¿Estás seguro de eliminar a ${user.name}? Esta acción es irreversible.`)) return;

    try {
        await api.delete(`/admin/users/${user.id}`);
        // Eliminarlo de la lista visualmente
        users.value = users.value.filter(u => u.id !== user.id);
        alert('Usuario eliminado.');
    } catch (error) {
        alert(error.response?.data?.message || 'Error al eliminar');
    }
};

// 3. VER DETALLES (ABRIR MODAL)
const openDetails = async (userId) => {
    showModal.value = true;
    isLoadingDetails.value = true;
    selectedUser.value = null; // Limpiar anterior

    try {
        const response = await api.get(`/admin/users/${userId}`);
        selectedUser.value = response.data;
    } catch (error) {
        alert('Error cargando detalles');
        showModal.value = false;
    } finally {
        isLoadingDetails.value = false;
    }
};

const closeModal = () => {
    showModal.value = false;
};

const formatDate = (date) => new Date(date).toLocaleDateString();

onMounted(() => fetchUsers());
</script>

<template>
    <div class="admin-container">

        <div class="admin-header">
            <div>
                <h1>Panel de Control</h1>
                <p class="subtitle">Gestión Total de Usuarios</p>
            </div>
            <button @click="router.push('/dashboard')" class="btn-back">⬅ Volver</button>
        </div>

        <div v-if="isLoading" class="loading">Cargando datos...</div>
        <div v-else class="table-card">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Usuario</th>
                        <th>Email</th>
                        <th>Plan</th>
                        <th>Rol</th>
                        <th>Fecha Registro</th>
                        <th class="text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="u in users" :key="u.id">
                        <td>
                            <div class="user-info">
                                <div class="avatar">{{ u.name.charAt(0).toUpperCase() }}</div>
                                <span class="name">{{ u.name }}</span>
                            </div>
                        </td>
                        <td class="email-text">{{ u.email }}</td>
                        <td>
                            <span :class="u.plan === 'premium' ? 'badge-premium' : 'badge-free'">
                                {{ u.plan ? u.plan.toUpperCase() : 'FREE' }}
                            </span>
                        </td>
                        <td>
                            <span :class="u.is_admin ? 'badge-admin' : 'badge-user'">
                                {{ u.is_admin ? 'ADMIN' : 'USER' }}
                            </span>
                        </td>
                        <td>{{ formatDate(u.created_at) }}</td>
                        <td class="text-right actions-cell">
                            <button @click="openDetails(u.id)" class="btn-icon btn-view" title="Ver Detalles">
                                👁️
                            </button>
                            <button v-if="!u.is_admin" @click="deleteUser(u)" class="btn-icon btn-delete"
                                title="Eliminar Usuario">
                                🗑️
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Detalles del Usuario</h3>
                    <button @click="closeModal" class="btn-close">×</button>
                </div>

                <div v-if="isLoadingDetails" class="modal-body loading-text">
                    Cargando información...
                </div>

                <div v-else-if="selectedUser" class="modal-body">
                    <div class="detail-row">
                        <strong>ID:</strong> {{ selectedUser.id }}
                    </div>
                    <div class="detail-row">
                        <strong>Nombre:</strong> {{ selectedUser.name }}
                    </div>
                    <div class="detail-row">
                        <strong>Email:</strong> {{ selectedUser.email }}
                    </div>
                    <div class="detail-row">
                        <strong>Equipo Personal ID:</strong> {{ selectedUser.current_team_id }}
                    </div>

                    <hr class="divider">

                    <h4>Últimos Movimientos</h4>
                    <ul v-if="selectedUser.transactions && selectedUser.transactions.length > 0"
                        class="transaction-list">
                        <li v-for="t in selectedUser.transactions" :key="t.id">
                            <span>{{ t.description }}</span>
                            <span :class="t.amount < 0 ? 'text-red' : 'text-green'">
                                ${{ t.amount }}
                            </span>
                        </li>
                    </ul>
                    <p v-else class="no-data">Este usuario no ha registrado movimientos aún.</p>
                </div>
            </div>
        </div>

    </div>
</template>

<style scoped>
/* Estilos Base */
.admin-container {
    min-height: 100vh;
    background-color: #f8fafc;
    padding: 3rem;
    font-family: 'Inter', sans-serif;
}

.admin-header {
    max-width: 1000px;
    margin: 0 auto 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

h1 {
    color: #0f172a;
    margin: 0;
    font-size: 1.8rem;
}

.subtitle {
    color: #64748b;
    margin: 5px 0 0;
}

.btn-back {
    background: white;
    border: 1px solid #cbd5e1;
    padding: 8px 16px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
}

.btn-back:hover {
    background: #e2e8f0;
}

/* Tabla */
.table-card {
    background: white;
    max-width: 1000px;
    margin: 0 auto;
    border-radius: 16px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    border: 1px solid #e2e8f0;
}

.admin-table {
    width: 100%;
    border-collapse: collapse;
}

.admin-table th {
    background: #f1f5f9;
    padding: 1rem;
    text-align: left;
    font-size: 0.75rem;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
}

.admin-table td {
    padding: 1rem;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
    color: #334155;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 10px;
}

.avatar {
    width: 32px;
    height: 32px;
    background: #3b82f6;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 0.8rem;
}

.name {
    font-weight: 600;
}

.email-text {
    color: #64748b;
    font-size: 0.9rem;
}

/* Badges */
.badge-premium {
    background: #fef3c7;
    color: #d97706;
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 800;
    border: 1px solid #fcd34d;
}

.badge-free {
    background: #f1f5f9;
    color: #64748b;
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 800;
    border: 1px solid #cbd5e1;
}

.badge-admin {
    background: #fee2e2;
    color: #ef4444;
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 800;
}

.badge-user {
    background: #e0f2fe;
    color: #0ea5e9;
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 800;
}

/* Botones de Acción */
.text-right {
    text-align: right;
}

.actions-cell {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
}

.btn-icon {
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 1.1rem;
    padding: 5px;
    border-radius: 4px;
    transition: background 0.2s;
}

.btn-view:hover {
    background: #e0f2fe;
}

.btn-delete:hover {
    background: #fee2e2;
}

/* MODAL */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    backdrop-filter: blur(2px);
}

.modal-content {
    background: white;
    width: 100%;
    max-width: 500px;
    border-radius: 16px;
    padding: 1.5rem;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    animation: popIn 0.3s ease;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
}

.modal-header h3 {
    margin: 0;
    color: #0f172a;
}

.btn-close {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #94a3b8;
}

.modal-body {
    font-size: 0.95rem;
    color: #334155;
}

.detail-row {
    margin-bottom: 0.5rem;
}

.divider {
    margin: 1.5rem 0;
    border: 0;
    border-top: 1px solid #e2e8f0;
}

.transaction-list {
    list-style: none;
    padding: 0;
    margin: 0;
}

.transaction-list li {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #f1f5f9;
}

.text-green {
    color: #10b981;
    font-weight: 600;
}

.text-red {
    color: #ef4444;
    font-weight: 600;
}

.no-data {
    color: #94a3b8;
    font-style: italic;
}

@keyframes popIn {
    0% {
        opacity: 0;
        transform: scale(0.95);
    }

    100% {
        opacity: 1;
        transform: scale(1);
    }
}
</style>