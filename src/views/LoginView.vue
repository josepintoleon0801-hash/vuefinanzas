<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/api/axios';

const router = useRouter();
const isLoading = ref(false);
const errorMsg = ref('');
const errors = ref({});

const form = ref({
    email: '',
    password: '',
    device_name: 'web'
});

const handleLogin = async () => {
    isLoading.value = true;
    errorMsg.value = '';
    errors.value = {};

    try {
        const response = await api.post('/login', form.value);

        // 1. GUARDAR TOKEN (Maneja ambos casos por seguridad)
        const token = response.data.token || response.data.access_token;
        localStorage.setItem('token', token);

        // 2. GUARDAR USUARIO
        localStorage.setItem('user', JSON.stringify(response.data.user));

        // 3. VERIFICAR ADMIN
        // Convierte a booleano real por si viene como 1 o true
        const isAdmin = response.data.user.is_admin === true || response.data.user.is_admin === 1;

        // 4. REDIRECCIONAR
        if (isAdmin) {
            router.push('/admin/users');
        } else {
            router.push('/dashboard');
        }

    } catch (error) {
        if (error.response?.data?.errors) {
            errors.value = error.response.data.errors;
        } else {
            errorMsg.value = 'Credenciales incorrectas o error de conexión.';
        }
    } finally {
        isLoading.value = false;
    }
};
</script>

<template>
    <div class="login-wrapper">
        <div class="login-card">
            <div class="brand-side">
                <div class="brand-content">
                    <div class="logo-shape">
                        <div class="inner-shape"></div>
                    </div>
                    <h1>TuFinanza</h1>
                    <p>Ingresa a tu espacio de gestión.</p>
                </div>
            </div>

            <div class="form-side">
                <div class="form-header">
                    <h2>Ingresa a tu cuenta</h2>
                </div>

                <form @submit.prevent="handleLogin">
                    <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

                    <div class="form-group">
                        <label>Correo Electrónico</label>
                        <input v-model="form.email" type="email" class="form-input" placeholder="correo@ejemplo.com"
                            required>
                        <span v-if="errors.email" class="error-text">{{ errors.email[0] }}</span>
                    </div>

                    <div class="form-group">
                        <label>Contraseña</label>
                        <input v-model="form.password" type="password" class="form-input" placeholder="••••••••"
                            required>
                        <span v-if="errors.password" class="error-text">{{ errors.password[0] }}</span>
                    </div>

                    <button type="submit" class="btn-submit" :disabled="isLoading">
                        {{ isLoading ? 'Cargando...' : 'Iniciar Sesión' }}
                    </button>
                </form>

                <p class="register-text">
                    ¿No tienes una cuenta? <router-link to="/register">Crear una cuenta</router-link>
                </p>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Tus estilos (resumidos para ahorrar espacio, son los mismos de antes) */
.login-wrapper {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #212d4e 0%, #1e40af 100%);
    padding: 2rem;
}

.login-card {
    display: flex;
    width: 100%;
    max-width: 900px;
    height: 550px;
    background: white;
    border-radius: 24px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
    overflow: hidden;
}

.brand-side {
    width: 50%;
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3rem;
    position: relative;
}

.brand-content {
    text-align: center;
}

.logo-shape {
    width: 80px;
    height: 80px;
    margin: 0 auto 1.5rem;
    position: relative;
}

.inner-shape {
    width: 100%;
    height: 100%;
    border: 4px solid white;
    border-radius: 12px;
    transform: rotate(45deg);
}

.logo-shape::after {
    content: '';
    position: absolute;
    top: 20%;
    left: 20%;
    width: 60%;
    height: 60%;
    background: rgba(255, 255, 255, 0.2);
    transform: rotate(45deg);
    border-radius: 8px;
}

.brand-side h1 {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
}

.form-side {
    width: 50%;
    padding: 4rem 3rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.form-header {
    text-align: center;
    margin-bottom: 2.5rem;
}

.form-header h2 {
    font-size: 1.8rem;
    color: #1e293b;
}

.form-group {
    margin-bottom: 1.5rem;
}

label {
    font-size: 0.9rem;
    font-weight: 600;
    color: #475569;
}

.form-input {
    width: 100%;
    padding: 0.9rem 1rem;
    background: #f8fafc;
    border: 2px solid transparent;
    border-radius: 12px;
    font-size: 1rem;
    color: #1e293b;
    transition: all 0.2s;
}

.form-input:focus {
    background: white;
    border-color: #3b82f6;
    outline: none;
}

.btn-submit {
    width: 100%;
    padding: 1rem;
    background: #3b82f6;
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 1.1rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;
}

.btn-submit:hover {
    background: #2563eb;
}

.btn-submit:disabled {
    background: #94a3b8;
    cursor: not-allowed;
}

.register-text {
    text-align: center;
    margin-top: 1.5rem;
    font-size: 0.9rem;
    color: #64748b;
}

.register-text a {
    color: #3b82f6;
    font-weight: 600;
    text-decoration: none;
}

.error-text {
    color: #ef4444;
    font-size: 0.85rem;
    margin-top: 0.5rem;
    display: block;
}

.alert-error {
    background: #fee2e2;
    color: #b91c1c;
    padding: 10px;
    border-radius: 8px;
    margin-bottom: 1.5rem;
    font-size: 0.9rem;
    text-align: center;
    border: 1px solid #fca5a5;
}

@media (max-width: 768px) {
    .login-card {
        flex-direction: column;
        height: auto;
    }

    .brand-side,
    .form-side {
        width: 100%;
        padding: 2rem;
    }
}
</style>