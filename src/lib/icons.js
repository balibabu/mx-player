import play from 'lucide-static/icons/play.svg?raw'
import pause from 'lucide-static/icons/pause.svg?raw'
import skipBack from 'lucide-static/icons/skip-back.svg?raw'
import skipForward from 'lucide-static/icons/skip-forward.svg?raw'
import rewind from 'lucide-static/icons/rewind.svg?raw'
import fastForward from 'lucide-static/icons/fast-forward.svg?raw'
import volume2 from 'lucide-static/icons/volume-2.svg?raw'
import volumeX from 'lucide-static/icons/volume-x.svg?raw'
import pictureInPicture2 from 'lucide-static/icons/picture-in-picture-2.svg?raw'
import maximize from 'lucide-static/icons/maximize.svg?raw'
import minimize from 'lucide-static/icons/minimize.svg?raw'
import arrowLeft from 'lucide-static/icons/arrow-left.svg?raw'
import folderIcon from 'lucide-static/icons/folder.svg?raw'
import folderOpen from 'lucide-static/icons/folder-open.svg?raw'
import folderPlus from 'lucide-static/icons/folder-plus.svg?raw'
import fileVideo from 'lucide-static/icons/file-video.svg?raw'
import film from 'lucide-static/icons/film.svg?raw'
import searchIcon from 'lucide-static/icons/search.svg?raw'
import globe from 'lucide-static/icons/globe.svg?raw'
import linkIcon from 'lucide-static/icons/link.svg?raw'
import xIcon from 'lucide-static/icons/x.svg?raw'
import trash2 from 'lucide-static/icons/trash-2.svg?raw'
import monitorPlay from 'lucide-static/icons/monitor-play.svg?raw'
import hardDrive from 'lucide-static/icons/hard-drive.svg?raw'

const svgs = {
  play,
  pause,
  skipBack,
  skipForward,
  rewind,
  fastForward,
  volume2,
  volumeX,
  pip: pictureInPicture2,
  maximize,
  minimize,
  arrowLeft,
  folder: folderIcon,
  folderOpen,
  folderPlus,
  fileVideo,
  film,
  search: searchIcon,
  globe,
  link: linkIcon,
  x: xIcon,
  trash: trash2,
  monitorPlay,
  hardDrive,
}

export function icon(name, cls = 'w-5 h-5') {
  const svg = svgs[name]
  if (!svg) return ''
  return svg.replace(/<svg[^>]*>/, (m) => m.replace(/\sclass="[^"]*"/, ` class="${cls}"`))
}
