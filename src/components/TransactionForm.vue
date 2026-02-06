<script setup>
import { ref, onMounted } from 'vue';
import { useCategories } from '../composables/useCategories';

defineProps({ isOpen: Boolean });
const emit = defineEmits(['close', 'save']);

const { categories, fetchCategories } = useCategories();
const form = ref({
    description: '', amount: '', date: new Date().toISOString().substr(0, 10), category_id: ''
});

onMounted(() => fetchCategories());

const handleSubmit = () => {
    if (!form.value.category_id || !form.value.amount) return;
    emit('save', { ...form.value });
    // Resetear formulario
    form.value.description = '';
    form.value.amount = '';
};
</script>

<template>
    <Teleport to="body">
        <div v-if="isOpen" class="modal-backdrop" @click.self="$emit('close')">
            <div class="modal-panel">
                <div class="modal-header">
                    <h3>Nuevo Movimiento</h3>
                    <button @click="$emit('close')" class="close-btn">&times;</button>
                </div>

                <form @submit.prevent="handleSubmit">
                    <div class="modal-body">
                        <div class="form-group">
                            <label>Descripción</label>
                            <input v-model="form.description" type="text" class="form-input"
                                placeholder="Ej: Pago de nómina" required>
                        </div>

                        <div class="row">
                            <div class="form-group half">
                                <label>Monto</label>
                                <input v-model="form.amount" type="number" step="0.01" class="form-input"
                                    placeholder="0.00" required>
                            </div>
                            <div class="form-group half">
                                <label>Fecha</label>
                                <input v-model="form.date" type="date" class="form-input" required>
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Categoría</label>
                            <select v-model="form.category_id" class="form-input" required>
                                <option value="" disabled>Seleccionar...</option>
                                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                                    {{ cat.name }}
                                </option>
                            </select>
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button type="button" @click="$emit('close')" class="btn btn-secondary">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    /* Fondo oscuro más fuerte */
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    /* Z-index altísimo para estar encima de todo */
}

.modal-panel {
    background: white;
    width: 90%;
    max-width: 500px;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    overflow: hidden;
    animation: modalPop 0.3s ease-out;
}

.modal-header {
    padding: 1.25rem;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-header h3 {
    font-size: 1.1rem;
    color: #1e293b;
    font-weight: 600;
    margin: 0;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    color: #64748b;
    cursor: pointer;
}

.modal-body {
    padding: 1.25rem;
}

.form-group {
    margin-bottom: 1rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: #334155;
}

.form-input {
    width: 100%;
    padding: 0.6rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.95rem;
    color: #1e293b;
}

.form-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.row {
    display: flex;
    gap: 1rem;
}

.half {
    flex: 1;
}

.modal-footer {
    padding: 1rem 1.25rem;
    background: #f8fafc;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
}

@keyframes modalPop {
    from {
        opacity: 0;
        transform: scale(0.95);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}
</style>