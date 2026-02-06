<script setup>
import { ref, onMounted } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import api from '../api/axios';

const bills = ref([]);
const categories = ref([]);
const showModal = ref(false);
const form = ref({ name: '', amount: '', day_of_month: '', category_id: '' });

// Cargar Facturas y Categorías
const fetchData = async () => {
    const [billsRes, catsRes] = await Promise.all([
        api.get('/bills'),
        api.get('/categories')
    ]);
    bills.value = billsRes.data;
    categories.value = catsRes.data.filter(c => c.type === 'expense'); // Solo categorías de gasto
};

// Crear Factura Fija
const saveBill = async () => {
    await api.post('/bills', form.value);
    showModal.value = false;
    form.value = { name: '', amount: '', day_of_month: '', category_id: '' };
    fetchData(); // Recargar lista
};

// PAGAR FACTURA (Magic Button)
const payBill = async (bill) => {
    if (!confirm(`¿Registrar pago de ${bill.name} por ${money(bill.amount)}?`)) return;

    try {
        await api.post(`/bills/${bill.id}/pay`);
        alert('¡Pago registrado con éxito! 💸');
        fetchData(); // Actualizar para ver el check verde
    } catch (error) {
        alert(error.response.data.message || 'Error al pagar');
    }
};

const deleteBill = async (id) => {
    if (confirm('¿Eliminar esta suscripción?')) {
        await api.delete(`/bills/${id}`);
        fetchData();
    }
};

const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

onMounted(() => fetchData());
</script>

<template>
    <AppLayout>
        <div class="page-content">
            <div class="header-flex">
                <div>
                    <h1>Facturas y Suscripciones</h1>
                    <p class="subtitle">Tus gastos fijos mensuales (Luz, Agua, Netflix...)</p>
                </div>
                <button @click="showModal = true" class="btn btn-primary">+ Nueva Factura</button>
            </div>

            <div class="bills-grid">
                <div v-for="bill in bills" :key="bill.id" class="bill-card" :class="{ 'is-paid': bill.is_paid }">
                    <div class="date-badge">
                        <span class="day">{{ bill.day }}</span>
                        <span class="month">Día</span>
                    </div>

                    <div class="info">
                        <h3>{{ bill.name }}</h3>
                        <div class="meta">
                            <span class="cat-tag" :style="{ color: bill.category?.color }">● {{ bill.category?.name
                                }}</span>
                        </div>
                    </div>

                    <div class="amount">
                        {{ money(bill.amount) }}
                    </div>

                    <div class="actions">
                        <div v-if="bill.is_paid" class="status-paid">
                            ✅ Pagado
                        </div>
                        <button v-else @click="payBill(bill)" class="btn-pay-now">
                            Pagar
                        </button>

                        <button @click="deleteBill(bill.id)" class="btn-del">×</button>
                    </div>
                </div>
            </div>

            <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
                <div class="modal">
                    <h2>Nueva Obligación Mensual</h2>
                    <form @submit.prevent="saveBill">
                        <label>Nombre (Ej: Netflix)</label>
                        <input v-model="form.name" class="input" required />

                        <label>Monto Mensual</label>
                        <input v-model="form.amount" type="number" class="input" required />

                        <label>Día de pago (1-31)</label>
                        <input v-model="form.day_of_month" type="number" min="1" max="31" class="input" required />

                        <label>Categoría</label>
                        <select v-model="form.category_id" class="input" required>
                            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                        </select>

                        <div class="modal-actions">
                            <button type="button" @click="showModal = false" class="btn btn-secondary">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Guardar</button>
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
    max-width: 900px;
    margin: 0 auto;
}

.header-flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.bills-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.bill-card {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    background: white;
    padding: 1rem 1.5rem;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    transition: all 0.3s;
    border-left: 5px solid #cbd5e1;
    /* Borde gris por defecto */
}

/* ESTADO PAGADO */
.bill-card.is-paid {
    border-left-color: #10b981;
    /* Verde si pagado */
    opacity: 0.7;
    /* Un poco más apagado para dar foco a lo pendiente */
    background: #f0fdf4;
}

.date-badge {
    text-align: center;
    background: #f1f5f9;
    padding: 8px 12px;
    border-radius: 10px;
    min-width: 60px;
}

.date-badge .day {
    display: block;
    font-size: 1.5rem;
    font-weight: 800;
    color: #1e293b;
    line-height: 1;
}

.date-badge .month {
    font-size: 0.7rem;
    text-transform: uppercase;
    color: #64748b;
    font-weight: 600;
}

.info {
    flex: 1;
}

.info h3 {
    margin: 0;
    font-size: 1.1rem;
    color: #1e293b;
}

.cat-tag {
    font-size: 0.85rem;
    font-weight: 500;
}

.amount {
    font-size: 1.2rem;
    font-weight: 700;
    color: #1e293b;
    margin-right: 1rem;
}

.actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.btn-pay-now {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s;
}

.btn-pay-now:hover {
    transform: scale(1.05);
    background: #2563eb;
}

.status-paid {
    color: #15803d;
    font-weight: 700;
    background: #dcfce7;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 0.9rem;
}

.btn-del {
    border: none;
    background: none;
    color: #94a3b8;
    font-size: 1.5rem;
    cursor: pointer;
}

.btn-del:hover {
    color: #ef4444;
}

/* MODAL */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 500;
}

.modal {
    background: white;
    padding: 2rem;
    border-radius: 16px;
    width: 90%;
    max-width: 400px;
}

.modal h2 {
    color: #1e293b;
    margin-bottom: 1.5rem;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 1.5rem;
}
</style>