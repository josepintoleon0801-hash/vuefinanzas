// src/composables/useAuth.js
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/api/axios'; // Importamos nuestra configuración de axios

export function useAuth() {
    const router = useRouter();
    const errors = ref({});
    const isLoading = ref(false);

    // Lógica de Login
    const login = async (credentials) => {
        isLoading.value = true;
        errors.value = {};

        try {
            // 1. Pedimos el token al Backend
            const response = await api.post('/login', credentials);
            
            // 2. Guardamos el token en el navegador
            localStorage.setItem('auth_token', response.data.token);
            
            // 3. Redirigimos al Dashboard
            router.push({ name: 'dashboard' });
            
        } catch (error) {
            if (error.response && error.response.status === 422) {
                // Errores de validación de Laravel
                errors.value = error.response.data.errors;
            } else {
                errors.value = { general: [error.response?.data?.message || 'Error de conexión'] };
            }
        } finally {
            isLoading.value = false;
        }
    };

    // Lógica de Logout
    const logout = async () => {
        try {
            await api.post('/logout');
        } catch (e) {
            console.error(e);
        } finally {
            localStorage.removeItem('auth_token');
            router.push({ name: 'login' });
        }
    };

    return {
        login,
        logout,
        errors,
        isLoading
    };
}