<script setup>
import { onMounted, reactive, ref } from 'vue';
import { comisionesApi, money, vendedoresApi } from '../api';

const hoy = new Date();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const filtro = reactive({
  desde: iso(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
  hasta: iso(hoy),
  vendedorId: '',
});
const vendedores = ref([]);
const reporte = ref(null);
const error = ref('');
const cargando = ref(false);

async function calcular() {
  error.value = '';
  if (filtro.desde > filtro.hasta) {
    error.value = '"Desde" no puede ser posterior a "Hasta"';
    return;
  }
  cargando.value = true;
  try {
    reporte.value = await comisionesApi.calcular(filtro);
  } catch (e) {
    error.value = e.message;
    reporte.value = null;
  } finally {
    cargando.value = false;
  }
}

onMounted(async () => {
  try {
    vendedores.value = await vendedoresApi.list();
  } catch (e) {
    error.value = e.message;
  }
});
</script>

<template>
  <section class="card">
    <h2>Calcular comisiones por rango de fechas</h2>
    <form class="row" @submit.prevent="calcular">
      <label>Desde <input v-model="filtro.desde" type="date" required /></label>
      <label>Hasta <input v-model="filtro.hasta" type="date" required /></label>
      <label>
        Vendedor
        <select v-model="filtro.vendedorId">
          <option value="">Todos</option>
          <option v-for="v in vendedores" :key="v.id" :value="v.id">{{ v.nombre }}</option>
        </select>
      </label>
      <button :disabled="cargando">{{ cargando ? 'Calculando…' : 'Calcular' }}</button>
    </form>
  </section>

  <p v-if="error" class="err">{{ error }}</p>

  <section v-if="reporte" class="card">
    <h2>Resultado {{ reporte.desde }} → {{ reporte.hasta }}</h2>
    <p v-if="!reporte.filas.length" class="empty">No hay ventas en el rango seleccionado.</p>
    <table v-else>
      <thead>
        <tr><th>Vendedor</th><th class="num"># Ventas</th><th class="num">Total vendido</th><th>Regla aplicada</th><th class="num">Comisión</th></tr>
      </thead>
      <tbody>
        <tr v-for="f in reporte.filas" :key="f.vendedorId">
          <td>{{ f.vendedor }}</td>
          <td class="num">{{ f.numVentas }}</td>
          <td class="num">{{ money(f.totalVentas) }}</td>
          <td>
            <template v-if="f.regla">{{ f.regla.nombre }} ({{ f.regla.porcentaje }}%) <span class="tag">{{ f.regla.alcance }}</span></template>
            <span v-else class="empty">Sin regla</span>
          </td>
          <td class="num">{{ money(f.comision) }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr><td colspan="2">Totales</td><td class="num">{{ money(reporte.totalVentas) }}</td><td></td><td class="num">{{ money(reporte.totalComisiones) }}</td></tr>
      </tfoot>
    </table>
  </section>
</template>
