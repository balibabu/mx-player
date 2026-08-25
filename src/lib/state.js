export const state = {
  videos: [],
  sources: [],
  tab: 'folders',
  folderFilter: null,
  search: '',
}

let idCounter = 0

export function nextId() {
  return ++idCounter
}

export function seedIdCounter(value) {
  idCounter = Math.max(idCounter, value)
}

export function addSource(source) {
  const dedupe = source.type === 'local' || source.type === 'remote'
  if (dedupe && state.sources.some((s) => s.type === source.type && s.name === source.name)) return null
  state.sources.push(source)
  state.videos.push(...source.videos)
  return source
}

export function removeSource(id) {
  state.sources = state.sources.filter((s) => s.id !== id)
  state.videos = state.videos.filter((v) => v.sourceId !== id)
}

export function removeFolder(folderName) {
  state.videos = state.videos.filter((v) => v.folder !== folderName)
  const removedIds = []
  for (const s of [...state.sources]) {
    s.videos = s.videos.filter((v) => v.folder !== folderName)
    if (s.videos.length === 0) {
      removedIds.push(s.id)
      state.sources = state.sources.filter((x) => x.id !== s.id)
      state.videos = state.videos.filter((v) => v.sourceId !== s.id)
    }
  }
  return removedIds
}

export function getFolders() {
  const map = new Map()
  for (const v of state.videos) {
    if (!map.has(v.folder)) map.set(v.folder, [])
    map.get(v.folder).push(v)
  }
  return map
}

export function getPlaylist() {
  if (state.search) {
    const q = state.search.toLowerCase()
    return state.videos.filter((v) => v.name.toLowerCase().includes(q))
  }
  if (state.tab === 'folders' && state.folderFilter) {
    return state.videos.filter((v) => v.folder === state.folderFilter)
  }
  return [...state.videos]
}
