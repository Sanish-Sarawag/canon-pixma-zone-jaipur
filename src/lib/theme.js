// ============================================================================
// Global Theme Controller — Default Original Light + Canon Red Theme
// Boots in the original Light + Canon Red theme on every fresh load.
// Changes apply live across the entire website when the user clicks any
// 3D CMYK ink bottle (or the Dark/Light toggle button).
// ============================================================================
import { useSyncExternalStore } from 'react'

export const INK_THEMES = {
  red: { label: 'Canon Red', hex: '#e11d2e' },
  C: { label: 'Cyan', hex: '#00b8e1' },
  M: { label: 'Magenta', hex: '#ee0084' },
  Y: { label: 'Yellow', hex: '#e6a800' },
  K: { label: 'Black', hex: '#232326' },
}

const state = {
  mode: 'light',
  ink: 'red',
  toast: null,
}

let toastTimer = 0
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

function applyToDom() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-mode', state.mode)
  root.setAttribute('data-ink', state.ink)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', state.mode === 'dark' ? '#0c0d10' : '#f6f5f2')
}

export function initTheme() {
  if (typeof window === 'undefined') return
  // Always start on the original default theme and clear any old stored overrides
  state.mode = 'light'
  state.ink = 'red'
  try {
    localStorage.removeItem('cpz_mode')
    localStorage.removeItem('cpz_ink')
  } catch {
    /* private mode */
  }
  applyToDom()
}

function showToast(msg) {
  state.toast = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    state.toast = null
    emit()
  }, 2000)
}

export function setThemeMode(mode) {
  const next = mode === 'dark' ? 'dark' : 'light'
  state.mode = next
  applyToDom()
  showToast(next === 'dark' ? 'Dark studio mode on' : 'Light studio mode on')
  emit()
}

export function toggleThemeMode() {
  setThemeMode(state.mode === 'dark' ? 'light' : 'dark')
}

export function setInkTheme(ink, notify = true) {
  const next = INK_THEMES[ink] ? ink : 'red'
  state.ink = next
  applyToDom()
  if (notify) {
    showToast(`${INK_THEMES[next].label} theme applied`)
  }
  emit()
}

initTheme()

export function useTheme() {
  const mode = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state.mode,
    () => 'light'
  )
  const ink = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state.ink,
    () => 'red'
  )
  const toast = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state.toast,
    () => null
  )
  return { mode, ink, toast, toggleMode: toggleThemeMode, setInk: setInkTheme }
}
