<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../api/axios';

const router = useRouter();
const form = ref({ name: '', email: '', password: '', password_confirmation: '' });
const isLoading = ref(false);
const errorMsg = ref('');

const handleRegister = async () => {
    isLoading.value = true;
    errorMsg.value = '';
    
    try {
        const response = await api.post('/register', form.value);
        // Guardar token y redirigir
        localStorage.setItem('token', response.data.access_token);
        router.push('/dashboard');
    } catch (error) {
        if (error.response?.data?.errors) {
            // Mostrar el primer error que venga
            errorMsg.value = Object.values(error.response.data.errors)[0][0];
        } else {
            errorMsg.value = 'Error en el registro.';
        }
    } finally {
        isLoading.value = false;
    }
};
</script>

<template>
    <div class="auth-container">
        <div class="auth-card">
            <h1>Crear Cuenta</h1>
            <p class="subtitle">Únete y toma el control de tus finanzas.</p>

            <form @submit.prevent="handleRegister">
                <div class="form-group">
                    <label>Nombre Completo</label>
                    <input v-model="form.name" type="text" class="input" required placeholder="Tu nombre" />
                </div>

                <div class="form-group">
                    <label>Correo Electrónico</label>
                    <input v-model="form.email" type="email" class="input" required placeholder="ejemplo@correo.com" />
                </div>

                <div class="form-group">
                    <label>Contraseña</label>
                    <input v-model="form.password" type="password" class="input" required placeholder="******" />
                </div>

                <div class="form-group">
                    <label>Confirmar Contraseña</label>
                    <input v-model="form.password_confirmation" type="password" class="input" required placeholder="******" />
                </div>

                <div v-if="errorMsg" class="error-box">{{ errorMsg }}</div>

                <button type="submit" class="btn-submit" :disabled="isLoading">
                    {{ isLoading ? 'Creando cuenta...' : 'Registrarme' }}
                </button>
            </form>

            <div class="footer">
                ¿Ya tienes cuenta? <router-link to="/login">Inicia Sesión</router-link>
            </div>
        </div>
    </div>
</template>

<style scoped>
.auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f1f5f9; padding: 20px; }
.auth-card { background: white; padding: 2.5rem; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); width: 100%; max-width: 400px; text-align: center; }
h1 { margin-bottom: 0.5rem; color: #1e293b; }
.subtitle { color: #64748b; margin-bottom: 2rem; }
.form-group { margin-bottom: 1.2rem; text-align: left; }
label { display: block; font-size: 0.9rem; font-weight: 600; color: #334155; margin-bottom: 5px; }
.input { width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 1rem; transition: border 0.2s; }
.input:focus { border-color: #3b82f6; outline: none; }
.btn-submit { width: 100%; background: #3b82f6; color: white; padding: 12px; border: none; border-radius: 10px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: background 0.2s; }
.btn-submit:hover { background: #2563eb; }
.btn-submit:disabled { background: #94a3b8; cursor: not-allowed; }
.error-box { background: #fee2e2; color: #b91c1c; padding: 10px; border-radius: 8px; margin-bottom: 1rem; font-size: 0.9rem; }
.footer { margin-top: 1.5rem; font-size: 0.9rem; color: #64748b; }
.footer a { color: #3b82f6; text-decoration: none; font-weight: 600; }
</style>