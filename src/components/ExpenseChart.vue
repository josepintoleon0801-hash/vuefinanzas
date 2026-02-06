<script setup>
import { computed } from 'vue';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'vue-chartjs';

ChartJS.register(ArcElement, Tooltip, Legend);

const props = defineProps(['data']);

const chartData = computed(() => ({
    labels: props.data.map(d => d.name),
    datasets: [{
        backgroundColor: props.data.map(d => d.color),
        data: props.data.map(d => d.total),
        borderWidth: 0
    }]
}));

const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { position: 'bottom' }
    }
};
</script>

<template>
    <div class="chart-wrapper">
        <Doughnut :data="chartData" :options="options" />
    </div>
</template>

<style scoped>
.chart-wrapper { position: relative; height: 250px; width: 100%; }
</style>