<template>
  <div class="bilan-page">

    <!-- Header -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Bilan des Prestations</h2>
        <p class="page-sub">Vue d'ensemble  Med</p>
      </div>
      <button class="btn-refresh" @click="fetchBilan" :class="{ spinning: loading }">
        ↻ Actualiser
      </button>
    </div>

    <!-- Stat Cards -->
    <div class="stats-grid">
      <div class="stat-card" v-for="card in statCards" :key="card.label">
        <div class="stat-icon" :style="{ background: card.glow }">{{ card.icon }}</div>
        <div class="stat-body">
          <span class="stat-label">{{ card.label }}</span>
          <span class="stat-value" :style="{ color: card.color }">
            {{ loading ? '—' : Number(card.value).toLocaleString('fr-FR') }} Ar
          </span>
        </div>
        <div class="stat-bar" :style="{ background: card.glow }"></div>
      </div>
    </div>

    <!-- Chart -->
    <div class="chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Prestations par Médecin</h3>
          <p class="chart-sub">Montants en Ariary (Ar)</p>
        </div>
        <div class="chart-legend">
          <span class="legend-dot"></span> Montant prestation
        </div>
      </div>

      <div class="chart-wrap">
        <Bar v-if="isLoaded" :data="chartData" :options="chartOptions" />
        <div v-else-if="loading" class="chart-placeholder">
          <div class="loading-dots">
            <span></span><span></span><span></span>
          </div>
          <p>Chargement des données...</p>
        </div>
        <div v-else class="chart-placeholder">
          <span style="font-size:32px; opacity:0.2">◈</span>
          <p>Aucune donnée disponible</p>
        </div>
      </div>
    </div>

    <!-- Table résumé -->
    <div class="summary-card" v-if="isLoaded && doctors.length">
      <h3 class="summary-title">Récapitulatif</h3>
      <div class="summary-list">
        <div class="summary-row" v-for="m in doctors" :key="m.numed">
          <div class="summary-doc">
            <div class="doc-avatar">{{ m.nom.charAt(0) }}</div>
            <span>{{ m.nom }}</span>
          </div>
          <div class="summary-bar-wrap">
            <div
              class="summary-bar"
              :style="{ width: barPercent(m.prestation) + '%' }"
            ></div>
          </div>
          <span class="summary-val">{{ Number(m.prestation).toLocaleString('fr-FR') }} Ar</span>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS, Title, Tooltip, Legend,
  BarElement, CategoryScale, LinearScale
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const bilan  = ref({ total: 0, min: 0, max: 0 })
const doctors = ref<any[]>([])
const isLoaded = ref(false)
const loading  = ref(false)
const chartData = ref<any>(null)

const statCards = computed(() => [
  {
    label: 'Total Général',
    value: bilan.value.total,
    icon: '◈',
    color: '#00c8ff',
    glow: 'rgba(0,200,255,0.12)',
  },
  {
    label: 'Prestation Minimale',
    value: bilan.value.min,
    icon: '↓',
    color: '#3fb950',
    glow: 'rgba(63,185,80,0.12)',
  },
  {
    label: 'Prestation Maximale',
    value: bilan.value.max,
    icon: '↑',
    color: '#f0883e',
    glow: 'rgba(240,136,62,0.12)',
  },
])

const barPercent = (val: number) => {
  const max = bilan.value.max || 1
  return Math.round((val / max) * 100)
}

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1c2128',
      titleColor: '#e6edf3',
      bodyColor: '#00c8ff',
      borderColor: 'rgba(255,255,255,0.08)',
      borderWidth: 1,
      padding: 12,
      callbacks: {
        label: (ctx: any) =>
          ` ${Number(ctx.raw).toLocaleString('fr-FR')} Ar`
      }
    }
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#7d8590', font: { size: 12 } },
      border: { color: 'rgba(255,255,255,0.06)' },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: {
        color: '#7d8590',
        font: { size: 11 },
        callback: (v: any) => Number(v).toLocaleString('fr-FR') + ' Ar'
      },
      border: { color: 'rgba(255,255,255,0.06)' },
    }
  }
}

const fetchBilan = async () => {
  loading.value = true
  isLoaded.value = false
  try {
    const res = await axios.get('http://localhost:3000/medecins')
    bilan.value  = res.data.bilan
    doctors.value = res.data.data

    chartData.value = {
      labels: res.data.data.map((m: any) => m.nom),
      datasets: [{
        label: 'Prestation',
        data: res.data.data.map((m: any) => m.prestation),
        backgroundColor: res.data.data.map((_: any, i: number) => {
          const colors = ['rgba(0,200,255,0.7)', 'rgba(63,185,80,0.7)', 'rgba(240,136,62,0.7)', 'rgba(88,166,255,0.7)', 'rgba(210,153,255,0.7)']
          return colors[i % colors.length]
        }),
        borderRadius: 6,
        borderSkipped: false,
      }]
    }
    isLoaded.value = true
  } catch (err) {
    console.error('Erreur chargement bilan :', err)
  } finally {
    loading.value = false
  }
}

onMounted(fetchBilan)
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap');

.bilan-page {
  font-family: 'DM Sans', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ─── Header ───────────────────────── */
.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.page-title {
  font-family: 'Syne', sans-serif;
  font-size: 22px;
  font-weight: 800;
  color: #2d6494;
  margin: 0;
}
.page-sub { font-size: 15px; color: #7d8590; margin: 4px 0 0; }

.btn-refresh {
  padding: 9px 18px;
  background: rgba(0,200,255,0.08);
  border: 1px solid rgba(0,200,255,0.2);
  border-radius: 10px;
  color: #00c8ff;
  font-family: 'DM Sans', sans-serif;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.btn-refresh:hover { background: rgba(0,200,255,0.15); }
.btn-refresh.spinning { animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ─── Stat Cards ───────────────────── */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.stat-card {
  background: #161b22;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 14px;
  padding: 22px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s;
}
.stat-card:hover { border-color: rgba(255,255,255,0.12); }

.stat-bar {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 3px;
  border-radius: 0 0 14px 14px;
}

.stat-icon {
  width: 44px; height: 44px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: 18px;
  color: white;
  flex-shrink: 0;
}

.stat-body { display: flex; flex-direction: column; gap: 4px; }
.stat-label { font-size: 11px; color: #7d8590; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; }
.stat-value { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 700; }

/* ─── Chart Card ───────────────────── */
.chart-card {
  background: #161b22;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 14px;
  padding: 24px;
}
.chart-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 12px;
  flex-wrap: wrap;
}
.chart-title {
  font-family: 'Syne', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #e6edf3;
  margin: 0 0 4px;
}
.chart-sub { font-size: 15px; color: #7d8590; margin: 0; }

.chart-legend {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: #7d8590;
}
.legend-dot {
  width: 10px; height: 10px;
  border-radius: 3px;
  background: rgba(0,200,255,0.7);
}

.chart-wrap {
  height: 320px;
  position: relative;
}
.chart-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #7d8590;
  font-size: 13px;
}

.loading-dots {
  display: flex;
  gap: 6px;
}
.loading-dots span {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: #00c8ff;
  animation: bounce 1.2s infinite ease-in-out both;
}
.loading-dots span:nth-child(1) { animation-delay: -0.32s; }
.loading-dots span:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

/* ─── Summary Card ─────────────────── */
.summary-card {
  background: #161b22;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 14px;
  padding: 24px;
}
.summary-title {
  font-family: 'Syne', sans-serif;
  font-size: 15px;
  font-weight: 700;
  color: #e6edf3;
  margin: 0 0 20px;
}
.summary-list { display: flex; flex-direction: column; gap: 14px; }

.summary-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.summary-doc {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 180px;
  flex-shrink: 0;
  font-size: 13px;
  color: #c9d1d9;
}
.doc-avatar {
  width: 28px; height: 28px;
  border-radius: 7px;
  background: linear-gradient(135deg, #2c3e50, #364f6b);
  border: 1px solid rgba(0,200,255,0.15);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 600;
  color: #00c8ff;
  flex-shrink: 0;
}
.summary-bar-wrap {
  flex: 1;
  height: 6px;
  background: rgba(255,255,255,0.05);
  border-radius: 20px;
  overflow: hidden;
}
.summary-bar {
  height: 100%;
  background: linear-gradient(90deg, #00c8ff, #0a84ff);
  border-radius: 20px;
  transition: width 0.8s cubic-bezier(0.4,0,0.2,1);
}
.summary-val {
  font-size: 12px;
  font-weight: 600;
  color: #00c8ff;
  white-space: nowrap;
  min-width: 110px;
  text-align: right;
}
</style>