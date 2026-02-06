<script setup>
import { ref, onMounted, computed } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import api from '../api/axios';

const incomes = ref([]);
const isLoading = ref(true);
const editingId = ref(null);
const tempGoal = ref(0);

// --- CONTROL DE TIEMPO ---
const currentDate = ref(new Date());
const monthName = computed(() => new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(currentDate.value));

const changeMonth = (delta) => {
    const newDate = new Date(currentDate.value);
    newDate.setMonth(newDate.getMonth() + delta);
    currentDate.value = newDate;
    fetchIncomes(); // Recargar al cambiar mes
};
// -------------------------

// Modal Crear
const showCreateModal = ref(false);
const newIncomeForm = ref({ name: '', color: '#10b981', limit: '' });

const fetchIncomes = async () => {
    isLoading.value = true;
    try {
        const month = currentDate.value.getMonth() + 1;
        const year = currentDate.value.getFullYear();
        // Enviamos mes y año
        const response = await api.get(`/budgets?type=income&month=${month}&year=${year}`);
        incomes.value = response.data;
    } catch (error) {
        console.error(error);
    } finally {
        isLoading.value = false;
    }
};

const saveGoal = async (category) => {
    try {
        await api.put(`/budgets/${category.id}`, { limit: tempGoal.value });
        category.limit = tempGoal.value;
        editingId.value = null;
    } catch (error) {
        alert('Error guardando meta');
    }
};

const createIncome = async () => {
    try {
        await api.post('/categories', {
            name: newIncomeForm.value.name,
            color: newIncomeForm.value.color,
            type: 'income',
            monthly_budget: newIncomeForm.value.limit || 0
        });
        showCreateModal.value = false;
        newIncomeForm.value = { name: '', color: '#10b981', limit: '' };
        fetchIncomes();
    } catch (error) {
        alert('Error creando ingreso');
    }
};

const startEdit = (category) => {
    editingId.value = category.id;
    tempGoal.value = category.limit;
};

const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);
const getProgress = (current, goal) => goal <= 0 ? 0 : Math.min(100, (current / goal) * 100);

onMounted(() => fetchIncomes());
</script>

<template>
    <AppLayout>
        <div class="page-content">
            <div class="header-flex">
                <div>
                    <h1>Mis Ingresos</h1>
                    <p class="subtitle">Lo que esperas ganar vs. Lo real.</p>
                </div>
                <button @click="showCreateModal = true" class="btn btn-primary">+ Nuevo Ingreso</button>
            </div>

            <div class="month-navigator">
                <button @click="changeMonth(-1)" class="nav-btn">◀</button>
                <span class="current-month">{{ monthName }}</span>
                <button @click="changeMonth(1)" class="nav-btn">▶</button>
            </div>

            <div v-if="isLoading" class="loading">Cargando metas...</div>

            <div v-else class="income-grid">
                <div v-for="item in incomes" :key="item.id" class="income-card">
                    <div class="card-header">
                        <div class="icon-box" :style="{ background: item.color + '20', color: item.color }">💰</div>
                        <h3>{{ item.name }}</h3>
                        <button v-if="editingId !== item.id" @click="startEdit(item)" class="btn-edit-icon">⚙️</button>
                    </div>

                    <div class="comparison-row">
                        <div class="comp-item">
                            <span class="label">Proyectado</span>
                            <div v-if="editingId === item.id" class="edit-box">
                                <input v-model="tempGoal" type="number" class="mini-input"
                                    @keyup.enter="saveGoal(item)" />
                                <button @click="saveGoal(item)" class="btn-save">OK</button>
                            </div>
                            <div v-else class="value">{{ money(item.limit) }}</div>
                        </div>
                        <div class="vs-divider">vs</div>
                        <div class="comp-item right">
                            <span class="label">Real ({{ monthName.split(' ')[0] }})</span>
                            <div class="value"
                                :class="item.spent >= item.limit && item.limit > 0 ? 'text-success' : 'text-dark'">
                                {{ money(item.spent) }}
                            </div>
                        </div>
                    </div>

                    <div class="progress-container">
                        <div class="progress-track">
                            <div class="progress-fill"
                                :style="{ width: getProgress(item.spent, item.limit) + '%', background: item.spent >= item.limit ? '#10b981' : '#3b82f6' }">
                            </div>
                        </div>
                        <div class="progress-info">
                            <span v-if="item.spent >= item.limit && item.limit > 0" class="text-success">
                                🎉 Meta superada por <strong>{{ money(item.spent - item.limit) }}</strong>
                            </span>
                            <span v-else-if="item.limit > 0" class="text-pending">
                                Faltan <strong>{{ money(item.limit - item.spent) }}</strong>
                            </span>
                            <span v-else class="text-muted">Sin proyección</span>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
                <div class="modal">
                    <h2>Nuevo Ingreso</h2>
                    <form @submit.prevent="createIncome">
                        <label>Nombre</label><input v-model="newIncomeForm.name" class="input" required />
                        <label>Monto Proyectado</label><input v-model="newIncomeForm.limit" type="number" class="input"
                            required />
                        <div class="modal-actions">
                            <button type="button" @click="showCreateModal = false"
                                class="btn btn-secondary">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Crear</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </AppLayout>
</template>

<style scoped>
/* Estilos Globales para Componentes Mensuales */
.month-navigator {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    background: white;
    padding: 1rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.current-month {
    font-size: 1.2rem;
    font-weight: 800;
    text-transform: capitalize;
    color: #1e293b;
    min-width: 180px;
    text-align: center;
}

.nav-btn {
    background: #f1f5f9;
    border: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    font-size: 1.2rem;
    color: #64748b;
    transition: all 0.2s;
}

.nav-btn:hover {
    background: #3b82f6;
    color: white;
}

/* Reutilizar estilos de tarjeta anteriores... */
.page-content {
    padding: 2rem;
    max-width: 1000px;
    margin: 0 auto;
}

.header-flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.income-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.5rem;
}

.income-card {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
    border: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    border-top: 4px solid #10b981;
}

.card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid #f1f5f9;
    padding-bottom: 10px;
}

.icon-box {
    width: 35px;
    height: 35px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
}

h3 {
    margin: 0;
    flex: 1;
    font-size: 1.1rem;
    color: #1e293b;
}

.btn-edit-icon {
    background: none;
    border: none;
    cursor: pointer;
    opacity: 0.5;
    transition: opacity 0.2s;
    font-size: 1.1rem;
}

.comparison-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 5px 0;
}

.comp-item {
    display: flex;
    flex-direction: column;
}

.comp-item.right {
    align-items: flex-end;
}

.label {
    font-size: 0.75rem;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
}

.value {
    font-size: 1.2rem;
    font-weight: 700;
    color: #334155;
}

.vs-divider {
    color: #cbd5e1;
    font-style: italic;
    font-size: 0.9rem;
}

.text-success {
    color: #10b981;
    font-weight: 700;
}

.text-pending {
    color: #f59e0b;
}

.progress-container {
    margin-top: 5px;
}

.progress-track {
    height: 8px;
    background: #f1f5f9;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 5px;
}

.progress-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.8s ease;
}

.progress-info {
    font-size: 0.85rem;
    text-align: right;
    color: #64748b;
}

.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 50;
}

.modal {
    background: white;
    padding: 2rem;
    border-radius: 16px;
    width: 90%;
    max-width: 400px;
}

.modal-actions {
    margin-top: 1.5rem;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.input {
    width: 100%;
    padding: 0.5rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 1rem;
}

.mini-input {
    width: 80px;
}

.edit-box {
    display: flex;
    gap: 5px;
}

.btn-save {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 2px 8px;
    border-radius: 4px;
    cursor: pointer;
}
</style>