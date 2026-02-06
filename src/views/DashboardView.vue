<script setup>
import { ref, onMounted, computed } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import ExpenseChart from '../components/ExpenseChart.vue';
import SnowballSimulator from '../components/SnowballSimulator.vue';
import api from '../api/axios';

const stats = ref({
    cash_balance: 0,
    total_savings: 0,
    total_debts: 0,
    net_worth: 0,
    monthly_income: 0,
    monthly_expense: 0,
    categories: [],
    snowball_plan: []
});

const isLoading = ref(true);

// --- CONTROL DE TIEMPO (NUEVO) ---
const currentDate = ref(new Date());
const monthName = computed(() => {
    return new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(currentDate.value);
});

const changeMonth = (delta) => {
    const newDate = new Date(currentDate.value);
    newDate.setMonth(newDate.getMonth() + delta);
    currentDate.value = newDate;
    fetchDashboard(); // Recargar datos al cambiar mes
};
// ---------------------------------

const fetchDashboard = async () => {
    isLoading.value = true;
    try {
        // ENVIAR MES Y AÑO AL BACKEND
        const month = currentDate.value.getMonth() + 1;
        const year = currentDate.value.getFullYear();

        const response = await api.get(`/dashboard-stats?month=${month}&year=${year}`);
        stats.value = response.data;
    } catch (error) {
        console.error('Error cargando dashboard:', error);
    } finally {
        isLoading.value = false;
    }
};

const getBarWidth = (value) => {
    const max = Math.max(stats.value.monthly_income, stats.value.monthly_expense);
    if (max === 0) return 0;
    return (value / max) * 100;
};

const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

onMounted(() => fetchDashboard());
</script>

<template>
    <AppLayout>
        <div class="dashboard-container">
            <div class="header-flex">
                <h1 class="title">Resumen General</h1>

                <div class="month-navigator">
                    <button @click="changeMonth(-1)" class="nav-btn">◀</button>
                    <span class="current-month">{{ monthName }}</span>
                    <button @click="changeMonth(1)" class="nav-btn">▶</button>
                </div>
            </div>

            <div v-if="isLoading" class="loading">Calculando imperio financiero...</div>

            <div v-else>
                <div class="grid-stats">
                    <div class="stat-card main-card" :class="stats.net_worth >= 0 ? 'positive' : 'negative'">
                        <div class="icon">🏛️</div>
                        <div class="info">
                            <h3>Patrimonio Neto</h3>
                            <p class="big-number">{{ money(stats.net_worth) }}</p>
                            <span class="desc">Tu valor financiero real (Global)</span>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="icon">💵</div>
                        <div class="info">
                            <h3>Flujo de Caja</h3>
                            <p class="number text-blue">{{ money(stats.balance) }}</p>
                            <span class="desc">Resultado de {{ monthName.split(' ')[0] }}</span>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="icon">🐷</div>
                        <div class="info">
                            <h3>Ahorro Total</h3>
                            <p class="number text-green">{{ money(stats.total_savings) }}</p>
                            <span class="desc">En tus metas (Acumulado)</span>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="icon">📉</div>
                        <div class="info">
                            <h3>Deuda Pendiente</h3>
                            <p class="number text-red">{{ money(stats.total_debts) }}</p>
                            <span class="desc">Por pagar (Global)</span>
                        </div>
                    </div>
                </div>

                <div class="analysis-grid">
                    <div class="card monthly-card">
                        <h2>📊 Rendimiento de {{ monthName.split(' ')[0] }}</h2>
                        <div class="stat-row">
                            <div class="row-header">
                                <span class="label">Ingresos</span>
                                <span class="value income-text">+ {{ money(stats.income) }}</span>
                            </div>
                            <div class="progress-track">
                                <div class="progress-fill income-bg"
                                    :style="{ width: getBarWidth(stats.income) + '%' }"></div>
                            </div>
                        </div>

                        <div class="stat-row">
                            <div class="row-header">
                                <span class="label">Gastos</span>
                                <span class="value expense-text">- {{ money(stats.expense) }}</span>
                            </div>
                            <div class="progress-track">
                                <div class="progress-fill expense-bg"
                                    :style="{ width: getBarWidth(stats.expense) + '%' }"></div>
                            </div>
                        </div>

                        <hr class="divider">

                        <div class="balance-row">
                            <span>Resultado Neto:</span>
                            <span :class="stats.balance >= 0 ? 'income-text' : 'expense-text'" class="balance-value">
                                {{ money(stats.balance) }}
                            </span>
                        </div>
                    </div>

                    <div class="card chart-card">
                        <h2>🍰 Gastos de {{ monthName.split(' ')[0] }}</h2>
                        <div v-if="stats.expenses_by_category && stats.expenses_by_category.length > 0"
                            class="chart-container">
                            <ExpenseChart :data="stats.expenses_by_category" />
                        </div>
                        <div v-else class="empty-chart">
                            <p>No hay gastos registrados en {{ monthName }}.</p>
                        </div>
                    </div>
                </div>

                <div class="snowball-section-grid">
                    <div class="card snowball-card">
                        <div class="snowball-header">
                            <h2>❄️ Plan de Ataque: Bola de Nieve</h2>
                            <p>Ordenado por saldo menor. ¡Ataca la primera!</p>
                        </div>

                        <div v-if="stats.snowball_plan && stats.snowball_plan.length > 0" class="snowball-list">
                            <div v-for="(debt, index) in stats.snowball_plan" :key="debt.id" class="snowball-item"
                                :class="{ 'priority': index === 0 }">

                                <div class="rank">
                                    <span v-if="index === 0">🔥</span>
                                    <span v-else>#{{ index + 1 }}</span>
                                </div>

                                <div class="debt-info">
                                    <span class="debt-name">{{ debt.name }}</span>
                                    <div class="debt-details">
                                        <span class="debt-balance">{{ money(debt.total_balance) }} restantes</span>
                                        <span class="debt-min" v-if="debt.minimum_payment > 0">
                                            (Mín: {{ money(debt.minimum_payment) }})
                                        </span>
                                    </div>
                                </div>

                                <div class="debt-action">
                                    <span v-if="index === 0" class="badge-target">OBJETIVO</span>
                                    <span v-else class="badge-next">ESPERA</span>
                                </div>
                            </div>
                        </div>

                        <div v-else class="empty-state">
                            <p>🎉 ¡Felicidades! Eres libre de deudas.</p>
                        </div>
                    </div>

                    <div class="simulator-column">
                        <SnowballSimulator :debts="stats.snowball_plan || []" />
                    </div>
                </div>
            </div>
        </div>
    </AppLayout>
</template>

<style scoped>
/* ESTILOS DEL NAVEGADOR DE MESES (NUEVO) */
.header-flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.month-navigator {
    display: flex;
    align-items: center;
    gap: 15px;
    background: rgba(255, 255, 255, 0.1);
    padding: 10px 20px;
    border-radius: 50px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(5px);
}

.current-month {
    font-size: 1.1rem;
    font-weight: 700;
    text-transform: capitalize;
    color: white;
    min-width: 150px;
    text-align: center;
}

.nav-btn {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    cursor: pointer;
    color: white;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.nav-btn:hover {
    background: #3b82f6;
}

/* TUS ESTILOS ORIGINALES (INTACTOS) */
.dashboard-container {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
    color: white;
}

.title {
    margin: 0;
}

/* Ajustado margen */
.grid-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.stat-card {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    color: #1e293b;
    transition: transform 0.2s;
}

.stat-card:hover {
    transform: translateY(-5px);
}

.icon {
    font-size: 2.5rem;
    background: #f1f5f9;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
}

.info h3 {
    margin: 0;
    font-size: 0.8rem;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 1px;
    font-weight: 700;
}

.number {
    font-size: 1.5rem;
    font-weight: 800;
    margin: 5px 0;
}

.desc {
    font-size: 0.8rem;
    color: #94a3b8;
}

.text-blue {
    color: #3b82f6;
}

.text-green {
    color: #10b981;
}

.text-red {
    color: #ef4444;
}

.main-card {
    grid-column: 1 / -1;
    background: linear-gradient(135deg, #1e293b, #0f172a);
    color: white;
}

.main-card .icon {
    background: rgba(255, 255, 255, 0.1);
}

.main-card h3 {
    color: #cbd5e1;
}

.main-card.positive .big-number {
    color: #4ade80;
}

.main-card.negative .big-number {
    color: #f87171;
}

.big-number {
    font-size: 2.5rem;
    font-weight: 900;
    margin: 0.5rem 0;
}

.analysis-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.card {
    background: white;
    padding: 2rem;
    border-radius: 16px;
    color: #1e293b;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card h2 {
    font-size: 1.2rem;
    margin-bottom: 1.5rem;
    color: #334155;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 10px;
}

.stat-row {
    margin-bottom: 1.5rem;
}

.row-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5rem;
    font-weight: 600;
}

.progress-track {
    height: 12px;
    background: #f1f5f9;
    border-radius: 6px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    border-radius: 6px;
    transition: width 1s ease;
}

.income-text {
    color: #10b981;
}

.income-bg {
    background: #10b981;
}

.expense-text {
    color: #ef4444;
}

.expense-bg {
    background: #ef4444;
}

.divider {
    border: none;
    border-top: 1px dashed #cbd5e1;
    margin: 1.5rem 0;
}

.balance-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 1.1rem;
    font-weight: 700;
}

.balance-value {
    font-size: 1.5rem;
}

.empty-chart {
    text-align: center;
    color: #94a3b8;
    padding: 2rem;
}

.snowball-section-grid {
    margin-top: 1rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 1.5rem;
    align-items: start;
}

.snowball-card {
    background: white;
    border-radius: 16px;
    padding: 2rem;
    color: #1e293b;
}

.snowball-header {
    margin-bottom: 1.5rem;
    border-bottom: 1px solid #f1f5f9;
    padding-bottom: 1rem;
}

.snowball-header h2 {
    color: #0369a1;
    font-size: 1.3rem;
    margin-bottom: 0.2rem;
}

.snowball-header p {
    color: #64748b;
    font-size: 0.9rem;
}

.snowball-list {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
}

.snowball-item {
    display: flex;
    align-items: center;
    padding: 1rem;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    transition: all 0.3s ease;
}

.snowball-item.priority {
    background: #f0f9ff;
    border-color: #7dd3fc;
    transform: scale(1.01);
    box-shadow: 0 4px 12px rgba(0, 123, 255, 0.05);
}

.rank {
    width: 40px;
    font-weight: 800;
    font-size: 1.1rem;
    color: #94a3b8;
}

.priority .rank {
    color: #0284c7;
}

.debt-info {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
}

.debt-name {
    font-weight: 700;
    font-size: 1rem;
    color: #334155;
}

.debt-details {
    display: flex;
    gap: 8px;
    font-size: 0.85rem;
    flex-wrap: wrap;
}

.debt-balance {
    color: #64748b;
}

.debt-min {
    color: #d97706;
    font-weight: 600;
}

.badge-target {
    background: #0284c7;
    color: white;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.5px;
}

.badge-next {
    background: #e2e8f0;
    color: #64748b;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 0.7rem;
    font-weight: 600;
}
</style>