<template>
  <div class="add-page">

    <div class="page-header">
      <h2 class="page-title">Nouvel Enregistrement</h2>
      <p class="page-sub">Ajouter un praticien à la base de données · Arato Med</p>
    </div>

    <div class="form-wrap">

      <!-- Form Card -->
      <div class="form-card">
        <form @submit.prevent="handleSubmit" class="form" novalidate>

          <!-- Matricule -->
          <div class="field" :class="{ 'field--error': errors.numed }">
            <label>N° Matricule (ID)</label>
            <div class="input-wrap">
              <span class="input-icon">#</span>
              <input
                v-model="form.numed"
                type="number"
                placeholder="Ex : 101"
                @input="clearError('numed')"
                @blur="validateField('numed')"
              />
            </div>
            <Transition name="err">
              <span v-if="errors.numed" class="err-msg">⚠ {{ errors.numed }}</span>
            </Transition>
          </div>

          <!-- Nom -->
          <div class="field" :class="{ 'field--error': errors.nom }">
            <label>Nom Complet du Praticien</label>
            <div class="input-wrap">
              <span class="input-icon">◈</span>
              <input
                v-model="form.nom"
                type="text"
                placeholder="Dr. Rakoto Andry..."
                @input="clearError('nom')"
                @blur="validateField('nom')"
              />
            </div>
            <Transition name="err">
              <span v-if="errors.nom" class="err-msg">⚠ {{ errors.nom }}</span>
            </Transition>
          </div>

          <!-- Row -->
          <div class="fields-row">
            <div class="field" :class="{ 'field--error': errors.nbJours }">
              <label>Jours de Garde</label>
              <div class="input-wrap">
                <span class="input-icon">📅</span>
                <input
                  v-model="form.nbJours"
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="Ex : 15"
                  @input="clearError('nbJours')"
                  @blur="validateField('nbJours')"
                />
              </div>
              <Transition name="err">
                <span v-if="errors.nbJours" class="err-msg">⚠ {{ errors.nbJours }}</span>
              </Transition>
            </div>

            <div class="field" :class="{ 'field--error': errors.tauxJournalier }">
              <label>Taux Journalier (Ar)</label>
              <div class="input-wrap">
                <span class="input-icon">₳</span>
                <input
                  v-model="form.tauxJournalier"
                  type="number"
                  min="0"
                  placeholder="Ex : 50 000"
                  @input="clearError('tauxJournalier')"
                  @blur="validateField('tauxJournalier')"
                />
              </div>
              <Transition name="err">
                <span v-if="errors.tauxJournalier" class="err-msg">⚠ {{ errors.tauxJournalier }}</span>
              </Transition>
            </div>
          </div>

          <!-- Résumé erreurs si tentative envoi -->
          <Transition name="err">
            <div v-if="showGlobalError" class="global-error">
              <span class="global-error-icon">⛔</span>
              <span>Veuillez remplir tous les champs obligatoires avant de confirmer.</span>
            </div>
          </Transition>

          <!-- Prestation Preview -->
          <Transition name="fade">
            <div v-if="prestationCalc > 0" class="preview-card">
              <div class="preview-left">
                <span class="preview-label">Prestation calculée</span>
                <span class="preview-formula">
                  {{ form.nbJours }} j × {{ Number(form.tauxJournalier).toLocaleString('fr-FR') }} Ar
                </span>
              </div>
              <div class="preview-value">
                {{ prestationCalc.toLocaleString('fr-FR') }}
                <span class="preview-unit">Ar</span>
              </div>
            </div>
          </Transition>

          <!-- Submit -->
          <button type="submit" class="btn-submit" :disabled="loading">
            <span v-if="!loading">Confirmer l'ajout →</span>
            <span v-else class="spinner"></span>
          </button>

        </form>
      </div>

      <!-- Side info -->
      <div class="side-info">
        <div class="info-card">
          <div class="info-icon">✦</div>
          <h4>Calcul automatique</h4>
          <p>La prestation est calculée automatiquement : <strong>Jours × Taux journalier</strong>.</p>
        </div>
        <div class="info-card">
          <div class="info-icon">◈</div>
          <h4>ID unique</h4>
          <p>Le N° Matricule doit être unique pour chaque praticien enregistré.</p>
        </div>
        <div class="info-card">
          <div class="info-icon">↗</div>
          <h4>Redirection</h4>
          <p><h5>Après l'ajout, vous serez redirigé vers le Tableau de Bord</h5>.</p>
        </div>

        <!-- Indicateur de progression -->
        <div class="progress-card">
          <p class="progress-label">Complétion du formulaire</p>
          <div class="progress-bar-wrap">
            <div class="progress-bar" :style="{ width: completion + '%' }"></div>
          </div>
          <span class="progress-pct">{{ completion }}%</span>
        </div>
      </div>

    </div>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="toast.show" :class="['toast', toast.type]">
        {{ toast.message }}
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const showGlobalError = ref(false)

const form = ref({
  numed: '',
  nom: '',
  nbJours: '',
  tauxJournalier: ''
})

const errors = ref({
  numed: '',
  nom: '',
  nbJours: '',
  tauxJournalier: ''
})

const toast = ref({ show: false, message: '', type: 'success' })

// ── Calcul prestation ─────────────────────
const prestationCalc = computed(() => {
  const j = Number(form.value.nbJours)
  const t = Number(form.value.tauxJournalier)
  return j > 0 && t > 0 ? j * t : 0
})

// ── Complétion formulaire (barre de progression) ──
const completion = computed(() => {
  const fields = [form.value.numed, form.value.nom, form.value.nbJours, form.value.tauxJournalier]
  const filled = fields.filter(v => String(v).trim() !== '').length
  return Math.round((filled / fields.length) * 100)
})

// ── Validation par champ ──────────────────
const validateField = (field: keyof typeof form.value): boolean => {
  const val = String(form.value[field]).trim()

  if (field === 'numed') {
    if (!val) { errors.value.numed = 'Le N° Matricule est obligatoire.'; return false }
    if (Number(val) <= 0) { errors.value.numed = 'Le matricule doit être un nombre positif.'; return false }
  }
  if (field === 'nom') {
    if (!val) { errors.value.nom = 'Le nom du praticien est obligatoire.'; return false }
    if (val.length < 3) { errors.value.nom = 'Le nom doit contenir au moins 3 caractères.'; return false }
  }
  if (field === 'nbJours') {
    if (!val) { errors.value.nbJours = 'Le nombre de jours est obligatoire.'; return false }
    if (Number(val) <= 0) { errors.value.nbJours = 'Le nombre de jours doit être supérieur à 0.'; return false }
  }
  if (field === 'tauxJournalier') {
    if (!val) { errors.value.tauxJournalier = 'Le taux journalier est obligatoire.'; return false }
    if (Number(val) <= 0) { errors.value.tauxJournalier = 'Le taux doit être supérieur à 0.'; return false }
  }

  errors.value[field] = ''
  return true
}

const clearError = (field: keyof typeof errors.value) => {
  errors.value[field] = ''
  showGlobalError.value = false
}

// ── Validation globale ────────────────────
const validateAll = (): boolean => {
  const fields = ['numed', 'nom', 'nbJours', 'tauxJournalier'] as const
  const results = fields.map(f => validateField(f))
  return results.every(r => r)
}

// ── Toast ─────────────────────────────────
const showToast = (message: string, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => { toast.value.show = false }, 3500)
}

// ── Soumission ────────────────────────────
const handleSubmit = async () => {
  showGlobalError.value = false

  if (!validateAll()) {
    showGlobalError.value = true
    // Scroll vers le premier champ en erreur
    setTimeout(() => {
      const el = document.querySelector('.field--error input') as HTMLElement
      if (el) el.focus()
    }, 50)
    return
  }

  loading.value = true
  try {
    await axios.post('http://localhost:3000/medecins', form.value)
    showToast('Médecin enregistré avec succès !')
    setTimeout(() => router.push('/liste'), 1200)
  } catch (err: any) {
    console.error(err)
    const msg = err?.response?.data?.message || 'Erreur : impossible de contacter le serveur.'
    showToast(msg, 'error')
    loading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap');

.add-page {
  font-family: 'DM Sans', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 960px;
}

/* ─── Header ─────────────────────── */
.page-title {
  font-family: 'Syne', sans-serif;
  font-size: 22px; font-weight: 800;
  color: var(--c-text, #e6edf3);
  margin: 0;
}
.page-sub { font-size: 14px; color: var(--c-muted, #7d8590); margin: 4px 0 0; }

/* ─── Layout ─────────────────────── */
.form-wrap {
  display: grid;
  grid-template-columns: 1fr 260px;
  gap: 20px;
  align-items: start;
}
@media (max-width: 720px) {
  .form-wrap { grid-template-columns: 1fr; }
  .side-info { display: none; }
}

/* ─── Form Card ──────────────────── */
.form-card {
  background: var(--c-surface, #161b22);
  border: 1px solid var(--c-border, rgba(255,255,255,0.06));
  border-radius: 16px;
  padding: 32px;
}
.form { display: flex; flex-direction: column; gap: 20px; }

/* Fields */
.field { display: flex; flex-direction: column; gap: 6px; }
.fields-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 500px) { .fields-row { grid-template-columns: 1fr; } }

label {
  font-size: 10px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.08em;
  color: var(--c-muted, #7d8590);
}

.input-wrap { position: relative; display: flex; align-items: center; }
.input-icon {
  position: absolute; left: 13px;
  font-size: 13px; color: var(--c-muted, #7d8590);
  pointer-events: none; font-style: normal;
}
.input-wrap input {
  width: 100%;
  padding: 11px 14px 11px 38px;
  background: var(--c-input-bg, rgba(255,255,255,0.04));
  border: 1px solid var(--c-border, rgba(255,255,255,0.08));
  border-radius: 10px;
  color: var(--c-text, #e6edf3);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
  box-sizing: border-box;
}
.input-wrap input::placeholder { color: rgba(255,255,255,0.18); }
.input-wrap input:focus {
  border-color: rgba(0,200,255,0.45);
  box-shadow: 0 0 0 3px rgba(0,200,255,0.08);
  background: rgba(0,200,255,0.03);
}

/* Error state */
.field--error .input-wrap input {
  border-color: rgba(248,81,73,0.55) !important;
  box-shadow: 0 0 0 3px rgba(248,81,73,0.08) !important;
  background: rgba(248,81,73,0.03) !important;
}
.err-msg {
  font-size: 11px;
  color: #f85149;
  display: flex;
  align-items: center;
  gap: 4px;
  padding-left: 2px;
}

/* Global error banner */
.global-error {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  background: rgba(248,81,73,0.08);
  border: 1px solid rgba(248,81,73,0.25);
  border-radius: 10px;
  font-size: 13px;
  color: #f85149;
}
.global-error-icon { font-size: 16px; flex-shrink: 0; }

/* Preview */
.preview-card {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px;
  background: var(--c-preview-bg, rgba(0,200,255,0.06));
  border: 1px solid var(--c-preview-border, rgba(0,200,255,0.15));
  border-radius: 12px; gap: 12px;
}
.preview-left { display: flex; flex-direction: column; gap: 3px; }
.preview-label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--c-muted, #7d8590); }
.preview-formula { font-size: 12px; color: var(--c-muted, #7d8590); }
.preview-value { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; color: var(--c-accent, #00c8ff); white-space: nowrap; }
.preview-unit { font-size: 13px; font-weight: 400; color: var(--c-muted, #7d8590); margin-left: 4px; }

/* Submit */
.btn-submit {
  width: 100%; padding: 14px;
  background: linear-gradient(135deg, #00c8ff, #0a84ff);
  border: none; border-radius: 10px;
  color: white; font-family: 'Syne', sans-serif;
  font-size: 14px; font-weight: 700; letter-spacing: 0.03em;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 4px 20px rgba(0,200,255,0.2);
  display: flex; align-items: center; justify-content: center;
  min-height: 48px; margin-top: 4px;
}
.btn-submit:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 6px 28px rgba(0,200,255,0.3); }
.btn-submit:active:not(:disabled) { transform: translateY(0); }
.btn-submit:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

.spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white; border-radius: 50%;
  animation: spin 0.7s linear infinite; display: inline-block;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ─── Side Info ──────────────────── */
.side-info { display: flex; flex-direction: column; gap: 12px; }
.info-card {
  background: var(--c-surface, #161b22);
  border: 1px solid var(--c-border, rgba(255,255,255,0.06));
  border-radius: 12px; padding: 18px;
}
.info-icon { font-size: 16px; color: var(--c-accent, #00c8ff); margin-bottom: 8px; }
.info-card h4 {
  font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700;
  color: var(--c-text, #e6edf3); margin: 0 0 6px;
}
.info-card p { font-size: 12px; color: var(--c-muted, #7d8590); line-height: 1.6; margin: 0; }
.info-card p strong { color: var(--c-accent, #00c8ff); }

/* Progress card */
.progress-card {
  background: var(--c-surface, #161b22);
  border: 1px solid var(--c-border, rgba(255,255,255,0.06));
  border-radius: 12px; padding: 18px;
  display: flex; flex-direction: column; gap: 10px;
}
.progress-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.07em; color: var(--c-muted, #7d8590); margin: 0; }
.progress-bar-wrap {
  height: 6px; border-radius: 20px;
  background: var(--c-border, rgba(255,255,255,0.08));
  overflow: hidden;
}
.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #00c8ff, #0a84ff);
  border-radius: 20px;
  transition: width 0.4s cubic-bezier(0.4,0,0.2,1);
}
.progress-pct { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; color: var(--c-accent, #00c8ff); }

/* ─── Toast ──────────────────────── */
.toast {
  position: fixed; bottom: 28px; right: 28px;
  padding: 12px 20px; border-radius: 10px;
  font-size: 13px; font-weight: 500; color: white;
  z-index: 2000; box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}
.toast.success { background: #1a7f37; border: 1px solid rgba(63,185,80,0.3); }
.toast.error   { background: #b91c1c; border: 1px solid rgba(248,81,73,0.3); }

/* ─── Transitions ────────────────── */
.fade-enter-active, .fade-leave-active { transition: all 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-6px); }

.err-enter-active, .err-leave-active { transition: all 0.2s ease; }
.err-enter-from, .err-leave-to { opacity: 0; transform: translateY(-4px); }

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>