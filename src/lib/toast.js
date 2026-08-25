let container

function ensureContainer() {
  if (!container) {
    container = document.createElement('div')
    container.className = 'fixed top-20 right-6 z-[200] flex flex-col gap-2 items-end'
    document.body.appendChild(container)
  }
  return container
}

export function toast(message, type = 'info', duration = 4000) {
  const el = document.createElement('div')
  const styles = {
    info: 'bg-bg-card border-accent/50',
    error: 'bg-red-950/90 border-red-500/50',
    success: 'bg-emerald-950/90 border-emerald-500/50',
  }
  el.className = `px-4 py-3 rounded-xl border text-sm text-text-main shadow-lg max-w-sm ${styles[type] || styles.info}`
  el.textContent = message
  ensureContainer().appendChild(el)
  const timer = setTimeout(() => {
    el.style.transition = 'opacity 0.3s'
    el.style.opacity = '0'
    setTimeout(() => el.remove(), 300)
  }, duration)
  return { remove: () => { clearTimeout(timer); el.remove() } }
}
