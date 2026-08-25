import './style.css'
import { icon } from './lib/icons.js'
import { formatFileSize, formatTime } from './lib/format.js'
import { state, addSource, removeFolder, nextId, seedIdCounter, getFolders, getPlaylist } from './lib/state.js'
import { dbPut, dbDelete, dbGetAll } from './lib/persist.js'
import { scanDirectory, verifyPermission, supportsDirectoryPicker } from './lib/localdir.js'
import { extractThumbnail } from './lib/thumbnail.js'
import { scanRemoteFolder } from './lib/remote.js'
import { VALID_EXTS } from './lib/exts.js'
import { toast } from './lib/toast.js'
import { renderLibrary, renderFolderDetail, renderVideoGrid, updateCardMedia } from './lib/library.js'
import { renderPlayerModal } from './lib/player.js'
import { renderUrlDialog, mountUrlDialog } from './lib/urlDialog.js'

const app = document.getElementById('app')

app.innerHTML = `
  <input type="file" id="folder-input" webkitdirectory directory multiple class="hidden" />
  <input type="file" id="files-input" accept="video/*,.mkv,.avi,.ts,.ogv,.flv" multiple class="hidden" />

  <header class="sticky top-0 z-50 bg-[#0f141dee] backdrop-blur-xl border-b border-border-default flex items-center justify-between px-5 md:px-7 py-3 gap-4">
    <div class="brand flex items-center gap-3 cursor-pointer select-none" id="brand">
      <div class="w-9 h-9 rounded-[10px] grid place-items-center text-white shadow-[0_4px_15px_rgba(0,122,255,0.35)]" style="background: linear-gradient(135deg, #007aff, #0044bb);">
        ${icon('play', 'w-5 h-5')}
      </div>
      <div class="brand-text text-xl font-extrabold tracking-tight">MX Player</div>
    </div>

    <div class="search-box flex-1 max-w-md relative hidden sm:block">
      <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">${icon('search', 'w-4 h-4')}</span>
      <input type="text" id="search-input" placeholder="Search videos by name..." class="w-full bg-[#16202e] border border-border-default text-white pl-11 pr-4 py-2.5 rounded-3xl text-sm outline-none transition focus:border-accent focus:shadow-[0_0_0_3px_rgba(0,122,255,0.35)]" />
    </div>

    <div class="actions flex items-center gap-3">
      <button class="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-3xl text-sm font-semibold text-text-muted border border-border-default bg-transparent cursor-pointer transition hover:text-white hover:border-[#2b3b52]" id="add-url-btn" title="Add folder from HTTP server URL">
        ${icon('globe', 'w-4 h-4')} Add URL
      </button>
      <button class="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-3xl text-sm font-semibold text-text-muted border border-border-default bg-transparent cursor-pointer transition hover:text-white hover:border-[#2b3b52]" id="add-files-btn" title="Add individual video files">
        ${icon('fileVideo', 'w-4 h-4')} Add Files
      </button>
      <button class="btn-primary text-white border-none px-5 py-2.5 rounded-3xl font-semibold text-sm cursor-pointer flex items-center gap-2 transition hover:-translate-y-px" id="add-folder-btn">
        ${icon('folderPlus', 'w-4 h-4')} Choose Folder
      </button>
    </div>
  </header>

  <div class="sub-bar flex items-center justify-between px-5 md:px-7 py-3.5 border-b border-border-default bg-bg-header hidden" id="sub-bar">
    <div class="tabs flex gap-2.5">
      <button class="tab-btn px-4 py-2 rounded-[20px] font-semibold text-sm cursor-pointer transition bg-[#1c2738] text-white" id="tab-folders">Folders</button>
      <button class="tab-btn px-4 py-2 rounded-[20px] font-semibold text-sm cursor-pointer transition bg-transparent border-none text-text-muted" id="tab-all">All Videos</button>
    </div>
    <div class="text-[13px] text-text-muted" id="stats-label">0 Videos</div>
  </div>

  <main class="flex-1 px-5 md:px-7 py-6 max-w-[1600px] w-full mx-auto">
    <div class="empty-state flex flex-col items-center justify-center min-h-[55vh] text-center gap-4" id="empty-state">
      <div class="bg-bg-card border-2 border-dashed border-[#223247] px-10 py-12 rounded-3xl max-w-md flex flex-col items-center gap-4">
        ${icon('monitorPlay', 'w-16 h-16 text-accent opacity-80')}
        <h2 class="text-[22px] font-bold">No Videos Yet</h2>
        <p class="text-sm text-text-muted leading-relaxed">Choose local folders, pick individual files, or add a URL from your HTTP server. Folders stack up — selecting another keeps the previous ones.</p>
        <div class="flex flex-wrap items-center justify-center gap-3 mt-2">
          <button class="btn-primary text-white border-none px-5 py-2.5 rounded-3xl text-sm font-semibold cursor-pointer flex items-center gap-2 transition hover:-translate-y-px" id="empty-folder-btn">
            ${icon('folderOpen', 'w-4 h-4')} Open Local Folder
          </button>
          <button class="empty-files-btn flex items-center gap-2 px-5 py-2.5 rounded-3xl text-sm font-semibold text-text-muted border border-border-default bg-transparent cursor-pointer transition hover:text-white hover:border-[#2b3b52]" id="empty-files-btn">
            ${icon('fileVideo', 'w-4 h-4')} Add Files
          </button>
          <button class="empty-url-btn flex items-center gap-2 px-5 py-2.5 rounded-3xl text-sm font-semibold text-text-muted border border-border-default bg-transparent cursor-pointer transition hover:text-white hover:border-[#2b3b52]" id="empty-url-btn">
            ${icon('globe', 'w-4 h-4')} Add URL
          </button>
        </div>
      </div>
    </div>
    <div id="content-container" class="hidden"></div>
  </main>

  ${renderPlayerModal()}
  ${renderUrlDialog()}
`

const folderInput = document.getElementById('folder-input')
const filesInput = document.getElementById('files-input')
const emptyState = document.getElementById('empty-state')
const subBar = document.getElementById('sub-bar')
const contentContainer = document.getElementById('content-container')
const statsLabel = document.getElementById('stats-label')
const searchInput = document.getElementById('search-input')
const tabFolders = document.getElementById('tab-folders')
const tabAll = document.getElementById('tab-all')
const brand = document.getElementById('brand')

const playerModal = document.getElementById('player-modal')
const videoElem = document.getElementById('main-video')
const playerOverlay = document.getElementById('player-overlay')
const playerTitle = document.getElementById('player-title')
const playIcon = document.getElementById('play-icon')
const pauseIcon = document.getElementById('pause-icon')
const volIcon = document.getElementById('vol-icon')
const volMutedIcon = document.getElementById('vol-muted-icon')
const fsOpenIcon = document.getElementById('fs-open-icon')
const fsCloseIcon = document.getElementById('fs-close-icon')
const seekbarFill = document.getElementById('seekbar-fill')
const seekbarBg = document.getElementById('seekbar-bg')
const seekbarBox = document.getElementById('seekbar-box')
const timeText = document.getElementById('time-text')
const volSlider = document.getElementById('vol-slider')
const speedBtn = document.getElementById('speed-btn')

let playlist = []
let currentPlayingIndex = -1
let currentObjectUrl = null
let hideOverlayTimeout

const speeds = [1.0, 1.25, 1.5, 2.0, 0.5]
let speedIdx = 0

function isVideoFile(name) {
  const ext = '.' + name.split('.').pop().toLowerCase()
  return VALID_EXTS.includes(ext)
}

function buildVideoEntry({ file, url, folder, name }) {
  const fileName = name || file.name
  return {
    id: nextId(),
    file: file || null,
    url: url || null,
    name: fileName,
    folder,
    ext: fileName.split('.').pop().toUpperCase(),
    size: file ? formatFileSize(file.size) : '—',
    thumbnail: null,
    duration: null,
  }
}

function addLocalSource(files, label) {
  const filtered = files.filter((f) => isVideoFile(f.name))
  if (filtered.length === 0) {
    toast('No compatible video files found.', 'error')
    return
  }

  const sourceId = nextId()
  const videos = []
  for (const file of filtered) {
    const relPath = file.webkitRelativePath || file.name
    const parts = relPath.split('/')
    const folder = parts.length > 1 ? parts[parts.length - 2] : 'General'
    videos.push({ ...buildVideoEntry({ file, folder }), sourceId })
  }

  const name = label || videos[0].folder
  const added = addSource({ id: sourceId, type: 'local', name, videos })
  if (!added) {
    toast(`"${name}" is already in your library`, 'info')
    return
  }
  afterLibraryChanged()
  generateThumbnails(videos)
  toast(`Added ${videos.length} video${videos.length > 1 ? 's' : ''} from ${name}`, 'success')
}

function addDirectorySource(dirHandle, entries) {
  const sourceId = nextId()
  const videos = entries.map((e) => ({ ...buildVideoEntry({ file: e.file, folder: e.folder }), sourceId }))
  const name = dirHandle.name
  const added = addSource({ id: sourceId, type: 'dir', name, videos, dirHandle })
  if (!added) {
    toast(`"${name}" is already in your library`, 'info')
    return
  }
  dbPut({ key: 'dir:' + sourceId, id: sourceId, kind: 'dir', handle: dirHandle, name }).catch(() => {})
  afterLibraryChanged()
  generateThumbnails(videos)
  toast(`Added ${videos.length} video${videos.length > 1 ? 's' : ''} from ${name}`, 'success')
}

async function pickDirectory() {
  if (!supportsDirectoryPicker) return false
  let dirHandle
  try {
    dirHandle = await window.showDirectoryPicker({ mode: 'read' })
  } catch {
    return true
  }
  if (!(await verifyPermission(dirHandle))) {
    toast('Permission denied for that folder.', 'error')
    return true
  }
  const entries = await scanDirectory(dirHandle)
  if (entries.length === 0) {
    toast('No compatible video files found in that folder.', 'error')
    return true
  }
  addDirectorySource(dirHandle, entries)
  return true
}

function addRemoteSource(baseUrl, folderName, remoteVideos) {
  const sourceId = nextId()
  const videos = remoteVideos.map((rv) => ({
    ...buildVideoEntry({ url: rv.url, folder: folderName, name: rv.name }),
    sourceId,
  }))
  const added = addSource({ id: sourceId, type: 'remote', name: folderName, videos })
  if (!added) {
    toast(`"${folderName}" is already in your library`, 'info')
    return
  }
  dbPut({
    key: 'url:' + sourceId,
    id: sourceId,
    kind: 'url',
    baseUrl,
    name: folderName,
    videos: remoteVideos.map((v) => ({ url: v.url, name: v.name })),
  }).catch(() => {})
  afterLibraryChanged()
  generateThumbnails(videos)
  toast(`Added ${videos.length} video${videos.length > 1 ? 's' : ''} from ${folderName}`, 'success')
}

function addFilesSource(files) {
  const filtered = files.filter((f) => isVideoFile(f.name))
  if (filtered.length === 0) {
    toast('No compatible video files found.', 'error')
    return
  }
  const sourceId = nextId()
  const videos = filtered.map((f) => ({ ...buildVideoEntry({ file: f, folder: 'Loose Files' }), sourceId }))
  const added = addSource({ id: sourceId, type: 'files', name: `Files (${new Date().toLocaleTimeString()})`, videos })
  if (!added) {
    toast('Could not add these files', 'error')
    return
  }
  afterLibraryChanged()
  generateThumbnails(videos)
  toast(`Added ${videos.length} video${videos.length > 1 ? 's' : ''}`, 'success')
}

function afterLibraryChanged() {
  const hasVideos = state.videos.length > 0
  emptyState.classList.toggle('hidden', hasVideos)
  subBar.classList.toggle('hidden', !hasVideos)
  contentContainer.classList.toggle('hidden', !hasVideos)
  if (!hasVideos) {
    contentContainer.innerHTML = ''
    return
  }
  const folderCount = getFolders().size
  statsLabel.textContent = `${state.videos.length} Video${state.videos.length > 1 ? 's' : ''} · ${folderCount} Folder${folderCount > 1 ? 's' : ''} · ${state.sources.length} Source${state.sources.length > 1 ? 's' : ''}`
  render()
}

function render() {
  const q = state.search.trim().toLowerCase()
  if (q) {
    const filtered = state.videos.filter((v) => v.name.toLowerCase().includes(q))
    renderVideoGrid(contentContainer, filtered, `Search results for "${q}" (${filtered.length})`, { onOpenVideo: openPlayer })
    return
  }
  if (state.tab === 'folders') {
    if (state.folderFilter) {
      const videos = state.videos.filter((v) => v.folder === state.folderFilter)
      renderFolderDetail(contentContainer, state.folderFilter, videos, {
        onOpenVideo: openPlayer,
        onBack: () => {
          state.folderFilter = null
          render()
        },
      })
    } else {
      renderLibrary(contentContainer, {
        onOpenVideo: openPlayer,
        onOpenFolder: (name) => {
          state.folderFilter = name
          render()
        },
        onRemoveFolder: handleRemoveFolder,
      })
    }
  } else {
    renderVideoGrid(contentContainer, state.videos, `All Videos (${state.videos.length})`, { onOpenVideo: openPlayer })
  }
}

async function handleRemoveFolder(folderName) {
  const removedIds = removeFolder(folderName)
  for (const id of removedIds) {
    try {
      await dbDelete('dir:' + id)
      await dbDelete('url:' + id)
    } catch {}
  }
  const survivors = new Set(state.sources.map((s) => s.id))
  const records = await dbGetAll().catch(() => [])
  for (const r of records) {
    if (r.kind !== 'url' || !survivors.has(r.id)) continue
    await dbPut({ ...r, videos: r.videos.filter((v) => state.videos.some((sv) => sv.url === v.url)) }).catch(() => {})
  }
  if (state.folderFilter === folderName) state.folderFilter = null
  afterLibraryChanged()
}

async function generateThumbnails(videos) {
  for (const v of videos) {
    if (v.thumbnail) continue
    const src = v.file || v.url
    if (!src) continue
    try {
      const data = await extractThumbnail(src)
      v.thumbnail = data.url
      v.duration = data.duration
      updateCardMedia(v)
    } catch {}
  }
}

function openPlayer(videoId) {
  playlist = getPlaylist()
  currentPlayingIndex = playlist.findIndex((v) => v.id === videoId)
  if (currentPlayingIndex === -1) currentPlayingIndex = 0
  if (playlist.length === 0) return
  loadAndPlay(playlist[currentPlayingIndex])
  playerModal.classList.remove('hidden')
  playerModal.classList.add('flex')
  showOverlay()
}

function loadAndPlay(v) {
  playerTitle.textContent = v.name
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl)
    currentObjectUrl = null
  }
  if (v.file) {
    currentObjectUrl = URL.createObjectURL(v.file)
    videoElem.src = currentObjectUrl
  } else {
    videoElem.src = v.url
  }
  videoElem.play().catch(() => {})
  updatePlayPauseIcons(false)
}

function closePlayer() {
  videoElem.pause()
  videoElem.removeAttribute('src')
  videoElem.load()
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl)
    currentObjectUrl = null
  }
  playerModal.classList.add('hidden')
  playerModal.classList.remove('flex')
}

function togglePlay() {
  if (videoElem.paused) videoElem.play()
  else videoElem.pause()
}

function updatePlayPauseIcons(isPaused) {
  playIcon.classList.toggle('hidden', !isPaused)
  pauseIcon.classList.toggle('hidden', isPaused)
}

function updateVolumeIcons() {
  volIcon.classList.toggle('hidden', videoElem.muted || videoElem.volume === 0)
  volMutedIcon.classList.toggle('hidden', !(videoElem.muted || videoElem.volume === 0))
}

function playNext() {
  if (playlist.length === 0) return
  currentPlayingIndex = (currentPlayingIndex + 1) % playlist.length
  loadAndPlay(playlist[currentPlayingIndex])
}

function playPrev() {
  if (playlist.length === 0) return
  currentPlayingIndex = (currentPlayingIndex - 1 + playlist.length) % playlist.length
  loadAndPlay(playlist[currentPlayingIndex])
}

function cycleSpeed() {
  speedIdx = (speedIdx + 1) % speeds.length
  const val = speeds[speedIdx]
  videoElem.playbackRate = val
  speedBtn.textContent = val.toFixed(1) + 'x'
}

async function togglePiP() {
  try {
    if (document.pictureInPictureElement) await document.exitPictureInPicture()
    else if (document.pictureInPictureEnabled) await videoElem.requestPictureInPicture()
  } catch {}
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    playerModal.requestFullscreen().catch(() => {})
  } else {
    document.exitFullscreen().catch(() => {})
  }
}

function showOverlay() {
  playerOverlay.classList.remove('opacity-0')
  clearTimeout(hideOverlayTimeout)
  hideOverlayTimeout = setTimeout(() => {
    if (!videoElem.paused) playerOverlay.classList.add('opacity-0')
  }, 3500)
}

function showGestureIndicator(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.classList.remove('hidden')
  el.classList.add('flex')
  setTimeout(() => {
    el.classList.add('hidden')
    el.classList.remove('flex')
  }, 700)
}

videoElem.addEventListener('play', () => updatePlayPauseIcons(false))
videoElem.addEventListener('pause', () => updatePlayPauseIcons(true))
videoElem.addEventListener('volumechange', updateVolumeIcons)

videoElem.addEventListener('timeupdate', () => {
  if (!isNaN(videoElem.duration)) {
    const percent = (videoElem.currentTime / videoElem.duration) * 100
    seekbarFill.style.width = percent + '%'
    timeText.textContent = `${formatTime(videoElem.currentTime)} / ${formatTime(videoElem.duration)}`
  }
})

videoElem.addEventListener('ended', playNext)

seekbarBox.addEventListener('click', (e) => {
  const rect = seekbarBox.getBoundingClientRect()
  const pos = (e.clientX - rect.left) / rect.width
  if (!isNaN(videoElem.duration)) videoElem.currentTime = pos * videoElem.duration
})

volSlider.addEventListener('input', (e) => {
  videoElem.volume = e.target.value
  videoElem.muted = e.target.value == 0
})

function toggleMute() {
  videoElem.muted = !videoElem.muted
  volSlider.value = videoElem.muted ? 0 : videoElem.volume
}

document.getElementById('player-close-btn').addEventListener('click', closePlayer)
document.getElementById('prev-btn').addEventListener('click', playPrev)
document.getElementById('play-pause-btn').addEventListener('click', togglePlay)
document.getElementById('next-btn').addEventListener('click', playNext)
document.getElementById('mute-btn').addEventListener('click', toggleMute)
speedBtn.addEventListener('click', cycleSpeed)
document.getElementById('pip-btn').addEventListener('click', togglePiP)
document.getElementById('fs-btn').addEventListener('click', toggleFullscreen)

document.addEventListener('fullscreenchange', () => {
  const fs = !!document.fullscreenElement
  fsOpenIcon.classList.toggle('hidden', fs)
  fsCloseIcon.classList.toggle('hidden', !fs)
})

playerModal.addEventListener('mousemove', showOverlay)
playerModal.addEventListener('touchstart', showOverlay)

let clickTimer = null
videoElem.addEventListener('click', () => {
  if (clickTimer) {
    clearTimeout(clickTimer)
    clickTimer = null
  } else {
    clickTimer = setTimeout(() => {
      clickTimer = null
      togglePlay()
    }, 250)
  }
})

playerModal.addEventListener('dblclick', (e) => {
  if (clickTimer) {
    clearTimeout(clickTimer)
    clickTimer = null
  }
  const width = window.innerWidth
  const clickX = e.clientX
  if (clickX < width * 0.35) {
    videoElem.currentTime = Math.max(0, videoElem.currentTime - 10)
    showGestureIndicator('seek-left')
  } else if (clickX > width * 0.65) {
    videoElem.currentTime = Math.min(videoElem.duration || 0, videoElem.currentTime + 10)
    showGestureIndicator('seek-right')
  } else {
    toggleFullscreen()
  }
})

window.addEventListener('keydown', (e) => {
  if (playerModal.classList.contains('hidden')) return
  if (e.code === 'Space') {
    e.preventDefault()
    togglePlay()
  } else if (e.code === 'ArrowRight') {
    videoElem.currentTime = Math.min(videoElem.duration || 0, videoElem.currentTime + 5)
    showGestureIndicator('seek-right')
  } else if (e.code === 'ArrowLeft') {
    videoElem.currentTime = Math.max(0, videoElem.currentTime - 5)
    showGestureIndicator('seek-left')
  } else if (e.code === 'ArrowUp') {
    e.preventDefault()
    videoElem.volume = Math.min(1, videoElem.volume + 0.1)
    volSlider.value = videoElem.volume
  } else if (e.code === 'ArrowDown') {
    e.preventDefault()
    videoElem.volume = Math.max(0, videoElem.volume - 0.1)
    volSlider.value = videoElem.volume
  } else if (e.key.toLowerCase() === 'f') {
    toggleFullscreen()
  } else if (e.key.toLowerCase() === 'm') {
    toggleMute()
  } else if (e.key.toLowerCase() === 'n') {
    playNext()
  } else if (e.key.toLowerCase() === 'p') {
    playPrev()
  } else if (e.code === 'Escape') {
    if (!document.fullscreenElement) closePlayer()
  }
  showOverlay()
})

function switchTab(tab) {
  state.tab = tab
  state.folderFilter = null
  tabFolders.classList.toggle('bg-[#1c2738]', tab === 'folders')
  tabFolders.classList.toggle('text-white', tab === 'folders')
  tabFolders.classList.toggle('text-text-muted', tab !== 'folders')
  tabAll.classList.toggle('bg-[#1c2738]', tab === 'all')
  tabAll.classList.toggle('text-white', tab === 'all')
  tabAll.classList.toggle('text-text-muted', tab !== 'all')
  render()
}

tabFolders.addEventListener('click', () => switchTab('folders'))
tabAll.addEventListener('click', () => switchTab('all'))
searchInput.addEventListener('input', () => {
  state.search = searchInput.value
  if (state.videos.length > 0) render()
})

brand.addEventListener('click', () => {
  state.folderFilter = null
  state.search = ''
  searchInput.value = ''
  switchTab('folders')
})

async function openFolderPicker(e) {
  e.preventDefault()
  const handled = await pickDirectory()
  if (!handled) folderInput.click()
}
document.getElementById('add-folder-btn').addEventListener('click', openFolderPicker)
document.getElementById('add-url-btn').addEventListener('click', () => urlDialog.open())
document.getElementById('add-files-btn').addEventListener('click', () => filesInput.click())
document.getElementById('empty-folder-btn').addEventListener('click', openFolderPicker)
document.getElementById('empty-files-btn').addEventListener('click', () => filesInput.click())
document.getElementById('empty-url-btn').addEventListener('click', () => urlDialog.open())

folderInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || [])
  if (files.length === 0) return
  const rootName = (files[0].webkitRelativePath || '').split('/')[0]
  addLocalSource(files, rootName && rootName !== files[0].name ? rootName : null)
  folderInput.value = ''
})

filesInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || [])
  if (files.length === 0) return
  addFilesSource(files)
  filesInput.value = ''
})

const urlDialog = mountUrlDialog({
  onSubmit: async (rawUrl) => {
    const loadingToast = toast(`Scanning ${rawUrl} ...`, 'info', 600000)
    try {
      const { baseUrl, folderName, videos } = await scanRemoteFolder(rawUrl)
      if (videos.length === 0) {
        toast('No videos found at that URL. Check the server allows directory listing.', 'error')
      } else {
        addRemoteSource(baseUrl, folderName, videos)
      }
    } catch (err) {
      toast('Failed to scan URL: ' + err.message, 'error')
    } finally {
      loadingToast.remove()
    }
  },
})

const pendingDirRestores = []

async function restorePersistedSources() {
  let records = []
  try {
    records = await dbGetAll()
  } catch {
    return
  }
  for (const record of records) {
    if (record.kind === 'url') {
      seedIdCounter(record.id)
      const videos = record.videos.map((rv) => ({
        ...buildVideoEntry({ url: rv.url, folder: record.name, name: rv.name }),
        sourceId: record.id,
      }))
      const added = addSource({ id: record.id, type: 'remote', name: record.name, videos })
      if (added) generateThumbnails(videos)
    } else if (record.kind === 'dir') {
      try {
        const granted = await record.handle.queryPermission({ mode: 'read' })
        if (granted !== 'granted') {
          pendingDirRestores.push(record)
          continue
        }
        const entries = await scanDirectory(record.handle)
        if (entries.length === 0) continue
        seedIdCounter(record.id)
        const videos = entries.map((e) => ({ ...buildVideoEntry({ file: e.file, folder: e.folder }), sourceId: record.id }))
        const added = addSource({ id: record.id, type: 'dir', name: record.name, videos, dirHandle: record.handle })
        if (added) generateThumbnails(videos)
      } catch {
        dbDelete(record.key).catch(() => {})
      }
    }
  }
  if (state.sources.length > 0) afterLibraryChanged()

  if (pendingDirRestores.length > 0) {
    const btn = document.createElement('button')
    btn.className = 'btn-primary text-white border-none px-5 py-2.5 rounded-3xl text-sm font-semibold cursor-pointer flex items-center gap-2 transition hover:-translate-y-px'
    btn.innerHTML = `${icon('folderOpen', 'w-4 h-4')} Reconnect ${pendingDirRestores.length} Folder${pendingDirRestores.length > 1 ? 's' : ''}`
    btn.addEventListener('click', async () => {
      btn.remove()
      for (const record of pendingDirRestores) {
        try {
          if (!(await verifyPermission(record.handle))) continue
          const entries = await scanDirectory(record.handle)
          if (entries.length === 0) continue
          seedIdCounter(record.id)
          const videos = entries.map((e) => ({ ...buildVideoEntry({ file: e.file, folder: e.folder }), sourceId: record.id }))
          const added = addSource({ id: record.id, type: 'dir', name: record.name, videos, dirHandle: record.handle })
          if (added) generateThumbnails(videos)
        } catch {}
      }
      pendingDirRestores.length = 0
      afterLibraryChanged()
    })
    emptyState.querySelector('.flex.flex-wrap').appendChild(btn)
    emptyState.classList.remove('hidden')
  }
}

restorePersistedSources()
