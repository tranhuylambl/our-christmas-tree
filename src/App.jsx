import { Component, lazy, Suspense, useEffect, useState } from 'react';
import {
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

function PhotoModal({ memory, onClose }) {
  if (!memory) return null;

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
        aria-label="A favorite memory"
      >
        <button
          className="icon-button modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close memory"
        >
          <X size={18} />
        </button>
        <img src={memory.src} alt={memory.title || 'A favorite memory together'} />
        <div className="memory-caption">
          <Heart size={15} fill="currentColor" />
          <div>
            <h2>{memory.title || 'One of my favorite moments'}</h2>
            <p>{memory.message || 'A little moment I want to keep forever.'}</p>
          </div>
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
      </footer>

      <PhotoModal
        memory={selectedMemory}
        onClose={() => setSelectedMemory(null)}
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
