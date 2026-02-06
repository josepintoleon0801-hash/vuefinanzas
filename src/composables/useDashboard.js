import { ref } from 'vue';
import api from '../api/axios';

// <--- OJO AQUÍ: Debe decir "export function", NO "export default"
export function useDashboard() {
    const stats = ref({
        income: 0,
        expense: 0,
        balance: 0,
        month_name: ''
    });
    const isLoading = ref(false);

    const fetchStats = async () => {
        isLoading.value = true;
        try {
            const response = await api.get('/dashboard');
            // Aseguramos que data exista para evitar errores si falla la API
            if (response.data && response.data.data) {
                stats.value = response.data.data;
            }
        } catch (error) {
            console.error('Error cargando dashboard:', error);
        } finally {
            isLoading.value = false;
        }
    };

    return {
        stats,
        isLoading,
        fetchStats
    };
}