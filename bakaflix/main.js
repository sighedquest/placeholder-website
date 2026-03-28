/* BakaFlix — Main Script */


/* HERO THUMBNAIL SLIDESHOW (Ken Burns)
   Cycles through thumbnails/1.jpg → 2.jpg → 3.jpg
   with a slow zoom-in / zoom-out alternation.
   Falls back gracefully if an image hasn't been added yet. */

const HERO_THUMBNAILS = [
  'thumbnails/1.jpg',
  'thumbnails/2.jpg',
  'thumbnails/3.jpg',
  'thumbnails/4.jpg',
];

const SLIDE_DURATION  = 5000; // ms each slide is visible
const SLIDE_FADE      = 1200; // ms crossfade (must match CSS transition)

let heroSlideIndex   = 0;
let heroSlideEls     = [];
let heroSlideTimer   = null;

function buildHeroSlides() {
  const container = document.getElementById('hero-slides');
  if (!container) return;

  HERO_THUMBNAILS.forEach((src, i) => {
    const div = document.createElement('div');
    div.className   = 'hero-slide';
    div.style.backgroundImage = `url('${src}')`;
    // Alternate zoom direction per slide for variety
    div.classList.add(i % 2 === 0 ? 'zoom-in' : 'zoom-out');
    container.appendChild(div);
    heroSlideEls.push(div);
  });

  if (heroSlideEls.length === 0) return;

  // Activate first slide immediately
  heroSlideEls[0].classList.add('active');

  // Start cycling
  heroSlideTimer = setInterval(advanceHeroSlide, SLIDE_DURATION);
}

function advanceHeroSlide() {
  const current = heroSlideEls[heroSlideIndex];
  heroSlideIndex = (heroSlideIndex + 1) % heroSlideEls.length;
  const next    = heroSlideEls[heroSlideIndex];

  // Fade in next
  next.classList.add('active');

  // Reset Ken Burns on the incoming slide
  // (clone trick: remove & re-add class to restart animation)
  next.classList.remove('zoom-in', 'zoom-out');
  void next.offsetWidth; // force reflow
  next.classList.add(heroSlideIndex % 2 === 0 ? 'zoom-in' : 'zoom-out');

  // Fade out current after crossfade completes
  setTimeout(() => current.classList.remove('active'), SLIDE_FADE);
}

buildHeroSlides();


/* CUSTOM VIDEO PLAYER */

const video       = document.getElementById('modal-video');
const modalBox    = document.getElementById('modal-box');
const progressBar = document.getElementById('player-progress');
const progressFill= document.getElementById('player-progress-fill');
const progressThumb=document.getElementById('player-progress-thumb');
const timeDisplay = document.getElementById('player-time');
const volumeSlider= document.getElementById('player-volume');
const iconPlay    = document.querySelector('.icon-play');
const iconPause   = document.querySelector('.icon-pause');
const iconFsExpand= document.querySelector('.icon-fs-expand');
const iconFsShrink= document.querySelector('.icon-fs-shrink');
const volWaves    = document.querySelector('.vol-waves');

/* ── Helpers ── */

function formatTime(s) {
  if (isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = String(Math.floor(s % 60)).padStart(2, '0');
  return `${m}:${sec}`;
}

function syncPlayIcons() {
  const playing = !video.paused;
  iconPlay.style.display  = playing ? 'none' : 'block';
  iconPause.style.display = playing ? 'block' : 'none';
  modalBox.classList.toggle('paused', !playing);
}

function syncProgress() {
  if (!video.duration) return;
  const pct = (video.currentTime / video.duration) * 100;
  progressFill.style.width       = pct + '%';
  progressThumb.style.left       = pct + '%';
  timeDisplay.textContent        =
    `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
}

/* ── Controls ── */

function playerTogglePlay() {
  if (video.paused) {
    video.play();
  } else {
    video.pause();
  }
}

function playerToggleMute() {
  video.muted = !video.muted;
  volumeSlider.value = video.muted ? 0 : video.volume;
  // Show/hide wave lines on the volume icon
  if (volWaves) volWaves.style.display = video.muted ? 'none' : '';
}

function playerSetVolume(val) {
  video.volume = val;
  video.muted  = (val == 0);
  if (volWaves) volWaves.style.display = (val == 0) ? 'none' : '';
}

function playerToggleFullscreen() {
  const box = document.getElementById('modal-box');

  if (document.fullscreenElement || document.webkitFullscreenElement) {
    // Exit fullscreen — standard or webkit
    (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
    return;
  }

  // iOS Safari: only the <video> element itself can go fullscreen
  if (video.webkitEnterFullscreen) {
    video.webkitEnterFullscreen();
    return;
  }

  // Standard (Android Chrome, desktop)
  const target = box.requestFullscreen ? box : video;
  (target.requestFullscreen || target.webkitRequestFullscreen || (() => {})).call(target);
}

/* ── Progress bar scrubbing ── */

let isScrubbing = false;

function scrubTo(e) {
  const rect = progressBar.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  video.currentTime = pct * video.duration;
}

progressBar.addEventListener('mousedown', e => {
  isScrubbing = true;
  scrubTo(e);
});
document.addEventListener('mousemove', e => { if (isScrubbing) scrubTo(e); });
document.addEventListener('mouseup',   () => { isScrubbing = false; });

progressBar.addEventListener('touchstart', e => {
  isScrubbing = true;
  scrubTo(e.touches[0]);
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (isScrubbing) scrubTo(e.touches[0]);
}, { passive: true });
document.addEventListener('touchend', () => { isScrubbing = false; });

/* ── Video events ── */

video.addEventListener('play',       syncPlayIcons);
video.addEventListener('pause',      syncPlayIcons);
video.addEventListener('timeupdate', syncProgress);
video.addEventListener('loadedmetadata', syncProgress);

// Click on video itself toggles play/pause
video.addEventListener('click', playerTogglePlay);

// Fullscreen icon swap — listen for both standard and webkit events
function onFullscreenChange() {
  const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
  iconFsExpand.style.display = isFs ? 'none'  : 'block';
  iconFsShrink.style.display = isFs ? 'block' : 'none';
}
document.addEventListener('fullscreenchange',       onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);

/* ── Keyboard shortcuts (while modal is open) ── */

document.addEventListener('keydown', e => {
  const modal = document.getElementById('modal');
  if (!modal.classList.contains('open')) return;

  if (e.key === 'Escape')       { closeModal(); return; }
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playerTogglePlay(); }
  if (e.key === 'ArrowRight')   { e.preventDefault(); video.currentTime += 10; }
  if (e.key === 'ArrowLeft')    { e.preventDefault(); video.currentTime -= 10; }
  if (e.key === 'm')            { playerToggleMute(); }
  if (e.key === 'f')            { playerToggleFullscreen(); }
});


/* MODAL OPEN / CLOSE */

function openModal(videoSrc) {
  const modal = document.getElementById('modal');
  video.src   = videoSrc;
  video.load();
  // Small delay so the browser registers the new src before playing
  video.addEventListener('canplay', () => video.play(), { once: true });
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  syncPlayIcons();
  syncProgress();
}

function closeModal() {
  const modal = document.getElementById('modal');
  video.pause();
  video.src = '';
  modal.classList.remove('open');
  document.body.style.overflow = '';
  // Reset progress UI
  progressFill.style.width = '0%';
  progressThumb.style.left = '0%';
  timeDisplay.textContent  = '0:00 / 0:00';
  modalBox.classList.add('paused');
}

function closeModalOnBg(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}


/* DRAG-TO-SCROLL (carousel mouse drag) */

let isDragging    = false;
let dragStartX    = 0;
let dragScrollLeft = 0;

function startDrag(e, el) {
  isDragging     = true;
  dragStartX     = e.pageX - el.offsetLeft;
  dragScrollLeft = el.scrollLeft;
  el.style.cursor = 'grabbing';
}
function onDrag(e, el) {
  if (!isDragging) return;
  e.preventDefault();
  const x = e.pageX - el.offsetLeft;
  el.scrollLeft = dragScrollLeft - (x - dragStartX) * 1.4;
}
function endDrag(el) {
  isDragging      = false;
  el.style.cursor = 'grab';
}


/* CAROUSEL DOTS */

function setupDots(trackId, dotsId) {
  const track  = document.getElementById(trackId);
  const dotsEl = document.getElementById(dotsId);
  const items  = track.querySelectorAll('.carousel-item');
  if (!items.length) return;

  items.forEach((_, i) => {
    const dot     = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.onclick   = () =>
      items[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    dotsEl.appendChild(dot);
  });

  track.addEventListener('scroll', () => {
    const dots = dotsEl.querySelectorAll('.dot');
    const idx  = Math.round(track.scrollLeft / (items[0].offsetWidth + 12));
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  });
}

setupDots('hugs-track',      'hugs-dots');
setupDots('sunkissed-track', 'sunkissed-dots');
setupDots('apsara-track',    'apsara-dots');


/* Touch swipe handled natively by CSS scroll-snap — no JS needed */


/* ════════════════════════════════════════════════════════════
   EXIF ORIENTATION FIX
   Reads the EXIF rotation tag from each carousel photo and
   applies a CSS transform to correct sideways/flipped images.
   Needed because iOS saves portrait photos with EXIF rotation
   rather than rotating the actual pixels, and not all browsers
   honour the CSS image-orientation property reliably.
   ════════════════════════════════════════════════════════════ */

function getExifOrientation(buffer) {
  const view = new DataView(buffer);
  if (view.getUint16(0, false) !== 0xFFD8) return null; // not JPEG

  let offset = 2;
  while (offset < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xFFE1) {                          // APP1 marker
      if (view.getUint32(offset + 2, false) !== 0x45786966) return null; // no Exif
      const little = view.getUint16(offset + 10, false) === 0x4949;
      const ifdOffset = view.getUint32(offset + 14, little) + offset + 10;
      const entries  = view.getUint16(ifdOffset, little);
      for (let i = 0; i < entries; i++) {
        if (view.getUint16(ifdOffset + 2 + i * 12, little) === 0x0112) {
          return view.getUint16(ifdOffset + 2 + i * 12 + 8, little);
        }
      }
    } else if ((marker & 0xFF00) !== 0xFF00) break;
    else offset += view.getUint16(offset, false);
  }
  return null;
}

function orientationToTransform(orientation) {
  // EXIF orientation values → CSS transform
  switch (orientation) {
    case 2: return 'scaleX(-1)';
    case 3: return 'rotate(180deg)';
    case 4: return 'scaleX(-1) rotate(180deg)';
    case 5: return 'scaleX(-1) rotate(270deg)';
    case 6: return 'rotate(90deg)';
    case 7: return 'scaleX(-1) rotate(90deg)';
    case 8: return 'rotate(270deg)';
    default: return '';
  }
}

function fixImageOrientation(img) {
  // Only process images that are already loaded or when they load
  function process() {
    fetch(img.src)
      .then(r => r.arrayBuffer())
      .then(buf => {
        const orientation = getExifOrientation(buf);
        if (!orientation || orientation === 1) return;
        const transform = orientationToTransform(orientation);
        if (!transform) return;

        // For 90/270 rotations the width/height swap — compensate with scale
        const needsSwap = [5, 6, 7, 8].includes(orientation);
        img.style.transform = transform;
        img.style.transformOrigin = 'center center';
        if (needsSwap) {
          // Scale down to fit within the container after rotation
          img.style.width  = '100%';
          img.style.height = '100%';
          img.style.maxWidth  = 'none';
          img.style.maxHeight = 'none';
          // Use a wrapper approach: rotate the img and let object-fit do the rest
          img.style.transform = transform + ' scale(' +
            (img.offsetWidth / img.offsetHeight).toFixed(3) + ')';
        }
      })
      .catch(() => {}); // silently skip if fetch fails (e.g. CORS)
  }

  if (img.complete && img.naturalWidth) {
    process();
  } else {
    img.addEventListener('load', process, { once: true });
  }
}

// Apply to all carousel images on load
document.querySelectorAll('.carousel-item img').forEach(fixImageOrientation);
