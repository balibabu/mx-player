export function extractThumbnail(src, timeout = 5000) {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.muted = true
    v.playsInline = true

    let objectUrl = null
    let done = false

    const finish = (url, duration) => {
      if (done) return
      done = true
      clearTimeout(timer)
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      resolve({ url, duration: duration || 0 })
    }

    const timer = setTimeout(() => finish(null, 0), timeout)

    v.onloadedmetadata = () => {
      if (v.duration && isFinite(v.duration) && v.duration > 0) {
        v.currentTime = v.duration / 2
      } else {
        v.currentTime = 1
      }
    }

    v.onseeked = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 320
        canvas.height = 180
        const ctx = canvas.getContext('2d')
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
        finish(canvas.toDataURL('image/jpeg', 0.65), v.duration)
      } catch {
        finish(null, v.duration)
      }
    }

    v.onerror = () => finish(null, 0)

    if (src instanceof File || src instanceof Blob) {
      objectUrl = URL.createObjectURL(src)
      v.src = objectUrl
    } else {
      v.src = src
    }
  })
}
