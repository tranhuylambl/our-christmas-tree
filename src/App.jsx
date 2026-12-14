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
import LoveLetter from './components/LoveLetter.jsx';
import MusicPlayer from './components/MusicPlayer.jsx';
import { siteConfig } from './data/config.js';
import { memories as initialMemories } from './data/memories.js';

const ChristmasScene = lazy(() => import('./components/ChristmasScene.jsx'));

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

function PhotoModal({ memory, memories, onClose, onStep }) {
  const dialogRef = useRef(null);
  const pointerStartRef = useRef(null);

  useEffect(() => {
    if (memory) dialogRef.current?.focus();
  }, [memory?.id]);

  if (!memory) return null;

  const currentIndex = memories.findIndex(({ id }) => id === memory.id);
  const previousMemory =
    memories[(currentIndex - 1 + memories.length) % memories.length];
  const nextMemory = memories[(currentIndex + 1) % memories.length];

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      onClose();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onStep(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      onStep(1);
    }
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStartRef.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerUp(event) {
    if (pointerStartRef.current === null) return;
    const distance = event.clientX - pointerStartRef.current;
    pointerStartRef.current = null;
    if (Math.abs(distance) > 45) onStep(distance < 0 ? 1 : -1);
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
        <div
          className="memory-stage"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
          }}
        >
          {memories.length > 1 && (
            <>
              <button
                className="memory-neighbor memory-neighbor-previous"
                type="button"
                aria-label="View previous photo"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onStep(-1)}
              >
                <img src={previousMemory.src} alt="" draggable="false" />
              </button>
              <button
                className="memory-neighbor memory-neighbor-next"
                type="button"
                aria-label="View next photo"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onStep(1)}
              >
                <img src={nextMemory.src} alt="" draggable="false" />
              </button>
            </>
          )}
          <img
            className="memory-current-photo"
            src={memory.src}
            alt="A favorite memory together"
            draggable="false"
          />
          {memories.length > 1 && (
            <>
              <button
                className="photo-nav photo-nav-previous"
                type="button"
                aria-label="Previous photo"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onStep(-1)}
              >
                <ChevronLeft size={25} />
              </button>
              <button
                className="photo-nav photo-nav-next"
                type="button"
                aria-label="Next photo"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onStep(1)}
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

export default function App() {
  const [webglAvailable] = useState(canUseWebGL);
  const [isInteracting, setIsInteracting] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [memoriesRevealed, setMemoriesRevealed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  function stepPhoto(direction) {
    setSelectedMemory((current) => {
      if (!current || !initialMemories.length) return current;
      const currentIndex = initialMemories.findIndex(({ id }) => id === current.id);
      if (currentIndex < 0) return current;
      const nextIndex =
        (currentIndex + direction + initialMemories.length) %
        initialMemories.length;
      return initialMemories[nextIndex];
    });
  }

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
        <div className="hero-copy">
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
                  onGiftOpen={() => {
                    setMemoriesRevealed(true);
                    setLetterOpen(true);
                  }}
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
        onStep={stepPhoto}
      />
      <LoveLetter
        open={letterOpen}
        onClose={() => setLetterOpen(false)}
        title={siteConfig.letterTitle}
        letter={siteConfig.letter}
      />
    </main>
  );
}
