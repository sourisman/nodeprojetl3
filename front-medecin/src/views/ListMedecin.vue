<template>
  <div class="list-page">

    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">Tableau de Bord</h2>
        <p class="page-sub">Gestion des Praticiens · Med</p>
      </div>
      <div class="header-right">
        <div class="search-wrap">
          <span class="search-icon">⌕</span>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher un médecin..."
            class="search-input"
          />
        </div>
        <div class="total-badge">
          {{ filteredMedecins.length }} praticien{{ filteredMedecins.length !== 1 ? 's' : '' }}
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="table-card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>N° ID</th>
              <th>Nom du Médecin</th>
              <th>Jours</th>
              <th>Taux Journalier</th>
              <th>Prestation</th>
              <th class="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="m in filteredMedecins"
              :key="m.numed"
              class="data-row"
            >
              <td>
                <span class="id-badge">#{{ m.numed }}</span>
              </td>
              <td>
                <div class="doctor-cell">
                  <div class="doc-avatar">{{ m.nom.charAt(0) }}</div>
                  <span class="doc-name">{{ m.nom }}</span>
                </div>
              </td>
              <td>
                <span class="days-chip">{{ m.nbJours }} j</span>
              </td>
              <td class="taux-cell">{{ Number(m.tauxJournalier).toLocaleString('fr-FR') }} Ar</td>
              <td class="price-cell">
                <span class="price-val">{{ Number(m.prestation).toLocaleString('fr-FR') }} Ar</span>
              </td>
              <td class="actions-cell">
                <button @click="openEditModal(m)" class="btn-edit" title="Modifier">
                  ✎
                </button>
                <button @click="deleteMed(m.numed)" class="btn-delete" title="Supprimer">
                  ✕
                </button>
              </td>
            </tr>

            <tr v-if="filteredMedecins.length === 0 && !loading">
              <td colspan="6" class="empty-state">
                <div class="empty-icon">◈</div>
                <p>Aucun médecin trouvé dans la base.</p>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="6" class="empty-state">
                <div class="loading-dots">
                  <span></span><span></span><span></span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Delete confirm modal -->
    <Transition name="modal">
      <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="showDeleteConfirm = false">
        <div class="modal-box">
          <div class="modal-icon danger">⚠</div>
          <h3 class="modal-title">Confirmer la suppression</h3>
          <p class="modal-desc">Voulez-vous vraiment supprimer le médecin <strong>n°{{ pendingDeleteId }}</strong> ? Cette action est irréversible.</p>
          <div class="modal-btns">
            <button @click="confirmDelete" class="btn-confirm-delete">Supprimer</button>
            <button @click="showDeleteConfirm = false" class="btn-cancel">Annuler</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Edit modal -->
    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal-box">
          <div class="modal-icon edit">✎</div>
          <h3 class="modal-title">Modifier Médecin <span class="modal-id">#{{ editForm.numed }}</span></h3>

          <div class="form-grid">
            <div class="form-field">
              <label>Nom complet</label>
              <input v-model="editForm.nom" type="text" placeholder="Dr. Nom Prénom" />
            </div>
            <div class="form-field">
              <label>Nombre de Jours</label>
              <input v-model="editForm.nbJours" type="number" min="0" />
            </div>
            <div class="form-field">
              <label>Taux Journalier (Ar)</label>
              <input v-model="editForm.tauxJournalier" type="number" min="0" />
            </div>
          </div>

          <div class="modal-btns">
            <button @click="saveEdit" class="btn-save">Valider</button>
            <button @click="showModal = false" class="btn-cancel">Annuler</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="toast.show" :class="['toast', toast.type]">
        {{ toast.message }}
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'

const medecins = ref<any[]>([])
const searchQuery = ref('')
const showModal = ref(false)
const showDeleteConfirm = ref(false)
const pendingDeleteId = ref<any>(null)
const loading = ref(false)
const editForm = ref({ numed: 0, nom: '', nbJours: 0, tauxJournalier: 0 })
const toast = ref({ show: false, message: '', type: 'success' })

const showToast = (message: string, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => { toast.value.show = false }, 3000)
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await axios.get('http://localhost:3000/medecins')
    medecins.value = res.data.data
  } catch (err) {
    console.error('Erreur de chargement :', err)
    showToast('Erreur de chargement des données', 'error')
  } finally {
    loading.value = false
  }
}

const deleteMed = (id: any) => {
  pendingDeleteId.value = id
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  showDeleteConfirm.value = false
  try {
    await axios.delete(`http://localhost:3000/medecins/${pendingDeleteId.value}`)
    await loadData()
    showToast('Médecin supprimé avec succès')
  } catch (err) {
    console.error('Suppression échouée :', err)
    showToast('Erreur lors de la suppression', 'error')
  }
}

const openEditModal = (m: any) => {
  editForm.value = { ...m }
  showModal.value = true
}

const saveEdit = async () => {
  try {
    await axios.put(`http://localhost:3000/medecins/${editForm.value.numed}`, editForm.value)
    showModal.value = false
    await loadData()
    showToast('Médecin modifié avec succès')
  } catch (err) {
    showToast('Erreur lors de la modification', 'error')
  }
}

const filteredMedecins = computed(() =>
  medecins.value.filter(m =>
    m.nom.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
)

onMounted(loadData)
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap');

/* ─── Page ──────────────────────────────── */
.list-page {
  font-family: 'DM Sans', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ─── Header ────────────────────────────── */
.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.page-title {
  font-family: 'Syne', sans-serif;
  font-size: 22px;
  font-weight: 800;
  color: #436786;
  margin: 0;
}
.page-sub {
  font-size: 12px;
  color: #7d8590;
  margin: 4px 0 0;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 12px;
  font-size: 16px;
  color: #7d8590;
  pointer-events: none;
}
.search-input {
  padding: 9px 14px 9px 36px;
  background: #161b22;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px;
  color: #e6edf3;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  width: 240px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search-input::placeholder { color: rgba(255,255,255,0.2); }
.search-input:focus {
  border-color: rgba(0,200,255,0.35);
  box-shadow: 0 0 0 3px rgba(0,200,255,0.07);
}

.total-badge {
  padding: 7px 14px;
  background: rgba(0,200,255,0.08);
  border: 1px solid rgba(0,200,255,0.15);
  border-radius: 20px;
  font-size: 12px;
  color: #00c8ff;
  font-weight: 500;
  white-space: nowrap;
}

/* ─── Table Card ────────────────────────── */
.table-card {
  background: #161b22;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 14px;
  overflow: hidden;
}
.table-wrap { overflow-x: auto; }

.data-table {
  width: 100%;
  border-collapse: collapse;
}

thead tr {
  background: rgba(255,255,255,0.02);
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
th {
  padding: 13px 18px;
  text-align: left;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #7d8590;
}

.data-row {
  border-bottom: 1px solid rgba(255,255,255,0.04);
  transition: background 0.15s;
}
.data-row:last-child { border-bottom: none; }
.data-row:hover { background: rgba(255,255,255,0.025); }

td {
  padding: 14px 18px;
  font-size: 13px;
  color: #c9d1d9;
  vertical-align: middle;
}

/* ID Badge */
.id-badge {
  display: inline-block;
  padding: 3px 9px;
  background: rgba(10,132,255,0.12);
  border: 1px solid rgba(10,132,255,0.2);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #58a6ff;
  font-family: 'Syne', sans-serif;
}

/* Doctor cell */
.doctor-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.doc-avatar {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #2c3e50, #364f6b);
  border: 1px solid rgba(0,200,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: #00c8ff;
  flex-shrink: 0;
}
.doc-name {
  font-weight: 500;
  color: #e6edf3;
}

/* Days chip */
.days-chip {
  display: inline-block;
  padding: 3px 10px;
  background: rgba(255,255,255,0.05);
  border-radius: 20px;
  font-size: 12px;
  color: #7d8590;
}

.taux-cell { color: #7d8590; }

.price-val {
  font-weight: 600;
  color: #3fb950;
  font-variant-numeric: tabular-nums;
}

/* Actions */
.actions-cell {
  display: flex;
  gap: 8px;
  justify-content: center;
}
.btn-edit, .btn-delete {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.08);
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, border-color 0.2s, transform 0.15s;
}
.btn-edit {
  background: rgba(10,132,255,0.08);
  color: #58a6ff;
}
.btn-edit:hover {
  background: rgba(10,132,255,0.2);
  border-color: rgba(10,132,255,0.3);
  transform: scale(1.05);
}
.btn-delete {
  background: rgba(248,81,73,0.08);
  color: #f85149;
}
.btn-delete:hover {
  background: rgba(248,81,73,0.2);
  border-color: rgba(248,81,73,0.3);
  transform: scale(1.05);
}

/* Empty / Loading */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #7d8590;
}
.empty-icon { font-size: 32px; margin-bottom: 10px; opacity: 0.3; }
.empty-state p { font-size: 13px; margin: 0; }

.loading-dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 60px 0;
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

/* ─── Modal ─────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-box {
  background: #161b22;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 32px;
  width: 380px;
  max-width: calc(100vw - 40px);
  box-shadow: 0 24px 60px rgba(0,0,0,0.6);
}
.modal-icon {
  width: 44px; height: 44px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px;
  margin: 0 auto 16px;
}
.modal-icon.danger { background: rgba(248,81,73,0.12); color: #f85149; }
.modal-icon.edit   { background: rgba(10,132,255,0.12); color: #58a6ff; }

.modal-title {
  font-family: 'Syne', sans-serif;
  font-size: 17px;
  font-weight: 700;
  color: #e6edf3;
  text-align: center;
  margin-bottom: 10px;
}
.modal-id { color: #58a6ff; }
.modal-desc {
  font-size: 13px;
  color: #7d8590;
  text-align: center;
  line-height: 1.6;
  margin-bottom: 24px;
}
.modal-desc strong { color: #f85149; }

/* Form */
.form-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 20px 0 24px;
}
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-field label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #7d8590;
}
.form-field input {
  padding: 10px 12px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
  color: #e6edf3;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.form-field input:focus {
  border-color: rgba(0,200,255,0.35);
  box-shadow: 0 0 0 3px rgba(0,200,255,0.07);
}

/* Buttons */
.modal-btns { display: flex; gap: 10px; }
.btn-save, .btn-confirm-delete, .btn-cancel {
  flex: 1;
  padding: 11px;
  border: none;
  border-radius: 10px;
  font-family: 'Syne', sans-serif;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}
.btn-save {
  background: linear-gradient(135deg, #00c8ff, #0a84ff);
  color: white;
  box-shadow: 0 4px 16px rgba(0,200,255,0.2);
}
.btn-confirm-delete {
  background: linear-gradient(135deg, #f85149, #c0392b);
  color: white;
  box-shadow: 0 4px 16px rgba(248,81,73,0.2);
}
.btn-cancel {
  background: rgba(255,255,255,0.06);
  color: #7d8590;
  border: 1px solid rgba(255,255,255,0.08);
}
.btn-save:hover, .btn-confirm-delete:hover { opacity: 0.88; transform: translateY(-1px); }
.btn-cancel:hover { background: rgba(255,255,255,0.1); color: #e6edf3; }

/* ─── Toast ─────────────────────────────── */
.toast {
  position: fixed;
  bottom: 28px;
  right: 28px;
  padding: 12px 20px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  color: white;
  z-index: 2000;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}
.toast.success { background: #1a7f37; border: 1px solid rgba(63,185,80,0.3); }
.toast.error   { background: #b91c1c; border: 1px solid rgba(248,81,73,0.3); }

/* ─── Transitions ───────────────────────── */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-active .modal-box, .modal-leave-active .modal-box { transition: transform 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal-box, .modal-leave-to .modal-box { transform: scale(0.95) translateY(8px); }

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>