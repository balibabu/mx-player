import { icon } from './icons.js'
import { formatTime } from './format.js'

export function renderPlayerModal() {
  return `
    <div id="player-modal" class="fixed inset-0 bg-black z-[100] hidden flex-col">
      <video id="main-video" class="w-full h-full object-contain outline-none" playsinline></video>

      <div class="gesture-indicator absolute top-1/2 -translate-y-1/2 bg-black/70 px-5 py-3.5 rounded-3xl text-sm font-semibold text-white hidden items-center gap-2 pointer-events-none" id="seek-left" style="left: 15%;">
        ${icon('rewind', 'w-5 h-5 text-white')}<span>-10s</span>
      </div>
      <div class="gesture-indicator absolute top-1/2 -translate-y-1/2 bg-black/70 px-5 py-3.5 rounded-3xl text-sm font-semibold text-white hidden items-center gap-2 pointer-events-none" id="seek-right" style="right: 15%;">
        <span>+10s</span>${icon('fastForward', 'w-5 h-5 text-white')}
      </div>

      <div class="player-overlay absolute inset-0 flex flex-col justify-between transition-opacity duration-300 pointer-events-none [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_div.pointer-events-auto]:pointer-events-auto" id="player-overlay">
        <div class="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent"></div>
        <div class="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 to-transparent"></div>
        <div class="player-top flex items-center gap-4 px-6 pt-5">
          <button class="w-10 h-10 rounded-full bg-white/15 border-none grid place-items-center cursor-pointer backdrop-blur hover:bg-white/30 transition" id="player-close-btn">
            ${icon('arrowLeft', 'w-5 h-5 text-white')}
          </button>
          <div class="text-base font-semibold text-white truncate flex-1 drop-shadow" id="player-title">Video Name</div>
        </div>

        <div class="player-bottom px-6 pb-6 pt-4 flex flex-col gap-3">
          <div class="seekbar-container pointer-events-auto w-full h-5 flex items-center cursor-pointer relative" id="seekbar-box">
            <div class="seekbar-bg w-full h-[5px] bg-white/25 rounded transition-all" id="seekbar-bg">
              <div class="h-full bg-accent rounded relative" id="seekbar-fill" style="width: 0%;"></div>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <button class="ctrl-btn p-1.5 rounded-lg text-white bg-transparent border-none cursor-pointer grid place-items-center hover:bg-white/20 transition" id="prev-btn" title="Previous (P)">${icon('skipBack', 'w-5 h-5')}</button>
              <button class="ctrl-btn p-1.5 rounded-lg text-white bg-transparent border-none cursor-pointer grid place-items-center hover:bg-white/20 transition" id="play-pause-btn" title="Play/Pause (Space)">
                <span id="play-icon">${icon('play', 'w-6 h-6')}</span>
                <span id="pause-icon" class="hidden">${icon('pause', 'w-6 h-6')}</span>
              </button>
              <button class="ctrl-btn p-1.5 rounded-lg text-white bg-transparent border-none cursor-pointer grid place-items-center hover:bg-white/20 transition" id="next-btn" title="Next (N)">${icon('skipForward', 'w-5 h-5')}</button>
              <div class="flex items-center gap-2">
                <button class="ctrl-btn p-1.5 rounded-lg text-white bg-transparent border-none cursor-pointer grid place-items-center hover:bg-white/20 transition" id="mute-btn" title="Mute (M)">
                  <span id="vol-icon">${icon('volume2', 'w-5 h-5')}</span>
                  <span id="vol-muted-icon" class="hidden">${icon('volumeX', 'w-5 h-5')}</span>
                </button>
                <input type="range" class="vol-slider w-20" id="vol-slider" min="0" max="1" step="0.05" value="1" />
              </div>
              <span class="text-[13px] text-[#cfd8dc] font-medium tabular-nums" id="time-text">00:00 / 00:00</span>
            </div>

            <div class="flex items-center gap-4">
              <button class="bg-white/15 border-none text-white text-xs font-semibold px-2 py-1 rounded-md cursor-pointer hover:bg-white/25 transition" id="speed-btn" title="Playback speed">1.0x</button>
              <button class="ctrl-btn p-1.5 rounded-lg text-white bg-transparent border-none cursor-pointer grid place-items-center hover:bg-white/20 transition" id="pip-btn" title="Picture in Picture">${icon('pip', 'w-5 h-5')}</button>
              <button class="ctrl-btn p-1.5 rounded-lg text-white bg-transparent border-none cursor-pointer grid place-items-center hover:bg-white/20 transition" id="fs-btn" title="Fullscreen (F)">
                <span id="fs-open-icon">${icon('maximize', 'w-5 h-5')}</span>
                <span id="fs-close-icon" class="hidden">${icon('minimize', 'w-5 h-5')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
}
