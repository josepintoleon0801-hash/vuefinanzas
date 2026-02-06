<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
    debts: { type: Array, required: true }
});

const extraAmount = ref(0);

// LÓGICA DEL MOTOR DE SIMULACIÓN (CORREGIDA V2) 🧠
const simulation = computed(() => {
    if (!props.debts || !props.debts.length) return null;

    // 1. Copia profunda y ordenamiento
    let currentDebts = JSON.parse(JSON.stringify(props.debts))
        .filter(d => parseFloat(d.total_balance) > 0)
        .sort((a, b) => parseFloat(a.total_balance) - parseFloat(b.total_balance));

    // Si no hay deudas activas, no calculamos
    if (currentDebts.length === 0) return null;

    let months = 0;

    // Mientras siga habiendo deuda...
    while (currentDebts.some(d => d.total_balance > 0)) {
        months++;

        // Dinero disponible para "Ataque" este mes (Empieza con lo que pone el usuario)
        let attackMoney = parseFloat(extraAmount.value || 0);

        // PASO A: Todo el mundo paga su mínimo primero
        currentDebts.forEach(debt => {
            if (debt.total_balance > 0) {
                let minPay = parseFloat(debt.minimum_payment || 0);
                // Si el saldo es menor al mínimo, pagamos lo que queda
                let payment = Math.min(debt.total_balance, minPay);
                debt.total_balance -= payment;

                // Si pagamos el mínimo y sobró dinero del mínimo (porque la deuda era pequeña),
                // ese remanente técnicamente debería sumarse al ataque, pero para simplificar,
                // asumiremos que el pago mínimo se cumple y ya.
            }
        });

        // PASO B: Calcular el "Rollover" (Bola de Nieve)
        // Sumamos los mínimos de las deudas que YA ESTÁN EN CERO en esta simulación
        const freedUpMoney = props.debts.reduce((sum, d) => {
            // Buscamos cómo está esta deuda en la simulación actual
            const simDebt = currentDebts.find(cd => cd.id === d.id);
            // Si en la simulación ya se murió (saldo <= 0), su mínimo se libera para atacar
            if (simDebt && simDebt.total_balance <= 0) {
                return sum + parseFloat(d.minimum_payment || 0);
            }
            return sum;
        }, 0);

        // Sumamos el dinero liberado al ataque
        attackMoney += freedUpMoney;

        // PASO C: ATAQUE AGRESIVO (BUCLE INTERNO) 🔥
        // Mientras tenga dinero Y queden deudas, sigo pagando en el mismo mes
        while (attackMoney > 0 && currentDebts.some(d => d.total_balance > 0)) {
            // Buscar la primera deuda viva (la más pequeña)
            let targetDebt = currentDebts.find(d => d.total_balance > 0);

            if (targetDebt) {
                // Pago lo máximo posible: o liquido la deuda o se me acaba el dinero
                let payment = Math.min(targetDebt.total_balance, attackMoney);

                targetDebt.total_balance -= payment;
                attackMoney -= payment; // Resto dinero de mi mano
            } else {
                break; // No hay a quien pagarle
            }
        }

        // Freno de mano (por si acaso)
        if (months > 600) break;
    }

    // Calcular fecha
    const today = new Date();
    today.setMonth(today.getMonth() + months);

    // Formato bonito de fecha (Ej: Octubre 2026)
    const options = { month: 'long', year: 'numeric' };
    const dateStr = today.toLocaleDateString('es-CO', options);
    const freedomDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

    return { months, freedomDate };
});

const money = (val) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);
</script>

<template>
    <div class="simulator-card">
        <div class="header">
            <h2>🔮 Simulador de Libertad</h2>
            <span class="badge">BETA</span>
        </div>

        <p class="desc">¿Qué pasa si abonas un dinero extra mensual?</p>

        <div class="controls">
            <label>Acelerador Mensual (Dinero Extra)</label>
            <input v-model="extraAmount" type="number" placeholder="Ej: 100000" class="input-extra" min="0" />
        </div>

        <div v-if="extraAmount >= 0 && simulation" class="result-box">
            <div class="result-row">
                <span>Serás libre en:</span>
                <strong class="highlight" :class="{ 'fast': simulation.months < 12 }">{{ simulation.months }}
                    Meses</strong>
            </div>
            <div class="result-row">
                <span>Fecha estimada:</span>
                <strong class="date-highlight">🎉 {{ simulation.freedomDate }}</strong>
            </div>
            <p class="note">
                Este cálculo asume que pagas tus mínimos a tiempo y reinviertes el dinero liberado (Bola de Nieve ❄️).
            </p>
        </div>

        <div v-else class="placeholder">
            <p>Cargando datos...</p>
        </div>
    </div>
</template>

<style scoped>
.simulator-card {
    background: linear-gradient(145deg, #ffffff, #f8fafc);
    padding: 1.5rem;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    border: 1px solid #e2e8f0;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
}

.header h2 {
    font-size: 1.1rem;
    color: #475569;
    margin: 0;
    font-weight: 700;
}

.badge {
    background: #e0f2fe;
    color: #0284c7;
    font-size: 0.65rem;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: bold;
}

.desc {
    font-size: 0.85rem;
    color: #94a3b8;
    margin-bottom: 1.5rem;
}

.controls label {
    display: block;
    font-weight: 600;
    font-size: 0.85rem;
    color: #334155;
    margin-bottom: 5px;
}

.input-extra {
    width: 100%;
    padding: 10px;
    border: 2px solid #cbd5e1;
    border-radius: 8px;
    font-size: 1.1rem;
    outline: none;
    transition: border 0.3s;
    color: #1e293b;
}

.input-extra:focus {
    border-color: #3b82f6;
}

.result-box {
    margin-top: 1.5rem;
    background: #f0fdf4;
    padding: 1rem;
    border-radius: 12px;
    border: 1px solid #bbf7d0;
    animation: fadeIn 0.3s ease;
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.result-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.8rem;
    font-size: 1rem;
    border-bottom: 1px dashed #bbf7d0;
    padding-bottom: 5px;
}

.result-row:last-of-type {
    border-bottom: none;
}

.highlight {
    color: #15803d;
    font-weight: 800;
    font-size: 1.2rem;
}

.highlight.fast {
    color: #16a34a;
}

/* Más verde si es rápido */
.date-highlight {
    color: #166534;
    font-size: 1.1rem;
    text-align: right;
}

.note {
    font-size: 0.75rem;
    color: #166534;
    margin-top: 10px;
    text-align: center;
    line-height: 1.4;
    opacity: 0.8;
}

.placeholder {
    margin-top: 2rem;
    text-align: center;
    color: #cbd5e1;
    font-style: italic;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(5px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>