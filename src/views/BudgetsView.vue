<script setup>
import { ref, onMounted, computed } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import api from '../api/axios';

const budgets = ref([]);
const isLoading = ref(true);
const editingId = ref(null);
const tempLimit = ref(0);

// --- CONTROL DE FECHA ---
const currentDate = ref(new Date()); // Fecha seleccionada

// Obtener nombre del mes en Español (Ej: "Febrero")
const monthName = computed(() => {
    return new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(currentDate.value);
});

// Cambiar mes (-1 o +1)
const changeMonth = (delta) => {
    const newDate = new Date(currentDate.value);
    newDate.setMonth(newDate.getMonth() + delta);
    currentDate.value = newDate;
    fetchBudgets(); // Recargar datos al cambiar
};
// ------------------------

const showCreateModal = ref(false);
const newCategoryForm = ref({ name: '', color: '#3b82f6', limit: '' });

const fetchBudgets = async () => {
    isLoading.value = true;
    try {
        // ENVIAMOS EL MES Y AÑO SELECCIONADO AL BACKEND
        const month = currentDate.value.getMonth() + 1; // JS cuenta meses desde 0
        const year = currentDate.value.getFullYear();

        const response = await api.get(`/budgets?month=${month}&year=${year}`);
        budgets.value = response.data;
    } catch (error) {
        console.error(error);
    } finally {
        isLoading.value = false;
    }
};

const saveLimit = async (category) => {
    try {
        await api.put(`/budgets/${category.id}`, { limit: tempLimit.value });
        category.limit = tempLimit.value;
        editingId.value = null;
    } catch (error) {
        alert('Error al actualizar');
    }
};

const createCategory = async () => {
    try {
        await api.post('/categories', {
            name: newCategoryForm.value.name,
            color: newCategoryForm.value.color,
            type: 'expense',
            monthly_budget: newCategoryForm.value.limit || 0
        });
        showCreateModal.value = false;
        newCategoryForm.value = { name: '', color: '#3b82f6', limit: '' };
        fetchBudgets();
    } catch (error) {
        alert('Error creando categoría');
    }
};

const startEdit = (category) => {
    editingId.value = category.id;
    tempLimit.value = category.limit;
};

const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

const getProgress = (spent, limit) => {
    if (limit <= 0) return 0;
    return Math.min(100, (spent / limit) * 100);
};

const getBarColor = (spent, limit) => {
    if (limit <= 0) return '#cbd5e1';
    const pct = (spent / limit) * 100;
    if (pct >= 100) return '#ef4444';
    if (pct >= 80) return '#f59e0b';
    return '#10b981';
};

onMounted(() => fetchBudgets());
</script>

<template>
    <AppLayout>
        <div class="page-content">

            <div class="header-flex">
                <div>
                    <h1>Mis Presupuestos</h1>
                    <p class="subtitle">Control mensual de gastos.</p>
                </div>
                <button @click="showCreateModal = true" class="btn btn-primary">+ Nuevo</button>
            </div>

            <div class="month-navigator">
                <button @click="changeMonth(-1)" class="nav-btn">◀</button>
                <span class="current-month">{{ monthName }}</span>
                <button @click="changeMonth(1)" class="nav-btn">▶</button>
            </div>

            <div v-if="isLoading" class="loading">Cargando datos...</div>

            <div v-else class="budget-grid">
                <div v-for="item in budgets" :key="item.id" class="budget-card">

                    <div class="card-header">
                        <div class="icon-box" :style="{ background: item.color + '20', color: item.color }">🏷️</div>
                        <h3>{{ item.name }}</h3>
                        <button v-if="editingId !== item.id" @click="startEdit(item)" class="btn-edit-icon">⚙️</button>
                    </div>

                    <div class="comparison-row">
                        <div class="comp-item">
                            <span class="label">Proyectado</span>
                            <div v-if="editingId === item.id" class="edit-box">
                                <input v-model="tempLimit" type="number" class="mini-input"
                                    @keyup.enter="saveLimit(item)" />
                                <button @click="saveLimit(item)" class="btn-save">OK</button>
                            </div>
                            <div v-else class="value">{{ money(item.limit) }}</div>
                        </div>

                        <div class="vs-divider">vs</div>

                        <div class="comp-item right">
                            <span class="label">Real ({{ monthName.split(' ')[0] }})</span>
                            <div class="value"
                                :class="item.spent > item.limit && item.limit > 0 ? 'text-danger' : 'text-dark'">
                                {{ money(item.spent) }}
                            </div>
                        </div>
                    </div>

                    <div class="progress-container">
                        <div class="progress-track">
                            <div class="progress-fill"
                                :style="{ width: getProgress(item.spent, item.limit) + '%', background: getBarColor(item.spent, item.limit) }">
                            </div>
                        </div>
                        <div class="progress-info">
                            <span v-if="item.limit > 0 && item.spent <= item.limit">
                                Disponibles: <strong>{{ money(item.limit - item.spent) }}</strong>
                            </span>
                            <span v-else-if="item.limit > 0" class="text-danger">
                                Excedido: <strong>{{ money(item.spent - item.limit) }}</strong>
                            </span>
                            <span v-else class="text-muted">Sin límite</span>
                        </div>
                    </div>

                </div>
            </div>

            <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
                <div class="modal">
                    <h2>Nuevo Presupuesto</h2>
                    <form @submit.prevent="createCategory">
                        <label>Nombre</label>
                        <input v-model="newCategoryForm.name" class="input" required placeholder="Nombre..." />
                        <label>Presupuesto Mensual</label>
                        <input v-model="newCategoryForm.limit" type="number" class="input" required placeholder="$0" />
                        <label>Color</label>
                        <div class="color-picker">
                            <div v-for="c in ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#10b981', '#ec4899']"
                                :key="c" @click="newCategoryForm.color = c" class="color-circle"
                                :style="{ background: c, transform: newCategoryForm.color === c ? 'scale(1.2)' : '' }">
                            </div>
                        </div>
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
/* AGREGAR ESTO A TUS ESTILOS EXISTENTES */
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

/* El resto de estilos se mantiene igual al anterior... */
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

.budget-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.5rem;
}

.budget-card {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
    border: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    gap: 1rem;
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

.btn-edit-icon:hover {
    opacity: 1;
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

.text-danger {
    color: #ef4444;
}

.text-dark {
    color: #334155;
}

.text-muted {
    color: #94a3b8;
    font-size: 0.8rem;
}

.edit-box {
    display: flex;
    gap: 5px;
    margin-top: 2px;
}

.mini-input {
    width: 90px;
    padding: 4px;
    border: 1px solid #3b82f6;
    border-radius: 4px;
    font-size: 1rem;
}

.btn-save {
    background: #3b82f6;
    color: white;
    border: none;
    border-radius: 4px;
    padding: 0 8px;
    cursor: pointer;
    font-size: 0.8rem;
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
    transition: width 0.5s ease;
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
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal h2 {
    margin-top: 0;
    color: #1e293b;
}

.modal-actions {
    margin-top: 1.5rem;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.color-picker {
    display: flex;
    gap: 8px;
    margin-top: 5px;
}

.color-circle {
    width: 25px;
    height: 25px;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid #e2e8f0;
}
</style>