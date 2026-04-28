<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { ref, computed, onMounted } from 'vue'
import { useTheme } from '@/components/useTheme'

const route = useRoute()
const isCollapsed = ref(false)
const { isDark, toggleTheme, initTheme } = useTheme()

onMounted(() => initTheme())

const navItems = [
  { to: '/home',           icon: '◈', label: 'Accueil',         sublabel: 'Bilan & Stats' },
  { to: '/enregistrement', icon: '✦', label: 'Enregistrement',  sublabel: 'Nouveau patient' },
  { to: '/liste',          icon: '▦', label: 'Tableau de Bord',  sublabel: 'Gestion patients' },
]

const currentTime = computed(() =>
  new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
)
</script>

<template>
  <div class="app-shell" :class="{ collapsed: isCollapsed }">

    <aside v-if="route.path !== '/'" class="sidebar">
      <div class="sidebar-inner">

        <!-- Brand -->
        <div class="brand">
          <div class="logo-mark"><span class="logo-cross">✚</span></div>
          <Transition name="fade">
            <div class="brand-text" v-if="!isCollapsed">
              <span class="brand-name">HOPITALY</span>
              <span class="brand-sub">BE · Arato Med</span>
            </div>
          </Transition>
        </div>

        <button class="collapse-btn" @click="isCollapsed = !isCollapsed">
          {{ isCollapsed ? '›' : '‹' }}
        </button>

        <!-- Nav -->
        <nav class="nav">
          <RouterLink v-for="item in navItems" :key="item.to" :to="item.to" class="nav-link" :title="item.label">
            <span class="nav-icon">{{ item.icon }}</span>
            <Transition name="fade">
              <div class="nav-labels" v-if="!isCollapsed">
                <span class="nav-label">{{ item.label }}</span>
                <span class="nav-sublabel">{{ item.sublabel }}</span>
              </div>
            </Transition>
            <span class="nav-pip"></span>
          </RouterLink>
        </nav>

        <div class="sidebar-divider"></div>

        <!-- Theme Toggle -->
        <button class="theme-toggle-sidebar" @click="toggleTheme" :title="isDark ? 'Mode clair' : 'Mode sombre'">
          <Transition name="flip" mode="out-in">
            <span class="theme-icon" :key="isDark ? 'sun' : 'moon'">{{ isDark ? '☀' : '🌙' }}</span>
          </Transition>
          <Transition name="fade">
            <span class="theme-label" v-if="!isCollapsed">{{ isDark ? 'Mode clair' : 'Mode sombre' }}</span>
          </Transition>
        </button>

        <!-- Status -->
        <div class="status-badge" v-if="!isCollapsed">
          <span class="status-dot"></span>
          <span class="status-text">Serveur actif</span>
        </div>

        <!-- User -->
        <div class="user-card">
          <div class="user-avatar">JS</div>
          <Transition name="fade">
            <div class="user-details" v-if="!isCollapsed">
              <span class="user-name">Admin mel</span>
              <span class="user-role">Responsable node </span>
            </div>
          </Transition>
        </div>

      </div>
    </aside>

    <main class="main" :class="{ 'full-width': route.path === '/' }">
      <header v-if="route.path !== '/'" class="topbar">
        <div class="topbar-left">
          <div class="breadcrumb">
            <span class="breadcrumb-root">Système</span>
            <span class="breadcrumb-sep">›</span>
            <span class="breadcrumb-current">Gestion Arato Med</span>
          </div>
        </div>
        <div class="topbar-right">
          <div class="topbar-time">{{ currentTime }}</div>
          <div class="topbar-pill">
            <span class="pill-dot"></span>En ligne
          </div>
          <!-- Theme toggle topbar -->
          <button class="icon-btn theme-btn" @click="toggleTheme" :title="isDark ? 'Mode clair' : 'Mode sombre'">
            <Transition name="flip" mode="out-in">
              <span :key="isDark ? 'sun' : 'moon'">{{ isDark ? '☀' : '🌙' }}</span>
            </Transition>
          </button>
          <button class="icon-btn">🔔</button>
          <button class="icon-btn">⚙</button>
        </div>
      </header>

      <div class="view-wrap"><RouterView /></div>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700;800&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* ══════════════════════════════════════
   DARK THEME
══════════════════════════════════════ */
:root, [data-theme="dark"] {
  --c-bg:           #0d1117;
  --c-surface:      #161b22;
  --c-surface2:     #1c2128;
  --c-border:       rgba(255,255,255,0.06);
  --c-border-hover: rgba(255,255,255,0.14);
  --c-text:         #e6edf3;
  --c-text-sec:     #c9d1d9;
  --c-muted:        #7d8590;
  --c-accent:       #00c8ff;
  --c-accent2:      #0a84ff;
  --c-success:      #3fb950;
  --c-danger:       #f85149;
  --c-warning:      #f0883e;
  --c-nav-hover:    rgba(255,255,255,0.04);
  --c-nav-active:   rgba(0,200,255,0.1);
  --c-input-bg:     rgba(255,255,255,0.04);
  --c-shadow:       rgba(0,0,0,0.5);
  --c-overlay:      rgba(0,0,0,0.7);
  --c-preview-bg:   rgba(0,200,255,0.06);
  --c-preview-border: rgba(0,200,255,0.15);
}

/* ══════════════════════════════════════
   LIGHT THEME
══════════════════════════════════════ */
[data-theme="light"] {
  --c-bg:           #f0f4f8;
  --c-surface:      #ffffff;
  --c-surface2:     #f8fafc;
  --c-border:       rgba(0,0,0,0.08);
  --c-border-hover: rgba(0,0,0,0.18);
  --c-text:         #1a202c;
  --c-text-sec:     #2d3748;
  --c-muted:        #718096;
  --c-accent:       #0077bb;
  --c-accent2:      #005a99;
  --c-success:      #276749;
  --c-danger:       #c53030;
  --c-warning:      #c05621;
  --c-nav-hover:    rgba(0,0,0,0.04);
  --c-nav-active:   rgba(0,119,187,0.08);
  --c-input-bg:     rgba(0,0,0,0.03);
  --c-shadow:       rgba(0,0,0,0.08);
  --c-overlay:      rgba(0,0,0,0.4);
  --c-preview-bg:   rgba(0,119,187,0.06);
  --c-preview-border: rgba(0,119,187,0.18);
}

/* ─── Global smooth transitions ──────── */
body, .sidebar, .topbar, .main,
.nav-link, .user-card, .theme-toggle-sidebar,
.icon-btn, .status-badge {
  transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease;
}

body {
  font-family: 'DM Sans', sans-serif;
  background: var(--c-bg);
  color: var(--c-text);
  min-height: 100vh;
}

/* ─── Shell ──────────────────────────── */
.app-shell { display: flex; min-height: 100vh; --sw: 260px; }
.app-shell.collapsed { --sw: 72px; }

/* ─── Sidebar ────────────────────────── */
.sidebar {
  width: var(--sw); min-height: 100vh;
  position: sticky; top: 0;
  background: var(--c-surface);
  border-right: 1px solid var(--c-border);
  transition: width 0.25s cubic-bezier(0.4,0,0.2,1), background-color 0.3s ease, border-color 0.3s ease;
  flex-shrink: 0; z-index: 100;
}
.sidebar-inner {
  display: flex; flex-direction: column; height: 100%;
  padding: 24px 14px; gap: 6px; overflow: hidden;
}

.brand { display: flex; align-items: center; gap: 12px; padding: 4px 6px 20px; white-space: nowrap; }
.logo-mark {
  width: 38px; height: 38px; border-radius: 10px;
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent2));
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 0 18px rgba(0,150,220,0.3);
}
.logo-cross { color: white; font-size: 18px; font-weight: bold; }
.brand-text { display: flex; flex-direction: column; }
.brand-name { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 14px; letter-spacing: 0.1em; color: var(--c-text); }
.brand-sub { font-size: 10px; color: var(--c-muted); margin-top: 1px; }

.collapse-btn {
  position: absolute; right: -12px; top: 68px;
  width: 24px; height: 24px; border-radius: 50%;
  background: var(--c-surface); border: 1px solid var(--c-border);
  color: var(--c-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; font-size: 14px;
  transition: all 0.25s ease; z-index: 10;
}
.collapse-btn:hover { background: var(--c-accent); color: white; border-color: var(--c-accent); }

.nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.nav-link {
  display: flex; align-items: center; gap: 12px;
  padding: 11px 12px; border-radius: 10px;
  text-decoration: none; color: var(--c-muted);
  position: relative; white-space: nowrap; overflow: hidden;
}
.nav-link:hover { background: var(--c-nav-hover); color: var(--c-text); }
.nav-link.router-link-active { background: var(--c-nav-active); color: var(--c-accent); }
.nav-icon { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; }
.nav-labels { display: flex; flex-direction: column; }
.nav-label { font-size: 13px; font-weight: 500; line-height: 1.2; }
.nav-sublabel { font-size: 10px; opacity: 0.5; margin-top: 1px; }
.nav-pip {
  position: absolute; right: 10px; width: 6px; height: 6px;
  border-radius: 50%; background: var(--c-accent); opacity: 0; transition: opacity 0.25s;
}
.nav-link.router-link-active .nav-pip { opacity: 1; }

/* Theme toggle sidebar */
.theme-toggle-sidebar {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 12px;
  background: var(--c-input-bg);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  color: var(--c-muted);
  cursor: pointer;
  font-family: 'DM Sans', sans-serif; font-size: 13px;
  white-space: nowrap; overflow: hidden; width: 100%;
}
.theme-toggle-sidebar:hover { background: var(--c-nav-hover); color: var(--c-text); border-color: var(--c-border-hover); }
.theme-icon { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; display: inline-block; }
.theme-label { font-size: 12px; }

.sidebar-divider { height: 1px; background: var(--c-border); margin: 6px 0; }

.status-badge { display: flex; align-items: center; gap: 8px; padding: 0 12px 8px; white-space: nowrap; }
.status-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--c-success); box-shadow: 0 0 8px var(--c-success);
  flex-shrink: 0; animation: pulse 2s infinite;
}
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
.status-text { font-size: 11px; color: var(--c-muted); }

.user-card {
  display: flex; align-items: center; gap: 10px; padding: 12px;
  background: var(--c-input-bg); border-radius: 10px;
  border: 1px solid var(--c-border); overflow: hidden; white-space: nowrap;
}
.user-avatar {
  width: 34px; height: 34px; border-radius: 50%;
  background: linear-gradient(135deg, #364f6b, #2c3e50);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 600; color: #e6edf3;
  flex-shrink: 0; border: 2px solid rgba(0,200,255,0.3);
}
.user-details { display: flex; flex-direction: column; }
.user-name { font-size: 12px; font-weight: 600; color: var(--c-text); }
.user-role { font-size: 10px; color: var(--c-muted); margin-top: 1px; }

/* ─── Main ───────────────────────────── */
.main { flex: 1; display: flex; flex-direction: column; background: var(--c-bg); min-width: 0; }

.topbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 28px; height: 58px;
  background: var(--c-surface); border-bottom: 1px solid var(--c-border); flex-shrink: 0;
}
.breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.breadcrumb-root { color: var(--c-muted); }
.breadcrumb-sep { color: var(--c-border); font-size: 16px; }
.breadcrumb-current { color: var(--c-text); font-weight: 500; }
.topbar-right { display: flex; align-items: center; gap: 10px; }
.topbar-time { font-family: 'Syne', sans-serif; font-size: 13px; color: var(--c-muted); letter-spacing: 0.05em; }
.topbar-pill {
  display: flex; align-items: center; gap: 6px; padding: 4px 10px;
  border-radius: 20px; background: rgba(63,185,80,0.1);
  border: 1px solid rgba(63,185,80,0.2); font-size: 11px; color: var(--c-success); font-weight: 500;
}
.pill-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--c-success); animation: pulse 2s infinite; }

.icon-btn {
  width: 32px; height: 32px; border-radius: 8px;
  background: transparent; border: 1px solid var(--c-border);
  color: var(--c-muted); cursor: pointer; font-size: 14px;
  display: flex; align-items: center; justify-content: center;
}
.icon-btn:hover { background: var(--c-nav-hover); color: var(--c-text); border-color: var(--c-border-hover); }
.theme-btn { font-size: 16px; }

.view-wrap { flex: 1; padding: 28px; overflow-y: auto; }

/* ─── Transitions ────────────────────── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.flip-enter-active, .flip-leave-active { transition: all 0.2s ease; }
.flip-enter-from { opacity: 0; transform: rotate(-90deg) scale(0.6); }
.flip-leave-to   { opacity: 0; transform: rotate(90deg) scale(0.6); }

/* ─── Scrollbar ──────────────────────── */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--c-border); border-radius: 3px; }
</style>