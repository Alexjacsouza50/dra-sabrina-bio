const reelList = document.querySelector('#reels');
const videoNavigation = document.querySelector('.video-nav');
const motionButton = videoNavigation.querySelector('.video-motion');
const videos = [...reelList.querySelectorAll('video')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const visibleVideos = new Set();
let previewsPaused = reducedMotion.matches;

function updatePreviews() {
  const shouldPlay = !previewsPaused && !document.hidden;

  videos.forEach((video) => {
    if (shouldPlay && visibleVideos.has(video)) {
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
}

function setPreviewsPaused(paused) {
  previewsPaused = paused;
  motionButton.textContent = paused ? 'Reproduzir prévias' : 'Pausar prévias';
  motionButton.setAttribute('aria-pressed', String(paused));
  updatePreviews();
}

videoNavigation.hidden = false;
videoNavigation.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-scroll]');
  if (!button) return;

  const reel = reelList.firstElementChild;
  const gap = parseFloat(getComputedStyle(reelList).columnGap);
  reelList.scrollBy({
    left: Number(button.dataset.scroll) * (reel.offsetWidth + gap),
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  });
});

if ('IntersectionObserver' in window) {
  const visibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, intersectionRatio }) => {
      if (intersectionRatio >= 0.65) {
        visibleVideos.add(target);
      } else {
        visibleVideos.delete(target);
      }
    });
    updatePreviews();
  }, { threshold: 0.65 });

  videos.forEach((video) => visibilityObserver.observe(video));
  motionButton.addEventListener('click', () => setPreviewsPaused(!previewsPaused));
  reducedMotion.addEventListener('change', (event) => setPreviewsPaused(event.matches));
  document.addEventListener('visibilitychange', updatePreviews);
  setPreviewsPaused(previewsPaused);
} else {
  motionButton.hidden = true;
}
