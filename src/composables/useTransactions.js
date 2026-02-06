import { ref } from 'vue';
import api from '../api/axios';

export function useTransactions() {
    const transactions = ref([]);
    const isLoading = ref(false);
    const error = ref(null);

    // Obtener movimientos
    const fetchTransactions = async () => {
        isLoading.value = true;
        error.value = null;
        try {
            const response = await api.get('/transactions');
            transactions.value = response.data.data; 
        } catch (err) {
            error.value = 'Error al cargar movimientos';
            console.error(err);
        } finally {
            isLoading.value = false;
        }
    };

    // Crear movimiento
    const createTransaction = async (form) => {
        isLoading.value = true;
        try {
            await api.post('/transactions', form);
            await fetchTransactions(); // Recargar la lista después de crear
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.message || 'Error al guardar';
            return { success: false, error: msg };
        } finally {
            isLoading.value = false;
        }
    };

    // Eliminar movimiento
    const deleteTransaction = async (id) => {
        if (!confirm('¿Estás seguro de borrar este movimiento?')) return;
        
        isLoading.value = true;
        try {
            await api.delete(`/transactions/${id}`);
            await fetchTransactions(); 
        } catch (err) {
            alert('No se pudo eliminar');
        } finally {
            isLoading.value = false;
        }
    };

    return {
        transactions,
        isLoading,
        error,
        fetchTransactions,
        createTransaction,
        deleteTransaction
    };
}