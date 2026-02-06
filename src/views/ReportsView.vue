<script setup>
import { ref, onMounted } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import api from '../api/axios';

const stats = ref(null);
const isLoading = ref(true);
const currentYear = ref(new Date().getFullYear());

const changeYear = (delta) => {
    currentYear.value += delta;
    fetchReport();
};

const fetchReport = async () => {
    isLoading.value = true;
    try {
        const response = await api.get(`/reports/annual?year=${currentYear.value}`);
        stats.value = response.data;
    } catch (error) {
        console.error(error);
    } finally {
        isLoading.value = false;
    }
};

// Cálculo visual para la altura de las barras del gráfico
const getMaxVal = () => {
    if (!stats.value) return 1;
    const maxInc = Math.max(...stats.value.chart_data.incomes);
    const maxExp = Math.max(...stats.value.chart_data.expenses);
    return Math.max(maxInc, maxExp) || 1; // Evitar división por cero
};

const getHeight = (val) => {
    const max = getMaxVal();
    return (val / max) * 100;
};

const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

onMounted(() => fetchReport());
</script>

<template>
    <AppLayout>
        <div class="page-content">

            <div class="header-flex">
                <div>
                    <h1>Reporte Anual</h1>
                    <p class="subtitle">Análisis de rendimiento financiero.</p>
                </div>

                <div class="year-selector">
                    <button @click="changeYear(-1)" class="nav-btn">◀</button>
                    <span class="year-display">{{ currentYear }}</span>
                    <button @click="changeYear(1)" class="nav-btn">▶</button>
                </div>
            </div>

            <div v-if="isLoading" class="loading-state">
                <div class="spinner"></div>
                <p>Generando reporte {{ currentYear }}...</p>
            </div>

            <div v-else-if="stats" class="report-container">

                <div class="summary-grid">
                    <div class="card income-card">
                        <span class="label">Ingreso Total</span>
                        <div class="amount income-text">{{ money(stats.summary.total_income) }}</div>
                    </div>
                    <div class="card expense-card">
                        <span class="label">Gasto Total</span>
                        <div class="amount expense-text">{{ money(stats.summary.total_expense) }}</div>
                    </div>
                    <div class="card balance-card">
                        <span class="label">Ahorro Neto</span>
                        <div class="amount" :class="stats.summary.balance >= 0 ? 'income-text' : 'expense-text'">
                            {{ money(stats.summary.balance) }}
                        </div>
                        <div class="mini-tag">
                            Tasa de Ahorro: <strong>{{ stats.summary.savings_rate }}%</strong>
                        </div>
                    </div>
                </div>

                <div class="card chart-section">
                    <h2>📊 Comportamiento Mensual</h2>

                    <div class="chart-container">
                        <div v-for="(month, index) in stats.chart_data.months" :key="index" class="month-col">

                            <div class="bars-wrapper">
                                <div class="bar income-bar"
                                    :style="{ height: getHeight(stats.chart_data.incomes[index]) + '%' }"
                                    :title="'Ingreso: ' + money(stats.chart_data.incomes[index])">
                                </div>
                                <div class="bar expense-bar"
                                    :style="{ height: getHeight(stats.chart_data.expenses[index]) + '%' }"
                                    :title="'Gasto: ' + money(stats.chart_data.expenses[index])">
                                </div>
                            </div>

                            <span class="month-label">{{ month }}</span>
                        </div>
                    </div>
                </div>

                <div class="bottom-grid">
                    <div v-if="stats.top_category" class="card highlight-card">
                        <div class="highlight-icon">🏆</div>
                        <div class="highlight-info">
                            <h3>Mayor Gasto del Año</h3>
                            <p class="cat-name" :style="{ color: stats.top_category.color }">
                                {{ stats.top_category.name }}
                            </p>
                            <p class="cat-amount">{{ money(stats.top_category.amount) }}</p>
                        </div>
                    </div>

                    <div class="card advice-card">
                        <h3>💡 Análisis Rápido</h3>
                        <p v-if="stats.summary.balance > 0">
                            ¡Buen trabajo! Has logrado retener un <strong>{{ stats.summary.savings_rate }}%</strong> de
                            tus ingresos este año.
                        </p>
                        <p v-else>
                            Cuidado: Tus gastos han superado a tus ingresos este año. Revisa tus categorías más altas.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    </AppLayout>
</template>

<style scoped>
.page-content {
    padding: 2rem;
    max-width: 1100px;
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
    font-size: 0.9rem;
}

/* Selector de Año */
.year-selector {
    display: flex;
    align-items: center;
    gap: 15px;
    background: white;
    padding: 8px 15px;
    border-radius: 50px;
    border: 1px solid #e2e8f0;
}

.year-display {
    font-size: 1.2rem;
    font-weight: 800;
    color: #1e293b;
    min-width: 60px;
    text-align: center;
}

.nav-btn {
    background: #f1f5f9;
    border: none;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    color: #64748b;
    font-size: 1rem;
}

.nav-btn:hover {
    background: #3b82f6;
    color: white;
}

/* Resumen Cards */
.summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.card {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    border: 1px solid #e2e8f0;
}

.label {
    font-size: 0.85rem;
    color: #64748b;
    text-transform: uppercase;
    font-weight: 600;
}

.amount {
    font-size: 1.6rem;
    font-weight: 800;
    margin-top: 5px;
}

.income-text {
    color: #10b981;
}

.expense-text {
    color: #ef4444;
}

.mini-tag {
    font-size: 0.8rem;
    color: #64748b;
    margin-top: 5px;
    background: #f8fafc;
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
}

/* GRÁFICO CSS */
.chart-section {
    height: 400px;
    display: flex;
    flex-direction: column;
}

.chart-section h2 {
    font-size: 1.1rem;
    color: #334155;
    margin-bottom: 1.5rem;
}

.chart-container {
    flex: 1;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 10px;
}

.month-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    flex: 1;
}

.bars-wrapper {
    flex: 1;
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 4px;
    position: relative;
}

.bar {
    width: 40%;
    border-radius: 4px 4px 0 0;
    transition: height 1s ease;
    min-height: 2px;
}

.income-bar {
    background: #10b981;
    opacity: 0.8;
}

.expense-bar {
    background: #ef4444;
    opacity: 0.8;
}

.month-label {
    margin-top: 10px;
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 600;
    text-transform: uppercase;
}

/* Grid Inferior */
.bottom-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
}

.highlight-card {
    display: flex;
    align-items: center;
    gap: 15px;
}

.highlight-icon {
    font-size: 2.5rem;
    background: #fff7ed;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
}

.highlight-info h3 {
    margin: 0;
    font-size: 0.9rem;
    color: #64748b;
    text-transform: uppercase;
}

.cat-name {
    font-size: 1.2rem;
    font-weight: 800;
    margin: 2px 0;
}

.cat-amount {
    font-size: 1rem;
    color: #ef4444;
    font-weight: 600;
}

.advice-card p {
    color: #475569;
    line-height: 1.5;
    margin-top: 10px;
}

/* Loading */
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
</style>