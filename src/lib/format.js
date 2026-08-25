export function formatFileSize(bytes) {
  if (bytes === 0 || bytes == null) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

export function formatTime(secs) {
  if (isNaN(secs) || !isFinite(secs)) return '00:00'
  const totalSeconds = Math.floor(secs)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const paddedM = String(minutes).padStart(2, '0')
  const paddedS = String(seconds).padStart(2, '0')
  if (hours > 0) return `${hours}:${paddedM}:${paddedS}`
  return `${paddedM}:${paddedS}`
}

export function truncateMiddle(str, maxLen = 52) {
  if (!str || str.length <= maxLen) return str
  const leftLen = Math.floor((maxLen - 3) * 0.62)
  const rightLen = Math.floor((maxLen - 3) * 0.38)
  return str.substring(0, leftLen).trim() + '...' + str.substring(str.length - rightLen).trim()
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#039;')
}
