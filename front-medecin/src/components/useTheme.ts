
// src/composables/useTheme.ts
import { ref, watch, onMounted } from 'vue'

const isDark = ref(true)

export function useTheme() {
  const applyTheme = (dark: boolean) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }

  const toggleTheme = () => {
    isDark.value = !isDark.value
  }

  const initTheme = () => {
    const saved = localStorage.getItem('theme')
    if (saved) {
      isDark.value = saved === 'dark'
    } else {
      // Détection système
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    applyTheme(isDark.value)
  }

  watch(isDark, (val) => applyTheme(val))

  return { isDark, toggleTheme, initTheme }
}