import { ref } from 'vue';
import api from '../api/axios';

export function useDebts() {
    const debts = ref([]);
    const isLoading = ref(false);

    // 1. Obtener todas las deudas
    const fetchDebts = async () => {
        isLoading.value = true;
        try {
            const response = await api.get('/debts');
            debts.value = response.data;
        } catch (error) {
            console.error('Error cargando deudas:', error);
        } finally {
            isLoading.value = false;
        }
    };

    // 2. Crear nueva deuda
    const createDebt = async (debtData) => {
        try {
            const response = await api.post('/debts', debtData);
            debts.value.push(response.data.data); 
            return { success: true };
        } catch (error) {
            console.error('Error creando deuda:', error);
            return { success: false, error };
        }
    };

    // 3. Eliminar deuda
    const deleteDebt = async (id) => {
        if (!confirm('¿Estás seguro?')) return;
        try {
            await api.delete(`/debts/${id}`);
            debts.value = debts.value.filter(d => d.id !== id);
        } catch (error) {
            console.error('Error eliminando:', error);
        }
    };

    // 4. Agregar Abono (ESTA ES LA QUE FALTABA O ESTABA MAL UBICADA)
    const addPayment = async (debtId, amount, date) => {
        try {
            const response = await api.post(`/debts/${debtId}/payment`, {
                amount: amount,
                date: date
            });
            
            // Actualizamos la deuda localmente para ver el cambio en la barra
            const index = debts.value.findIndex(d => d.id === debtId);
            if (index !== -1) {
                debts.value[index].total_balance = response.data.new_balance;
            }
            
            return { success: true, message: response.data.message };
        } catch (error) {
            console.error('Error pagando:', error);
            const msg = error.response?.data?.message || 'Error al procesar el pago';
            return { success: false, message: msg };
        }
    };

    return {
        debts,
        isLoading,
        fetchDebts,
        createDebt,
        deleteDebt,
        addPayment // Ahora sí funcionará porque está definida arriba
    };
}