<script setup>
import { onMounted, reactive, ref } from 'vue';
import { money, reglasApi, vendedoresApi } from '../api';

const items = ref([]);
const vendedores = ref([]);
const error = ref('');
const vacio = () => ({ id: null, nombre: '', montoMin: 0, montoMax: '', porcentaje: '', vendedorId: '' });
const form = reactive(vacio());

async function cargar() {
  try { items.value = await reglasApi.list(); } catch (e) { error.value = e.message; }
}
function editar(r) {
  Object.assign(form, { id: r.id, nombre: r.nombre, montoMin: r.montoMin, montoMax: r.montoMax ?? '', porcentaje: r.porcentaje, vendedorId: r.vendedorId ?? '' });
}
function limpiar() { Object.assign(form, vacio()); }

async function guardar() {
  error.value = '';
  const body = {
    nombre: form.nombre,
    montoMin: Number(form.montoMin),
    montoMax: form.montoMax === '' ? null : Number(form.montoMax),
    porcentaje: Number(form.porcentaje),
    vendedorId: form.vendedorId === '' ? null : Number(form.vendedorId),
  };
  try {
    form.id ? await reglasApi.update(form.id, body) : await reglasApi.create(body);
    limpiar();
    await cargar();
  } catch (e) { error.value = e.message; }
}
async function eliminar(r) {
  if (!confirm(`¿Eliminar la regla "${r.nombre}"?`)) return;
  error.value = '';
  try { await reglasApi.remove(r.id); await cargar(); } catch (e) { error.value = e.message; }
}
onMounted(async () => {
  try { vendedores.value = await vendedoresApi.list(); } catch (e) { error.value = e.message; }
  await cargar();
});
</script>

<template>
  <section class="card">
    <h2>{{ form.id ? 'Editar regla' : 'Nueva regla' }}</h2>
    <p class="empty">El tramo aplica sobre el <b>total vendido en el rango</b>: [mínimo, máximo). Sin máximo = sin tope. Sin vendedor = regla global.</p>
    <form class="row" @submit.prevent="guardar">
      <label>Nombre <input v-model="form.nombre" required maxlength="80" /></label>
      <label>Monto mínimo <input v-model="form.montoMin" type="number" step="0.01" min="0" required /></label>
      <label>Monto máximo <input v-model="form.montoMax" type="number" step="0.01" min="0" placeholder="sin tope" /></label>
      <label>% Comisión <input v-model="form.porcentaje" type="number" step="0.01" min="0" max="100" required /></label>
      <label>Vendedor
        <select v-model="form.vendedorId">
          <option value="">Global</option>
          <option v-for="v in vendedores" :key="v.id" :value="v.id">{{ v.nombre }}</option>
        </select>
      </label>
      <button>{{ form.id ? 'Actualizar' : 'Crear' }}</button>
      <button v-if="form.id" type="button" class="ghost" @click="limpiar">Cancelar</button>
    </form>
  </section>
  <p v-if="error" class="err">{{ error }}</p>
  <section class="card">
    <p v-if="!items.length" class="empty">Sin reglas.</p>
    <table v-else>
      <thead><tr><th>Nombre</th><th class="num">Mínimo</th><th class="num">Máximo</th><th class="num">%</th><th>Alcance</th><th></th></tr></thead>
      <tbody>
        <tr v-for="r in items" :key="r.id">
          <td>{{ r.nombre }}</td><td class="num">{{ money(r.montoMin) }}</td>
          <td class="num">{{ r.montoMax === null ? '∞' : money(r.montoMax) }}</td><td class="num">{{ r.porcentaje }}</td>
          <td>{{ r.vendedor?.nombre ?? 'Global' }}</td>
          <td class="num"><button class="ghost" @click="editar(r)">Editar</button><button class="danger" @click="eliminar(r)">Eliminar</button></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
