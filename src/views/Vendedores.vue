<script setup>
import { onMounted, reactive, ref } from 'vue';
import { vendedoresApi } from '../api';

const items = ref([]);
const error = ref('');
const vacio = () => ({ id: null, nombre: '', email: '', activo: true });
const form = reactive(vacio());

async function cargar() {
  try { items.value = await vendedoresApi.list(); } catch (e) { error.value = e.message; }
}
function editar(v) { Object.assign(form, v); }
function limpiar() { Object.assign(form, vacio()); }

async function guardar() {
  error.value = '';
  const body = { nombre: form.nombre, email: form.email, activo: form.activo };
  try {
    form.id ? await vendedoresApi.update(form.id, body) : await vendedoresApi.create(body);
    limpiar();
    await cargar();
  } catch (e) { error.value = e.message; }
}
async function eliminar(v) {
  if (!confirm(`¿Eliminar a ${v.nombre}?`)) return;
  error.value = '';
  try { await vendedoresApi.remove(v.id); await cargar(); } catch (e) { error.value = e.message; }
}
onMounted(cargar);
</script>

<template>
  <section class="card">
    <h2>{{ form.id ? 'Editar vendedor' : 'Nuevo vendedor' }}</h2>
    <form class="row" @submit.prevent="guardar">
      <label>Nombre <input v-model="form.nombre" required minlength="2" /></label>
      <label>Email <input v-model="form.email" type="email" required /></label>
      <label>Activo <input v-model="form.activo" type="checkbox" /></label>
      <button>{{ form.id ? 'Actualizar' : 'Crear' }}</button>
      <button v-if="form.id" type="button" class="ghost" @click="limpiar">Cancelar</button>
    </form>
  </section>
  <p v-if="error" class="err">{{ error }}</p>
  <section class="card">
    <p v-if="!items.length" class="empty">Sin vendedores.</p>
    <table v-else>
      <thead><tr><th>Nombre</th><th>Email</th><th>Activo</th><th></th></tr></thead>
      <tbody>
        <tr v-for="v in items" :key="v.id">
          <td>{{ v.nombre }}</td><td>{{ v.email }}</td><td>{{ v.activo ? 'Sí' : 'No' }}</td>
          <td class="num"><button class="ghost" @click="editar(v)">Editar</button><button class="danger" @click="eliminar(v)">Eliminar</button></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
