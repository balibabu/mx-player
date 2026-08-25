import { icon } from './icons.js'
import { formatTime, truncateMiddle, escapeHtml } from './format.js'
import { getFolders } from './state.js'

export function createVideoCard(v) {
  const displayTitle = truncateMiddle(v.name, 52)
  return `
    <div class="video-card group bg-bg-card border border-border-default rounded-xl overflow-hidden cursor-pointer flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50 hover:border-[#2f435f]" data-video-id="${v.id}">
      <div class="relative w-full aspect-video bg-[#090d13] grid place-items-center overflow-hidden">
        <span class="badge-tag absolute top-2 left-2 bg-accent/85 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase text-white">${escapeHtml(v.ext)}</span>
        <span class="default-thumb text-[#344862]/70 grid place-items-center placeholder-icon" data-id="${v.id}">${icon('film', 'w-10 h-10')}</span>
        <img data-thumb="${v.id}" src="${v.thumbnail || ''}" alt="" class="w-full h-full object-cover ${v.thumbnail ? '' : 'hidden'}" />
        <span class="duration-badge absolute bottom-2 right-2 bg-black/75 backdrop-blur px-1.5 py-0.5 rounded text-[11px] font-semibold text-white tracking-wide ${v.duration ? '' : 'hidden'}" data-dur="${v.id}">${v.duration ? formatTime(v.duration) : ''}</span>
      </div>
      <div class="p-3 flex flex-col gap-1">
        <div class="text-sm font-semibold leading-snug text-text-main min-h-[2.6em] line-clamp-2 break-words" title="${escapeHtml(v.name)}">${escapeHtml(displayTitle)}</div>
        <div class="text-xs text-text-muted flex items-center justify-between mt-1">
          <span>${v.size}</span>
          <span class="truncate max-w-[50%]" title="${escapeHtml(v.folder)}">${escapeHtml(v.folder)}</span>
        </div>
      </div>
    </div>
  `
}

export function renderLibrary(container, { onOpenVideo, onOpenFolder, onRemoveFolder }) {
  const folders = getFolders()
  let html = `<div class="grid gap-5" style="grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));">`
  for (const [folderName, vids] of folders) {
    const removable = vids.some((v) => v.sourceId != null)
    html += `
      <div class="folder-card group bg-bg-card border border-border-default rounded-xl px-5 py-4 flex items-center gap-4 cursor-pointer transition-all duration-200 hover:bg-bg-card-hover hover:border-[#2b3b52] hover:-translate-y-0.5" data-folder="${escapeHtml(folderName)}">
        <div class="w-12 h-12 rounded-xl bg-[#1a2a3e] grid place-items-center text-[#298cff] shrink-0">
          ${icon('folder', 'w-6 h-6')}
        </div>
        <div class="min-w-0 flex-1">
          <h4 class="text-[15px] font-semibold text-white truncate">${escapeHtml(folderName)}</h4>
          <span class="text-xs text-text-muted">${vids.length} Video${vids.length > 1 ? 's' : ''}</span>
        </div>
        ${removable ? `<button class="remove-folder-btn opacity-0 group-hover:opacity-100 p-2 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition shrink-0" data-folder="${escapeHtml(folderName)}" title="Remove folder">${icon('trash', 'w-4 h-4')}</button>` : ''}
      </div>
    `
  }
  html += '</div>'
  container.innerHTML = html

  container.querySelectorAll('.video-card').forEach((el) => {
    el.addEventListener('click', () => onOpenVideo(Number(el.dataset.videoId)))
  })
  container.querySelectorAll('.folder-card').forEach((el) => {
    el.addEventListener('click', () => onOpenFolder(el.dataset.folder))
  })
  container.querySelectorAll('.remove-folder-btn').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation()
      onRemoveFolder(el.dataset.folder)
    })
  })
}

export function renderFolderDetail(container, folderName, videos, { onOpenVideo, onBack }) {
  let html = `
    <div class="flex items-center gap-3 mb-5 text-[15px]">
      <button class="back-btn flex items-center gap-2 bg-[#1b2636] border border-border-default text-white px-3.5 py-1.5 rounded-2xl text-[13px] cursor-pointer hover:bg-[#253347] transition">
        ${icon('arrowLeft', 'w-3.5 h-3.5')} Back to Folders
      </button>
      <span class="font-bold text-white">${escapeHtml(folderName)}</span>
      <span class="text-text-muted text-[13px]">(${videos.length} videos)</span>
    </div>
    <div class="grid gap-5" style="grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));">
  `
  for (const v of videos) html += createVideoCard(v)
  html += '</div>'
  container.innerHTML = html

  container.querySelectorAll('.video-card').forEach((el) => {
    el.addEventListener('click', () => onOpenVideo(Number(el.dataset.videoId)))
  })
  container.querySelector('.back-btn').addEventListener('click', onBack)
}

export function renderVideoGrid(container, videos, heading, { onOpenVideo }) {
  let html = `<h3 class="mb-4 text-base font-semibold text-white">${escapeHtml(heading)}</h3>`
  html += `<div class="grid gap-5" style="grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));">`
  for (const v of videos) html += createVideoCard(v)
  html += '</div>'
  container.innerHTML = html

  container.querySelectorAll('.video-card').forEach((el) => {
    el.addEventListener('click', () => onOpenVideo(Number(el.dataset.videoId)))
  })
}

export function updateCardMedia(v) {
  const thumbImg = document.querySelector(`[data-thumb="${v.id}"]`)
  const placeholder = document.querySelector(`[data-id="${v.id}"].placeholder-icon`)
  const durBadge = document.querySelector(`[data-dur="${v.id}"]`)
  if (thumbImg && v.thumbnail) {
    thumbImg.src = v.thumbnail
    thumbImg.classList.remove('hidden')
    if (placeholder) placeholder.style.display = 'none'
  }
  if (durBadge && v.duration) {
    durBadge.textContent = formatTime(v.duration)
    durBadge.classList.remove('hidden')
  }
}
