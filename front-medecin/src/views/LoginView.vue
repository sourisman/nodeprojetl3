<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const password = ref('')
const error = ref(false)
const loading = ref(false)
const showPassword = ref(false)

const handleLogin = async () => {
  error.value = false
  loading.value = true
  await new Promise(r => setTimeout(r, 700)) // subtle loading feel
  if (username.value === 'jessy' && password.value === 'mel2026') {
    localStorage.setItem('isAuthenticated', 'true')
    router.push('/home')
  } else {
    error.value = true
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">

    <!-- Background grid decoration -->
    <div class="bg-grid"></div>
    <div class="bg-glow"></div>

    <div class="login-wrap">

      <!-- Left panel -->
      <div class="panel-left">
        <div class="panel-brand">
          <div class="brand-icon">✚</div>
          <span class="brand-label">HOPITALY BE</span>
        </div>
        <h1 class="panel-headline">Gestion<br>médicale<br><em>simplifiée.</em></h1>
        <p class="panel-desc">Plateforme de suivi des patients, bilans et enregistrements pour Med.</p>
        <div class="panel-stats">
          <div class="stat">
            <span class="stat-val">100%</span>
            <span class="stat-lbl">Sécurisé</span>
          </div>
          <div class="stat-sep"></div>
          <div class="stat">
            <span class="stat-val">24/7</span>
            <span class="stat-lbl">Disponible</span>
          </div>
          <div class="stat-sep"></div>
          <div class="stat">
            <span class="stat-val">Node</span>
            <span class="stat-lbl">Responsable</span>
          </div>
        </div>
      </div>

      <!-- Right panel — form -->
      <div class="panel-right">
        <div class="login-card">
          <div class="card-header">
            <div class="card-logo">✚</div>
            <h2 class="card-title">ARATO MED</h2>
            <p class="card-sub">Connectez-vous à votre espace</p>
          </div>

          <form @submit.prevent="handleLogin" class="form" novalidate>

            <div class="field" :class="{ 'has-error': error }">
              <label>Identifiant</label>
              <div class="input-wrap">
                <span class="input-icon">◈</span>
                <input
                  v-model="username"
                  type="text"
                  placeholder="Admin mel"
                  autocomplete="username"
                  required
                />
              </div>
            </div>

            <div class="field" :class="{ 'has-error': error }">
              <label>Mot de passe</label>
              <div class="input-wrap">
                <span class="input-icon">🔑</span>
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  required
                />
                <button type="button" class="toggle-pw" @click="showPassword = !showPassword">
                  {{ showPassword ? '🙈' : '👁' }}
                </button>
              </div>
            </div>

            <Transition name="shake">
              <div v-if="error" class="error-box">
                <span>⚠</span> Identifiant ou mot de passe incorrect
              </div>
            </Transition>

            <button type="submit" class="btn-submit" :class="{ loading }">
              <span v-if="!loading">S'identifier →</span>
              <span v-else class="spinner"></span>
            </button>

          </form>

          <p class="card-footer">Arato Med · Système sécurisé · v2.0</p>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap');

/* ─── Page ─────────────────────────── */
.login-page {
  min-height: 100vh;
  background: #0d1117;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'DM Sans', sans-serif;
  position: relative;
  overflow: hidden;
  padding: 20px;
}

/* Background decoration */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
}
.bg-glow {
  position: absolute;
  top: -200px; left: -200px;
  width: 600px; height: 600px;
  background: radial-gradient(circle, rgba(0,200,255,0.06) 0%, transparent 70%);
  pointer-events: none;
}

/* ─── Wrap ─────────────────────────── */
.login-wrap {
  position: relative;
  display: flex;
  width: 100%;
  max-width: 900px;
  min-height: 520px;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,0.07);
  box-shadow: 0 40px 80px rgba(0,0,0,0.5);
}

/* ─── Left Panel ───────────────────── */
.panel-left {
  flex: 1;
  background: linear-gradient(145deg, #161b22 0%, #0d1117 100%);
  padding: 52px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-right: 1px solid rgba(255,255,255,0.06);
  position: relative;
}

.panel-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 48px;
}
.brand-icon {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #00c8ff, #0a84ff);
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; color: white;
  box-shadow: 0 0 16px rgba(0,200,255,0.3);
}
.brand-label {
  font-family: 'Syne', sans-serif;
  font-size: 12px;
  letter-spacing: 0.15em;
  color: rgba(255,255,255,0.4);
  font-weight: 700;
}

.panel-headline {
  font-family: 'Syne', sans-serif;
  font-size: 40px;
  font-weight: 800;
  color: #e6edf3;
  line-height: 1.1;
  margin-bottom: 20px;
}
.panel-headline em {
  font-style: normal;
  background: linear-gradient(90deg, #00c8ff, #0a84ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.panel-desc {
  font-size: 13px;
  color: #7d8590;
  line-height: 1.6;
  margin-bottom: 40px;
  max-width: 280px;
}

.panel-stats {
  display: flex;
  align-items: center;
  gap: 20px;
}
.stat { display: flex; flex-direction: column; gap: 2px; }
.stat-val {
  font-family: 'Syne', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #00c8ff;
}
.stat-lbl { font-size: 10px; color: #7d8590; letter-spacing: 0.05em; }
.stat-sep {
  width: 1px; height: 36px;
  background: rgba(255,255,255,0.08);
}

/* ─── Right Panel ──────────────────── */
.panel-right {
  width: 380px;
  background: #161b22;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 36px;
  flex-shrink: 0;
}

/* ─── Card ─────────────────────────── */
.login-card {
  width: 100%;
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
}
.card-logo {
  width: 46px; height: 46px;
  border-radius: 12px;
  background: linear-gradient(135deg, #00c8ff, #0a84ff);
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; color: white;
  margin: 0 auto 16px;
  box-shadow: 0 0 24px rgba(0,200,255,0.25);
}
.card-title {
  font-family: 'Syne', sans-serif;
  font-size: 20px;
  font-weight: 800;
  color: #e6edf3;
  letter-spacing: 0.08em;
  margin-bottom: 6px;
}
.card-sub {
  font-size: 12px;
  color: #7d8590;
}

/* ─── Form ─────────────────────────── */
.form { display: flex; flex-direction: column; gap: 16px; }

.field { display: flex; flex-direction: column; gap: 6px; }
label {
  font-size: 11px;
  font-weight: 600;
  color: #7d8590;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.input-icon {
  position: absolute;
  left: 12px;
  font-size: 13px;
  color: #7d8590;
  pointer-events: none;
}
.input-wrap input {
  width: 100%;
  padding: 11px 40px 11px 36px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px;
  color: #e6edf3;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input-wrap input::placeholder { color: rgba(255,255,255,0.2); }
.input-wrap input:focus {
  border-color: rgba(0,200,255,0.4);
  box-shadow: 0 0 0 3px rgba(0,200,255,0.08);
  background: rgba(0,200,255,0.03);
}
.field.has-error .input-wrap input {
  border-color: rgba(248,81,73,0.5);
}

.toggle-pw {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  color: #7d8590;
  padding: 4px;
  transition: color 0.2s;
}
.toggle-pw:hover { color: #e6edf3; }

/* Error */
.error-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(248,81,73,0.08);
  border: 1px solid rgba(248,81,73,0.2);
  border-radius: 8px;
  font-size: 12px;
  color: #f85149;
}

/* Submit */
.btn-submit {
  width: 100%;
  padding: 13px;
  background: linear-gradient(135deg, #00c8ff, #0a84ff);
  border: none;
  border-radius: 10px;
  color: white;
  font-family: 'Syne', sans-serif;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 4px 20px rgba(0,200,255,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  margin-top: 4px;
}
.btn-submit:hover {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 6px 28px rgba(0,200,255,0.35);
}
.btn-submit:active { transform: translateY(0); }
.btn-submit.loading { opacity: 0.7; cursor: not-allowed; }

.spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Footer */
.card-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 10px;
  color: rgba(255,255,255,0.15);
  letter-spacing: 0.05em;
}

/* ─── Transitions ──────────────────── */
.shake-enter-active { animation: shake 0.4s ease; }
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%       { transform: translateX(-6px); }
  40%       { transform: translateX(6px); }
  60%       { transform: translateX(-4px); }
  80%       { transform: translateX(4px); }
}

/* ─── Responsive ───────────────────── */
@media (max-width: 700px) {
  .login-wrap { flex-direction: column; }
  .panel-left { display: none; }
  .panel-right { width: 100%; }
}
</style>