import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  LoaderCircle,
  Maximize,
  Minimize,
  Sparkles,
  X,
} from 'lucide-react';
import { gsap } from 'gsap';
import useEmblaCarousel from 'embla-carousel-react';
import LoveLetter from './components/LoveLetter.jsx';
import MusicPlayer from './components/MusicPlayer.jsx';
import { siteConfig } from './data/config.js';
import { letterPhotos } from './data/letterPhotos.js';
import { memories as initialMemories } from './data/memories.js';

const ChristmasScene = lazy(() => import('./components/ChristmasScene.jsx'));
const photoCarouselOptions = { align: 'center', duration: 30, loop: true };

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('The 3D Christmas scene could not be rendered:', error);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function SceneLoader() {
  return (
    <div className="scene-loader" role="status">
      <LoaderCircle className="loader-icon" size={24} />
      <span>Gathering a little Christmas magic…</span>
    </div>
  );
}

function PhotoModal({ memory, memories, onClose, onMemoryChange }) {
  const dialogRef = useRef(null);
  const [emblaRef, emblaApi] = useEmblaCarousel(photoCarouselOptions);
  const currentIndex = memory
    ? memories.findIndex(({ id }) => id === memory.id)
    : -1;
  const previousIndex =
    (currentIndex - 1 + memories.length) % memories.length;
  const nextIndex = (currentIndex + 1) % memories.length;

  useEffect(() => {
    if (memory) dialogRef.current?.focus();
  }, [memory?.id]);

  useEffect(() => {
    if (!emblaApi) return undefined;

    function syncSelectedMemory() {
      const selectedMemory = memories[emblaApi.selectedScrollSnap()];
      if (selectedMemory) onMemoryChange(selectedMemory);
    }

    emblaApi.on('select', syncSelectedMemory);
    return () => emblaApi.off('select', syncSelectedMemory);
  }, [emblaApi, memories, onMemoryChange]);

  useEffect(() => {
    if (
      emblaApi &&
      currentIndex >= 0 &&
      emblaApi.selectedScrollSnap() !== currentIndex
    ) {
      emblaApi.scrollTo(currentIndex, true);
    }
  }, [emblaApi, currentIndex]);

  if (!memory) return null;

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      onClose();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      emblaApi?.scrollPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      emblaApi?.scrollNext();
    }
  }

  return (
    <div
      className="modal-backdrop photo-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="memory-card"
        role="dialog"
        aria-modal="true"
        aria-label={`Photo ${currentIndex + 1} of ${memories.length}`}
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={handleKeyDown}
      >
        <button
          className="icon-button modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close memory"
        >
          <X size={18} />
        </button>
        <div className="memory-stage">
          {memories.length > 1 && (
            <>
              <button
                className="memory-neighbor memory-neighbor-previous"
                type="button"
                aria-label="View previous photo"
                onClick={() => emblaApi?.scrollPrev()}
              >
                <img src={memories[previousIndex].src} alt="" draggable="false" />
              </button>
              <button
                className="memory-neighbor memory-neighbor-next"
                type="button"
                aria-label="View next photo"
                onClick={() => emblaApi?.scrollNext()}
              >
                <img src={memories[nextIndex].src} alt="" draggable="false" />
              </button>
            </>
          )}
          <div
            className="memory-carousel-viewport"
            ref={emblaRef}
            role="region"
            aria-label="Photo carousel"
          >
            <div className="memory-carousel-track">
              {memories.map((item, index) => {
                const isNearCurrent =
                  index === currentIndex ||
                  index === previousIndex ||
                  index === nextIndex;
                return (
                  <div
                    className="memory-slide"
                    key={item.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Photo ${index + 1} of ${memories.length}`}
                    aria-hidden={index !== currentIndex}
                  >
                    {index === currentIndex && (
                      <img
                        className="memory-slide-backdrop"
                        src={item.src}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                      />
                    )}
                    <img
                      className="memory-slide-photo"
                      src={item.src}
                      alt={index === currentIndex ? 'A favorite memory together' : ''}
                      loading={isNearCurrent ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable="false"
                    />
                  </div>
                );
              })}
            </div>
          </div>
          {memories.length > 1 && (
            <>
              <button
                className="photo-nav photo-nav-previous"
                type="button"
                aria-label="Previous photo"
                onClick={() => emblaApi?.scrollPrev()}
              >
                <ChevronLeft size={25} />
              </button>
              <button
                className="photo-nav photo-nav-next"
                type="button"
                aria-label="Next photo"
                onClick={() => emblaApi?.scrollNext()}
              >
                <ChevronRight size={25} />
              </button>
              <span className="photo-counter" aria-live="polite">
                {currentIndex + 1} / {memories.length}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function SceneFallback() {
  return (
    <div className="scene-fallback">
      <div className="fallback-glow"><Sparkles size={25} /></div>
      <h2>A little Christmas magic</h2>
      <p>
        This browser could not start the 3D scene. Try enabling hardware
        acceleration or opening this page in a WebGL-enabled browser.
      </p>
    </div>
  );
}

function SantaMessage({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop santa-message-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="santa-message-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="santa-message-title"
      >
        <button
          className="icon-button modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close Santa's message"
        >
          <X size={18} />
        </button>
        <div className="santa-message-sparkle" aria-hidden="true">
          <Sparkles size={21} />
        </div>
        <p className="eyebrow">A MESSAGE FROM SANTA</p>
        <h2 id="santa-message-title">Santa has a special message for you!</h2>
        <p className="santa-message-copy">
          May your Christmas be filled with happiness, warmth and endless love.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [webglAvailable] = useState(canUseWebGL);
  const heroCopyRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [memoriesRevealed, setMemoriesRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [santaMessageOpen, setSantaMessageOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const context = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .fromTo(
          '.hero-eyebrow',
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.5 },
        )
        .fromTo(
          'h1',
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.75 },
          '-=0.25',
        )
        .fromTo(
          ['.hero-subtitle', '.hero-note'],
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.12 },
          '-=0.3',
        );
    }, heroCopyRef);

    return () => context.revert();
  }, []);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch (error) {
      console.error('Unable to change fullscreen mode:', error);
    }
  }

  function closeLetter() {
    setLetterOpen(false);
    window.setTimeout(() => setMemoriesRevealed(true), 100);
  }

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  return (
    <main className="christmas-page">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />
      {loading && (
        <div className="loading-screen" aria-label="Loading Christmas scene">
          <div className="loading-star"><Sparkles size={24} /></div>
          <p>Making a little magic</p>
          <span className="loading-line" />
        </div>
      )}

      <header className="topbar">
        <a className="brand" href="#" aria-label="Our Christmas Tree home">
          <span className="brand-mark"><Sparkles size={15} /></span>
          <span>OUR CHRISTMAS TREE</span>
        </a>
        <div className="topbar-actions">
          <MusicPlayer />
          <button
            className="utility-button fullscreen-button"
            type="button"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy" ref={heroCopyRef}>
          <p className="eyebrow hero-eyebrow"><span /> CHRISTMAS LOVE · 2026 <span /></p>
          <h1>{siteConfig.title}</h1>
          <p className="hero-subtitle">{siteConfig.subtitle}</p>
          <p className="hero-note">{siteConfig.signature}</p>
        </div>

        <div className="scene-wrap">
          <div className="scene-vignette" />
          {webglAvailable ? (
            <SceneErrorBoundary fallback={<SceneFallback />}>
              <Suspense fallback={<SceneLoader />}>
                <ChristmasScene
                  memories={memoriesRevealed ? initialMemories : []}
                  onPhotoSelect={setSelectedMemory}
                  onGiftOpen={() => setLetterOpen(true)}
                  onSantaClick={() => setSantaMessageOpen(true)}
                  isInteracting={isInteracting}
                  setIsInteracting={setIsInteracting}
                />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <SceneFallback />
          )}
          <div className="scene-floor" />
          <div className="tree-caption"><span /> MADE WITH LOVE <span /></div>
        </div>
      </section>

      <footer className="page-footer">
        <span>MADE FOR YOU, WITH LOVE</span>
        <span className="footer-heart"><Heart size={12} fill="currentColor" /></span>
        <span>DECEMBER 2026</span>
        <span className="footer-signature">Made by {siteConfig.creator}</span>
      </footer>

      <PhotoModal
        memory={selectedMemory}
        memories={initialMemories}
        onClose={() => setSelectedMemory(null)}
        onMemoryChange={setSelectedMemory}
      />
      <LoveLetter
        open={letterOpen}
        onClose={closeLetter}
        title={siteConfig.letterTitle}
        letter={siteConfig.letter}
        photos={letterPhotos}
      />
      <SantaMessage
        open={santaMessageOpen}
        onClose={() => setSantaMessageOpen(false)}
      />
    </main>
  );
}
