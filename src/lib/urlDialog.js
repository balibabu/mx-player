import { icon } from './icons.js'

export function renderUrlDialog() {
  return `
    <div id="url-dialog" class="fixed inset-0 z-[150] hidden items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div class="bg-bg-card border border-border-default rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2">${icon('globe', 'w-5 h-5 text-accent')} Add URL Source</h3>
          <button id="url-dialog-close" class="p-2 rounded-lg text-text-muted hover:text-white hover:bg-white/10 transition cursor-pointer border-none bg-transparent">${icon('x', 'w-4 h-4')}</button>
        </div>
        <p class="text-sm text-text-muted mb-4 leading-relaxed">
          Enter the URL of a folder hosted on an HTTP server (e.g. <code class="text-accent text-xs">http://192.168.1.10:8000/videos/</code>). The server must send CORS headers — e.g. <code class="text-accent text-xs">npx http-server <folder> --cors</code> or <code class="text-accent text-xs">npx serve --cors</code>.
        </p>
        <input type="url" id="url-input" class="w-full bg-[#16202e] border border-border-default rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(0,122,255,0.35)] transition mb-4" placeholder="http://192.168.1.10:8000/videos/" />
        <div class="flex items-center justify-end gap-3">
          <button id="url-cancel-btn" class="px-4 py-2.5 rounded-xl text-sm font-semibold text-text-muted hover:text-white hover:bg-white/5 transition cursor-pointer border-none bg-transparent">Cancel</button>
          <button id="url-submit-btn" class="btn-primary text-white border-none px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer flex items-center gap-2 transition hover:-translate-y-px">
            ${icon('link', 'w-4 h-4')} Scan Folder
          </button>
        </div>
      </div>
    </div>
  `
}

export function mountUrlDialog(handlers) {
  const dialog = document.getElementById('url-dialog')
  const input = document.getElementById('url-input')
  const close = () => {
    dialog.classList.add('hidden')
    dialog.classList.remove('flex')
    input.value = ''
  }
  const open = () => {
    dialog.classList.remove('hidden')
    dialog.classList.add('flex')
    input.focus()
  }

  document.getElementById('url-dialog-close').addEventListener('click', close)
  document.getElementById('url-cancel-btn').addEventListener('click', close)
  document.getElementById('url-submit-btn').addEventListener('click', () => {
    if (input.value.trim()) handlers.onSubmit(input.value.trim())
    close()
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      handlers.onSubmit(input.value.trim())
      close()
    }
  })
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close()
  })

  return { open, close }
}
