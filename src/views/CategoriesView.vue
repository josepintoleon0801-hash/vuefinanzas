<script setup>
import { ref, onMounted } from 'vue';
import AppLayout from '../layouts/AppLayout.vue';
import { useCategories } from '../composables/useCategories';

const { categories, fetchCategories, createCategory, deleteCategory } = useCategories();
const showModal = ref(false);

const form = ref({
    name: '',
    type: 'expense', // Por defecto Gasto
    color: '#f59e0b'
});

onMounted(() => fetchCategories());

const handleCreate = async () => {
    const res = await createCategory(form.value);
    if (res.success) {
        showModal.value = false;
        form.value.name = ''; // Limpiar
    }
};
</script>

<template>
    <AppLayout>
        <div class="content">
            <div class="header">
                <h1>Categorías</h1>
                <button @click="showModal = true" class="btn-add">+ Nueva</button>
            </div>

            <div class="grid">
                <div v-for="cat in categories" :key="cat.id" class="card"
                    :style="{ borderLeft: `5px solid ${cat.color}` }">
                    <div class="card-info">
                        <h3>{{ cat.name }}</h3>
                        <span class="badge" :class="cat.type">
                            {{ cat.type === 'income' ? 'Ingreso' : 'Gasto' }}
                        </span>
                    </div>
                    <button @click="deleteCategory(cat.id)" class="btn-del">×</button>
                </div>
            </div>

            <div v-if="showModal" class="modal-overlay">
                <div class="modal">
                    <h2>Nueva Categoría</h2>
                    <form @submit.prevent="handleCreate">
                        <input v-model="form.name" placeholder="Nombre (Ej: Comida)" required />

                        <select v-model="form.type">
                            <option value="expense">Gasto 📉</option>
                            <option value="income">Ingreso 📈</option>
                        </select>

                        <div class="colors">
                            <span v-for="c in ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']" :key="c"
                                class="color-dot"
                                :style="{ background: c, transform: form.color === c ? 'scale(1.2)' : '' }"
                                @click="form.color = c">
                            </span>
                        </div>

                        <div class="actions">
                            <button type="button" @click="showModal = false">Cancelar</button>
                            <button type="submit" class="primary">Guardar</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </AppLayout>
</template>

<style scoped>
.content {
    padding: 2rem;
    color: white;
}

.header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2rem;
}

.btn-add {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 8px;
    cursor: pointer;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1rem;
}

.card {
    background: white;
    padding: 1rem;
    border-radius: 8px;
    color: #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card h3 {
    margin: 0;
    font-size: 1rem;
}

.badge {
    font-size: 0.7rem;
    padding: 2px 6px;
    border-radius: 4px;
    text-transform: uppercase;
    font-weight: bold;
}

.badge.income {
    background: #dcfce7;
    color: #166534;
}

.badge.expense {
    background: #fee2e2;
    color: #991b1b;
}

.btn-del {
    border: none;
    background: none;
    color: #94a3b8;
    font-size: 1.5rem;
    cursor: pointer;
}

/* Modal Styles */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
}

.modal {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    width: 300px;
    color: #333;
}

input,
select {
    width: 100%;
    padding: 8px;
    margin-bottom: 1rem;
    border: 1px solid #ddd;
    border-radius: 4px;
}

.colors {
    display: flex;
    gap: 10px;
    margin-bottom: 1rem;
}

.color-dot {
    width: 25px;
    height: 25px;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.actions {
    display: flex;
    justify-content: space-between;
}

button.primary {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 4px;
    cursor: pointer;
}
</style>