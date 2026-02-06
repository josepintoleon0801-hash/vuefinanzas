<script setup>
import { ref, onMounted } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import { useSavingsGoals } from '../composables/useSavingsGoals';

const { goals, isLoading, fetchGoals, createGoal, deleteGoal, addMoney } = useSavingsGoals();

// Estado de Modales
const showCreateModal = ref(false);
const showDepositModal = ref(false);
const selectedGoal = ref(null);

// Formularios
const createForm = ref({ name: '', target_amount: '', deadline: '', color: '#10b981' });
const depositForm = ref({ amount: '', date: new Date().toISOString().split('T')[0] });

onMounted(() => fetchGoals());

// Helpers
const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

const getProgress = (goal) => {
    if (goal.target_amount <= 0) return 0;
    const p = (goal.current_amount / goal.target_amount) * 100;
    return Math.min(100, p);
};

// Acciones
const handleCreate = async () => {
    const res = await createGoal(createForm.value);
    if (res.success) {
        showCreateModal.value = false;
        createForm.value = { name: '', target_amount: '', deadline: '', color: '#10b981' };
    }
};

const openDepositModal = (goal) => {
    selectedGoal.value = goal;
    depositForm.value.amount = '';
    showDepositModal.value = true;
};

const handleDeposit = async () => {
    if (!selectedGoal.value) return;
    const res = await addMoney(selectedGoal.value.id, depositForm.value.amount, depositForm.value.date);

    if (res.success) {
        alert('¡Ahorro guardado! 🐷💰');
        showDepositModal.value = false;
    } else {
        alert('Error: ' + res.message);
    }
};
</script>

<template>
    <AppLayout>
        <div class="page-content">
            <div class="header-flex">
                <div>
                    <h1>Mis Metas</h1>
                    <p class="subtitle">Visualiza tus sueños y alcánzalos.</p>
                </div>
                <button @click="showCreateModal = true" class="btn btn-primary">+ Nueva Meta</button>
            </div>

            <div v-if="isLoading" class="loading">Cargando sueños...</div>

            <div v-else class="goals-grid">
                <div v-for="goal in goals" :key="goal.id" class="goal-card">
                    <div class="card-top">
                        <div class="icon-circle" :style="{ background: goal.color + '20', color: goal.color }">🎯</div>
                        <div class="actions">
                            <button @click="openDepositModal(goal)" class="btn-deposit" title="Agregar dinero">
                                🐷 Ahorrar
                            </button>
                            <button @click="deleteGoal(goal.id)" class="btn-del">×</button>
                        </div>
                    </div>

                    <h3>{{ goal.name }}</h3>

                    <div class="progress-info">
                        <span class="current">{{ money(goal.current_amount) }}</span>
                        <span class="target">de {{ money(goal.target_amount) }}</span>
                    </div>

                    <div class="progress-bg">
                        <div class="progress-fill" :style="{ width: getProgress(goal) + '%', background: goal.color }">
                        </div>
                    </div>

                    <div class="footer-info">
                        <span>{{ getProgress(goal).toFixed(0) }}% Completado</span>
                        <span v-if="goal.deadline" class="date">📅 {{ goal.deadline }}</span>
                    </div>
                </div>
            </div>

            <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
                <div class="modal">
                    <h2>Nueva Meta de Ahorro</h2>
                    <form @submit.prevent="handleCreate">
                        <input v-model="createForm.name" placeholder="Nombre (Ej: Moto, Viaje)" class="input"
                            required />
                        <input v-model="createForm.target_amount" type="number" placeholder="Monto Objetivo"
                            class="input" required />
                        <input v-model="createForm.deadline" type="date" class="input" />

                        <label>Color</label>
                        <div class="color-picker">
                            <div v-for="c in ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899']" :key="c"
                                @click="createForm.color = c" class="color-dot"
                                :class="{ selected: createForm.color === c }" :style="{ background: c }"></div>
                        </div>

                        <div class="modal-actions">
                            <button type="button" @click="showCreateModal = false">Cancelar</button>
                            <button type="submit" class="btn-primary">Crear Meta</button>
                        </div>
                    </form>
                </div>
            </div>

            <div v-if="showDepositModal" class="modal-overlay" @click.self="showDepositModal = false">
                <div class="modal">
                    <h2>Ahorrar para: <span :style="{ color: selectedGoal?.color }">{{ selectedGoal?.name }}</span></h2>
                    <form @submit.prevent="handleDeposit">
                        <label>Monto a ahorrar</label>
                        <input v-model="depositForm.amount" type="number" class="input" required />

                        <label>Fecha</label>
                        <input v-model="depositForm.date" type="date" class="input" required />

                        <div class="modal-actions">
                            <button type="button" @click="showDepositModal = false">Cancelar</button>
                            <button type="submit" class="btn-primary">Guardar Ahorro</button>
                        </div>
                    </form>
                </div>
            </div>

        </div>
    </AppLayout>
</template>

<style scoped>
.page-content {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
    color: white;
}

.header-flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.subtitle {
    color: #94a3b8;
    font-size: 0.9rem;
}

.btn-primary {
    background: #10b981;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
    transition: opacity 0.2s;
}

.btn-primary:hover {
    opacity: 0.9;
}

/* GRID */
.goals-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
}

.goal-card {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    color: #1e293b;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    position: relative;
    overflow: hidden;
}

.card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
}

.icon-circle {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
}

.actions {
    display: flex;
    gap: 8px;
}

.btn-deposit {
    background: #dbeafe;
    color: #1e40af;
    border: none;
    padding: 5px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.85rem;
}

.btn-del {
    background: none;
    border: none;
    font-size: 1.5rem;
    color: #cbd5e1;
    cursor: pointer;
}

.btn-del:hover {
    color: #ef4444;
}

h3 {
    margin: 0 0 1rem 0;
    font-size: 1.2rem;
}

.progress-info {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 0.5rem;
}

.current {
    font-size: 1.5rem;
    font-weight: 800;
    color: #1e293b;
}

.target {
    font-size: 0.9rem;
    color: #64748b;
}

.progress-bg {
    height: 10px;
    background: #f1f5f9;
    border-radius: 5px;
    overflow: hidden;
    margin-bottom: 0.8rem;
}

.progress-fill {
    height: 100%;
    transition: width 0.6s ease;
    border-radius: 5px;
}

.footer-info {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    color: #64748b;
    font-weight: 500;
}

.date {
    background: #f8fafc;
    padding: 2px 6px;
    border-radius: 4px;
}

/* MODAL */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(2px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal {
    background: white;
    padding: 2rem;
    border-radius: 16px;
    width: 90%;
    max-width: 400px;
    color: #1e293b;
}

.input {
    width: 100%;
    padding: 10px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 1rem;
    display: block;
    margin-top: 5px;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 1rem;
}

/* Color Picker */
.color-picker {
    display: flex;
    gap: 10px;
    margin-bottom: 1rem;
}

.color-dot {
    width: 25px;
    height: 25px;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid transparent;
}

.color-dot.selected {
    border-color: #333;
    transform: scale(1.1);
}
</style>