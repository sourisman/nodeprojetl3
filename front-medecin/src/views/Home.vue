<template>
  <div class="home-container">
    <h2 class="title">📊 Aperçu Global des Prestations</h2>
    
    <div class="stats-grid">
      <div class="stat-card">
        <span class="label">Total Général</span>
        <span class="value">{{ bilan.total }} €</span>
      </div>
      <div class="stat-card">
        <span class="label">Prestation Min</span>
        <span class="value">{{ bilan.min }} €</span>
      </div>
      <div class="stat-card">
        <span class="label">Prestation Max</span>
        <span class="value">{{ bilan.max }} €</span>
      </div>
    </div>

    <div class="chart-container">
      <Bar v-if="isLoaded" :data="chartData" :options="chartOptions" />
      <p v-else class="loading">Chargement des données graphiques...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Bar } from 'vue-chartjs'
import { 
  Chart as ChartJS, Title, Tooltip, Legend, 
  BarElement, CategoryScale, LinearScale 
} from 'chart.js'

// Enregistrement des composants Chart.js
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const isLoaded = ref(false)
const bilan = ref({ total: 0, min: 0, max: 0 })
const chartData = ref<any>(null)

// Options du graphique (couleurs, responsive, etc.)
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: true, position: 'bottom' as const }
  }
}

const fetchData = async () => {
  try {
    const res = await axios.get('http://localhost:3000/medecins')
    bilan.value = res.data.bilan
    
    // On prépare les données pour l'histogramme
    chartData.value = {
      labels: res.data.data.map((m: any) => m.nom), // Noms des médecins en bas
      datasets: [
        {
          label: 'Montant de la Prestation (€)',
          backgroundColor: '#3498db',
          borderRadius: 8,
          data: res.data.data.map((m: any) => m.prestation) // Hauteur des barres
        }
      ]
    }
    isLoaded.value = true
  } catch (error) {
    console.error("Erreur lors de la récupération des stats", error)
  }
}

onMounted(fetchData)
</script>

<style scoped>
.home-container { padding: 30px; }
.title { color: #2c3e50; margin-bottom: 25px; font-weight: 700; }

.stats-grid { 
  display: grid; grid-template-columns: repeat(3, 1fr); 
  gap: 20px; margin-bottom: 40px; 
}

.stat-card {
  background: white; padding: 20px; border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  display: flex; flex-direction: column; align-items: center;
}

.label { font-size: 14px; color: #7f8c8d; margin-bottom: 5px; }
.value { font-size: 22px; font-weight: bold; color: #2980b9; }

.chart-container { 
  background: white; padding: 25px; border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  height: 400px; /* Taille du graphique */
}

.loading { text-align: center; color: #95a5a6; padding-top: 100px; }
</style>