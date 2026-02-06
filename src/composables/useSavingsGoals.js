import { ref } from 'vue';
import api from '../api/axios';

export function useSavingsGoals() {
    const goals = ref([]);
    const isLoading = ref(false);

    // 1. Obtener metas
    const fetchGoals = async () => {
        isLoading.value = true;
        try {
            const response = await api.get('/savings-goals');
            goals.value = response.data;
        } catch (error) {
            console.error('Error cargando metas:', error);
        } finally {
            isLoading.value = false;
        }
    };

    // 2. Crear meta
    const createGoal = async (data) => {
        try {
            const response = await api.post('/savings-goals', data);
            goals.value.push(response.data.data);
            return { success: true };
        } catch (error) {
            console.error(error);
            return { success: false, error };
        }
    };

    // 3. Eliminar meta
    const deleteGoal = async (id) => {
        if (!confirm('¿Estás seguro? Se borrará la meta pero los ahorros ya registrados quedarán como gastos.')) return;
        try {
            await api.delete(`/savings-goals/${id}`);
            goals.value = goals.value.filter(g => g.id !== id);
        } catch (error) {
            console.error(error);
        }
    };

    // 4. Agregar Dinero (Ahorrar)
    const addMoney = async (goalId, amount, date) => {
        try {
            const response = await api.post(`/savings-goals/${goalId}/add`, {
                amount: amount,
                date: date
            });
            
            // Actualizar visualmente
            const index = goals.value.findIndex(g => g.id === goalId);
            if (index !== -1) {
                goals.value[index].current_amount = response.data.new_amount;
            }
            
            return { success: true, message: response.data.message };
        } catch (error) {
            const msg = error.response?.data?.message || 'Error al procesar el ahorro';
            return { success: false, message: msg };
        }
    };

    return {
        goals,
        isLoading,
        fetchGoals,
        createGoal,
        deleteGoal,
        addMoney
    };
}