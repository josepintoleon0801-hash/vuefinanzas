<script setup>
import { ref, onMounted, computed } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import TransactionForm from '../components/TransactionForm.vue'; // <--- IMPORTANTE
import api from '../api/axios';

const transactions = ref([]);
const isLoading = ref(true);
const searchTerm = ref('');
const showModal = ref(false); // <--- Control del Modal

// --- CONTROL DE TIEMPO ---
const currentDate = ref(new Date());

const monthName = computed(() => {
    return new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(currentDate.value);
});

const changeMonth = (delta) => {
    const newDate = new Date(currentDate.value);
    newDate.setMonth(newDate.getMonth() + delta);
    currentDate.value = newDate;
    fetchTransactions();
};

// --- API ---
const fetchTransactions = async () => {
    isLoading.value = true;
    try {
        const month = currentDate.value.getMonth() + 1;
        const year = currentDate.value.getFullYear();

        // Llamamos al backend con los filtros de tiempo
        const response = await api.get(`/transactions?month=${month}&year=${year}`);
        transactions.value = response.data;
    } catch (error) {
        console.error("Error cargando movimientos", error);
    } finally {
        isLoading.value = false;
    }
};

// Acción al guardar desde el Modal
const handleSave = () => {
    showModal.value = false; // Cerrar modal
    fetchTransactions();     // Recargar la lista para ver el nuevo movimiento
};

const deleteTransaction = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este registro? Esto afectará tus saldos.')) return;
    try {
        await api.delete(`/transactions/${id}`);
        // Eliminamos localmente para que sea instantáneo
        transactions.value = transactions.value.filter(t => t.id !== id);
    } catch (error) {
        alert('Error al eliminar');
    }
};

// --- FILTRO BUSCADOR ---
const filteredTransactions = computed(() => {
    if (!searchTerm.value) return transactions.value;

    const term = searchTerm.value.toLowerCase();
    return transactions.value.filter(t =>
        t.description.toLowerCase().includes(term) ||
        (t.category?.name || '').toLowerCase().includes(term)
    );
});

// Formateadores
const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);
const formatDate = (dateVal) => new Date(dateVal).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

onMounted(() => fetchTransactions());
</script>

<template>
    <AppLayout>
        <div class="page-content">

            <div class="header-flex">
                <div>
                    <h1>Historial de Movimientos</h1>
                    <p class="subtitle">Gestiona tus ingresos y gastos detallados.</p>
                </div>

                <button @click="showModal = true" class="btn btn-primary">
                    <span>+</span> Nuevo Movimiento
                </button>
            </div>

            <div class="controls-bar">
                <div class="month-navigator">
                    <button @click="changeMonth(-1)" class="nav-btn">◀</button>
                    <span class="current-month">{{ monthName }}</span>
                    <button @click="changeMonth(1)" class="nav-btn">▶</button>
                </div>

                <div class="search-box">
                    <span class="search-icon">🔍</span>
                    <input v-model="searchTerm" placeholder="Buscar transacción..." class="search-input" />
                </div>
            </div>

            <div class="content-card">

                <div v-if="isLoading" class="loading-state">
                    <div class="spinner"></div>
                    <p>Cargando historial...</p>
                </div>

                <div v-else-if="filteredTransactions.length > 0">
                    <table class="premium-table hidden-mobile">
                        <thead>
                            <tr>
                                <th width="15%">Día</th>
                                <th width="35%">Descripción</th>
                                <th width="20%">Categoría</th>
                                <th width="20%" class="text-right">Monto</th>
                                <th width="10%" class="text-center"></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="t in filteredTransactions" :key="t.id">
                                <td class="date-cell">{{ formatDate(t.date) }}</td>
                                <td class="desc-cell">
                                    <span class="main-text">{{ t.description }}</span>
                                </td>
                                <td>
                                    <span class="category-badge" :style="{
                                        backgroundColor: (t.category?.color || '#cbd5e1') + '20',
                                        color: t.category?.color || '#64748b',
                                        borderColor: (t.category?.color || '#cbd5e1') + '40'
                                    }">
                                        {{ t.category?.name || 'General' }}
                                    </span>
                                </td>
                                <td class="amount-cell text-right" :class="t.amount < 0 ? 'expense' : 'income'">
                                    {{ t.amount > 0 ? '+' : '' }}{{ money(t.amount) }}
                                </td>
                                <td class="text-center">
                                    <button @click="deleteTransaction(t.id)" class="btn-icon delete"
                                        title="Eliminar">🗑️</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div class="mobile-list hidden-desktop">
                        <div v-for="t in filteredTransactions" :key="'m-' + t.id" class="mobile-card">
                            <div class="mc-top">
                                <div class="mc-date">{{ formatDate(t.date) }}</div>
                                <div class="mc-actions">
                                    <button @click="deleteTransaction(t.id)" class="btn-icon delete">🗑️</button>
                                </div>
                            </div>
                            <div class="mc-body">
                                <div class="mc-desc">{{ t.description }}</div>
                                <div class="mc-cat">
                                    <span class="dot" :style="{ background: t.category?.color }"></span>
                                    {{ t.category?.name }}
                                </div>
                            </div>
                            <div class="mc-amount" :class="t.amount < 0 ? 'expense' : 'income'">
                                {{ money(t.amount) }}
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else class="empty-state">
                    <div class="empty-icon">📂</div>
                    <h3>No hay movimientos</h3>
                    <p v-if="searchTerm">No encontramos nada con "{{ searchTerm }}"</p>
                    <p v-else>Este mes está limpio.</p>
                    <button @click="showModal = true" class="btn btn-secondary mt-4">
                        Crear el primero
                    </button>
                </div>
            </div>

            <TransactionForm v-if="showModal" :isOpen="showModal" @close="showModal = false" @save="handleSave" />
        </div>
    </AppLayout>
</template>

<style scoped>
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

.subtitle {
    color: #64748b;
    font-size: 0.95rem;
}

/* Botones Principales */
.btn-primary {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 12px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: background 0.2s;
}

.btn-primary:hover {
    background: #2563eb;
}

.btn-secondary {
    background: #f1f5f9;
    color: #64748b;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
}

.btn-secondary:hover {
    background: #e2e8f0;
    color: #1e293b;
}

/* BARRA DE CONTROLES */
.controls-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 1.5rem;
    justify-content: space-between;
    align-items: center;
}

.month-navigator {
    display: flex;
    align-items: center;
    gap: 10px;
    background: white;
    padding: 5px 10px;
    border-radius: 50px;
    border: 1px solid #e2e8f0;
}

.current-month {
    font-weight: 700;
    color: #1e293b;
    min-width: 140px;
    text-align: center;
    text-transform: capitalize;
}

.nav-btn {
    background: #f1f5f9;
    border: none;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    color: #64748b;
}

.nav-btn:hover {
    background: #3b82f6;
    color: white;
}

.search-box {
    position: relative;
    flex-grow: 1;
    max-width: 400px;
}

.search-input {
    width: 100%;
    padding: 10px 10px 10px 35px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    font-size: 0.95rem;
}

.search-icon {
    position: absolute;
    left: 10px;
    top: 10px;
    opacity: 0.5;
}

/* TABLA Y TARJETAS */
.content-card {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    padding: 1.5rem;
    min-height: 300px;
}

.premium-table {
    width: 100%;
    border-collapse: collapse;
}

.premium-table th {
    background: #f8fafc;
    padding: 1rem;
    text-align: left;
    font-size: 0.75rem;
    text-transform: uppercase;
    color: #64748b;
    border-bottom: 1px solid #e2e8f0;
}

.premium-table td {
    padding: 1rem;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
}

.premium-table tr:hover td {
    background-color: #f8fafc;
}

.category-badge {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    border: 1px solid;
    display: inline-block;
    white-space: nowrap;
}

.amount-cell {
    font-weight: 600;
    font-family: monospace;
    font-size: 1rem;
}

.income {
    color: #10b981;
}

.expense {
    color: #ef4444;
}

.text-right {
    text-align: right;
}

.text-center {
    text-align: center;
}

.btn-icon {
    background: none;
    border: none;
    cursor: pointer;
    opacity: 0.5;
    font-size: 1.1rem;
    transition: all 0.2s;
}

.btn-icon:hover {
    opacity: 1;
    transform: scale(1.1);
    color: #ef4444;
}

/* MOBILE CARDS */
.mobile-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.mobile-card {
    border: 1px solid #f1f5f9;
    padding: 1rem;
    border-radius: 12px;
}

.mc-top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 5px;
    font-size: 0.8rem;
    color: #94a3b8;
}

.mc-body {
    margin-bottom: 10px;
}

.mc-desc {
    font-weight: 700;
    color: #1e293b;
    font-size: 1rem;
}

.mc-cat {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.85rem;
    color: #64748b;
    margin-top: 2px;
}

.dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.mc-amount {
    font-weight: 700;
    font-size: 1.2rem;
    text-align: right;
}

/* RESPONSIVE */
.hidden-mobile {
    display: table;
}

.hidden-desktop {
    display: none;
}

@media (max-width: 768px) {
    .hidden-mobile {
        display: none;
    }

    .hidden-desktop {
        display: flex;
    }

    .controls-bar {
        flex-direction: column;
        align-items: stretch;
    }

    .search-box {
        max-width: 100%;
    }

    .month-navigator {
        justify-content: space-between;
    }

    .header-flex {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
    }

    .btn-primary {
        width: 100%;
        justify-content: center;
    }
}

/* ESTADOS */
.loading-state {
    text-align: center;
    padding: 3rem;
    color: #94a3b8;
}

.spinner {
    width: 30px;
    height: 30px;
    border: 3px solid #e2e8f0;
    border-top-color: #3b82f6;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 10px;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.empty-state {
    text-align: center;
    padding: 3rem;
    color: #94a3b8;
}

.empty-icon {
    font-size: 3rem;
    opacity: 0.5;
    margin-bottom: 1rem;
}

.mt-4 {
    margin-top: 1rem;
}
</style>