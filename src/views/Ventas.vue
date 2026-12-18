<script setup>
import { onMounted, reactive, ref } from 'vue';
import { money, vendedoresApi, ventasApi } from '../api';

const items = ref([]);
const vendedores = ref([]);
const error = ref('');
const vacio = () => ({ id: null, vendedorId: '', monto: '', fecha: new Date().toISOString().slice(0, 10), descripcion: '' });
const form = reactive(vacio());

async function cargar() {
  try { items.value = await ventasApi.list(); } catch (e) { error.value = e.message; }
}
function editar(v) { Object.assign(form, { id: v.id, vendedorId: v.vendedorId, monto: v.monto, fecha: v.fecha, descripcion: v.descripcion ?? '' }); }
function limpiar() { Object.assign(form, vacio()); }

async function guardar() {
  error.value = '';
  const body = { vendedorId: Number(form.vendedorId), monto: Number(form.monto), fecha: form.fecha };
  if (form.descripcion) body.descripcion = form.descripcion;
  try {
    form.id ? await ventasApi.update(form.id, body) : await ventasApi.create(body);
    limpiar();
    await cargar();
  } catch (e) { error.value = e.message; }
}
async function eliminar(v) {
  if (!confirm(`¿Eliminar la venta #${v.id}?`)) return;
  error.value = '';
  try { await ventasApi.remove(v.id); await cargar(); } catch (e) { error.value = e.message; }
}
onMounted(async () => {
  try { vendedores.value = await vendedoresApi.list(); } catch (e) { error.value = e.message; }
  await cargar();
});
</script>

<template>
  <section class="card">
    <h2>{{ form.id ? `Editar venta #${form.id}` : 'Nueva venta' }}</h2>
    <form class="row" @submit.prevent="guardar">
      <label>Vendedor
        <select v-model="form.vendedorId" required>
          <option value="" disabled>Selecciona…</option>
          <option v-for="v in vendedores" :key="v.id" :value="v.id">{{ v.nombre }}</option>
        </select>
      </label>
      <label>Monto <input v-model="form.monto" type="number" step="0.01" min="0.01" required /></label>
      <label>Fecha <input v-model="form.fecha" type="date" required /></label>
      <label>Descripción <input v-model="form.descripcion" maxlength="255" /></label>
      <button>{{ form.id ? 'Actualizar' : 'Registrar' }}</button>
      <button v-if="form.id" type="button" class="ghost" @click="limpiar">Cancelar</button>
    </form>
  </section>
  <p v-if="error" class="err">{{ error }}</p>
  <section class="card">
    <p v-if="!items.length" class="empty">Sin ventas.</p>
    <table v-else>
      <thead><tr><th>Fecha</th><th>Vendedor</th><th class="num">Monto</th><th>Descripción</th><th></th></tr></thead>
      <tbody>
        <tr v-for="v in items" :key="v.id">
          <td>{{ v.fecha }}</td><td>{{ v.vendedor?.nombre }}</td><td class="num">{{ money(v.monto) }}</td><td>{{ v.descripcion }}</td>
          <td class="num"><button class="ghost" @click="editar(v)">Editar</button><button class="danger" @click="eliminar(v)">Eliminar</button></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
