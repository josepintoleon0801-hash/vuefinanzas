<script setup>
import { ref, onMounted, computed } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import { useDebts } from '../composables/useDebts';

const { debts, isLoading, fetchDebts, createDebt, deleteDebt, addPayment } = useDebts();

const showCreateModal = ref(false);
const showPayModal = ref(false);
const selectedDebt = ref(null);

// Formulario de Creación (Incluye ahora minimum_payment)
const createForm = ref({
    name: '',
    total_amount: '',
    minimum_payment: '', // <--- NUEVO CAMPO
    due_date: '',
    color: '#ef4444'
});

const payForm = ref({ amount: '', date: new Date().toISOString().split('T')[0] });

onMounted(() => fetchDebts());

// Lógica BOLA DE NIEVE ❄️ (Robusta)
const snowballTarget = computed(() => {
    if (!debts.value || debts.value.length === 0) return null;

    // Filtramos solo las que tienen saldo pendiente
    const activeDebts = debts.value.filter(d => parseFloat(d.total_balance) > 0);

    if (activeDebts.length === 0) return null;

    // Ordenamos copia del array de menor a mayor saldo
    const sorted = [...activeDebts].sort((a, b) => {
        return parseFloat(a.total_balance) - parseFloat(b.total_balance);
    });

    return sorted[0]; // La primera es la más pequeña
});

// Acciones
const handleCreate = async () => {
    const res = await createDebt(createForm.value);
    if (res.success) {
        showCreateModal.value = false;
        // Limpiamos el formulario
        createForm.value = { name: '', total_amount: '', minimum_payment: '', due_date: '', color: '#ef4444' };
    }
};

const openPayModal = (debt) => {
    selectedDebt.value = debt;
    payForm.value.amount = '';
    showPayModal.value = true;
};

const handlePayment = async () => {
    if (!selectedDebt.value) return;
    const res = await addPayment(selectedDebt.value.id, payForm.value.amount, payForm.value.date);
    if (res.success) {
        alert('¡Pago exitoso! 🚀');
        showPayModal.value = false;
    } else {
        alert('Error: ' + res.message);
    }
};

// Helpers de formato
const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

const getProgress = (debt) => {
    if (debt.total_amount <= 0) return 0;
    const paid = debt.total_amount - debt.total_balance;
    return Math.min(100, Math.max(0, (paid / debt.total_amount) * 100));
};
</script>

<template>
    <AppLayout>
        <div class="page-content">
            <div class="header-flex">
                <div>
                    <h1>Mis Deudas</h1>
                    <p class="subtitle">Gestiona tus pasivos y aplica el método Bola de Nieve.</p>
                </div>
                <button @click="showCreateModal = true" class="btn btn-primary">+ Nueva Deuda</button>
            </div>

            <div v-if="isLoading" class="loading">Cargando pasivos...</div>

            <div v-else class="debts-grid">
                <div v-for="debt in debts" :key="debt.id" class="debt-card"
                    :class="{ 'snowball-highlight': snowballTarget && snowballTarget.id === debt.id }">

                    <div v-if="snowballTarget && snowballTarget.id === debt.id" class="snowball-badge">
                        ❄️ Objetivo Bola de Nieve
                    </div>

                    <div class="card-top">
                        <div class="icon-circle" :style="{ background: debt.color + '20', color: debt.color }">💳</div>
                        <div class="actions">
                            <button @click="openPayModal(debt)" class="btn-pay" title="Abonar a Capital">💸
                                Abonar</button>
                            <button @click="deleteDebt(debt.id)" class="btn-del">×</button>
                        </div>
                    </div>

                    <h3>{{ debt.name }}</h3>

                    <div class="amounts">
                        <div class="amount-row">
                            <span class="label">Falta pagar:</span>
                            <span class="val balance">{{ money(debt.total_balance) }}</span>
                        </div>

                        <div class="amount-row">
                            <span class="label">Pago Mínimo:</span>
                            <span class="val min-pay">{{ money(debt.minimum_payment) }}</span>
                        </div>

                        <div class="amount-row">
                            <span class="label">Total original:</span>
                            <span class="val">{{ money(debt.total_amount) }}</span>
                        </div>
                    </div>

                    <div class="progress-bg">
                        <div class="progress-fill" :style="{ width: getProgress(debt) + '%', background: debt.color }">
                        </div>
                    </div>
                    <p class="percent">{{ getProgress(debt).toFixed(0) }}% Pagado</p>
                </div>
            </div>

            <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
                <div class="modal">
                    <h2>Nueva Deuda</h2>
                    <form @submit.prevent="handleCreate">
                        <label class="label-input">Nombre de la deuda</label>
                        <input v-model="createForm.name" placeholder="Ej: Tarjeta Visa" class="input" required />

                        <label class="label-input">Monto Total ($)</label>
                        <input v-model="createForm.total_amount" type="number" placeholder="Ej: 5000000" class="input"
                            required />

                        <label class="label-input">Pago Mínimo Mensual ($)</label>
                        <input v-model="createForm.minimum_payment" type="number" placeholder="Lo que exige el banco"
                            class="input" required />

                        <label class="label-input">Color de la tarjeta</label>
                        <div class="color-picker">
                            <div v-for="c in ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#10b981']" :key="c"
                                @click="createForm.color = c" class="color-circle"
                                :style="{ background: c, transform: createForm.color === c ? 'scale(1.2)' : '' }">
                            </div>
                        </div>

                        <div class="modal-actions">
                            <button type="button" @click="showCreateModal = false">Cancelar</button>
                            <button type="submit" class="btn-primary">Guardar</button>
                        </div>
                    </form>
                </div>
            </div>

            <div v-if="showPayModal" class="modal-overlay" @click.self="showPayModal = false">
                <div class="modal">
                    <h2>Abonar a: <span :style="{ color: selectedDebt?.color }">{{ selectedDebt?.name }}</span></h2>
                    <p class="debt-hint">Saldo actual: {{ money(selectedDebt?.total_balance) }}</p>
                    <form @submit.prevent="handlePayment">
                        <label class="label-input">Monto a abonar</label>
                        <input v-model="payForm.amount" type="number" class="input" required
                            :max="selectedDebt?.total_balance" />

                        <label class="label-input">Fecha del pago</label>
                        <input v-model="payForm.date" type="date" class="input" required />

                        <div class="modal-actions">
                            <button type="button" @click="showPayModal = false">Cancelar</button>
                            <button type="submit" class="btn-primary">Confirmar Pago</button>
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
    margin-bottom: 2rem;
    align-items: center;
}

.subtitle {
    color: #cbd5e1;
    font-size: 0.9rem;
}

.btn-primary {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
}

.debts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.5rem;
}

.debt-card {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    color: #1e293b;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    position: relative;
    transition: all 0.3s;
    border: 2px solid transparent;
}

/* BOLA DE NIEVE */
.snowball-highlight {
    border-color: #38bdf8;
    box-shadow: 0 0 15px rgba(56, 189, 248, 0.4);
    transform: scale(1.02);
    z-index: 10;
}

.snowball-badge {
    background: #e0f2fe;
    color: #0284c7;
    font-size: 0.75rem;
    font-weight: 800;
    padding: 4px 12px;
    border-radius: 20px;
    display: inline-block;
    margin-bottom: 10px;
    border: 1px solid #bae6fd;
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0% {
        transform: scale(1);
    }

    50% {
        transform: scale(1.05);
    }

    100% {
        transform: scale(1);
    }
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
    gap: 10px;
}

.btn-pay {
    background: #dcfce7;
    color: #166534;
    border: none;
    padding: 5px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.85rem;
}

.btn-del {
    border: none;
    background: none;
    font-size: 1.5rem;
    color: #94a3b8;
    cursor: pointer;
}

h3 {
    margin: 0 0 1rem 0;
    font-size: 1.2rem;
    font-weight: 700;
}

.amounts {
    font-size: 0.9rem;
    margin-bottom: 1rem;
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.amount-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.label {
    color: #64748b;
}

.val {
    font-weight: 700;
    color: #334155;
}

.val.balance {
    font-size: 1.1rem;
    color: #1e293b;
}

.val.min-pay {
    color: #d97706;
}

/* Color ámbar para el mínimo */

.progress-bg {
    height: 8px;
    background: #f1f5f9;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 5px;
}

.progress-fill {
    height: 100%;
    transition: width 0.5s ease;
}

.percent {
    font-size: 0.8rem;
    color: #64748b;
    text-align: right;
}

/* MODALES */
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

.label-input {
    font-size: 0.85rem;
    color: #64748b;
    margin-bottom: 4px;
    display: block;
    font-weight: 600;
    margin-top: 10px;
}

.input {
    width: 100%;
    padding: 10px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 0.5rem;
    display: block;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 1.5rem;
}

.debt-hint {
    color: #64748b;
    margin-bottom: 1rem;
    font-size: 0.9rem;
}

.color-picker {
    display: flex;
    gap: 0.8rem;
    margin-bottom: 1rem;
    margin-top: 5px;
}

.color-circle {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s;
}
</style>