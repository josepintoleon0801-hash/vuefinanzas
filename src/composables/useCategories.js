import { ref } from 'vue';
import api from '../api/axios';

export function useCategories() {
    const categories = ref([]);
    const isLoading = ref(false);

    const fetchCategories = async () => {
        isLoading.value = true;
        try {
            const response = await api.get('/categories');
            categories.value = response.data;
        } catch (error) {
            console.error('Error:', error);
        } finally {
            isLoading.value = false;
        }
    };

    const createCategory = async (data) => {
        try {
            const response = await api.post('/categories', data);
            categories.value.push(response.data); // Agregamos a la lista visualmente
            return { success: true };
        } catch (error) {
            return { success: false, error };
        }
    };

    const deleteCategory = async (id) => {
        if(!confirm('¿Borrar categoría?')) return;
        try {
            await api.delete(`/categories/${id}`);
            categories.value = categories.value.filter(c => c.id !== id);
        } catch (error) {
            console.error(error);
        }
    };

    return {
        categories,
        isLoading,
        fetchCategories,
        createCategory,
        deleteCategory
    };
}