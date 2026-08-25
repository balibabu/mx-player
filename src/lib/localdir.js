import { VALID_EXTS } from './exts.js'

export const supportsDirectoryPicker = typeof window !== 'undefined' && 'showDirectoryPicker' in window

function isVideoFile(name) {
  const ext = '.' + name.split('.').pop().toLowerCase()
  return VALID_EXTS.includes(ext)
}

async function collectFromDir(dirHandle, path, out, rootName) {
  for await (const [name, handle] of dirHandle.entries()) {
    if (name.startsWith('.')) continue
    if (handle.kind === 'file') {
      if (!isVideoFile(name)) continue
      const file = await handle.getFile()
      const folder = path.length > 0 ? path[path.length - 1] : rootName
      out.push({ file, folder, name })
    } else if (handle.kind === 'directory') {
      await collectFromDir(handle, [...path, name], out, rootName)
    }
  }
}

export async function scanDirectory(dirHandle) {
  const videos = []
  await collectFromDir(dirHandle, [], videos, dirHandle.name)
  return videos
}

export async function verifyPermission(dirHandle) {
  const opts = { mode: 'read' }
  if ((await dirHandle.queryPermission(opts)) === 'granted') return true
  if ((await dirHandle.requestPermission(opts)) === 'granted') return true
  return false
}
