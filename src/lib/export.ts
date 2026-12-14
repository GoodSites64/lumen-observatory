import { getState } from './store'

/** Downloads the complete local dataset as a JSON file. */
export function exportData(): void {
  const state = getState()
  const payload = {
    app: 'LUMEN',
    schema: 1,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    active: state.active,
    intentions: state.intentions,
    sessions: state.sessions,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `lumen-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1200)
}
