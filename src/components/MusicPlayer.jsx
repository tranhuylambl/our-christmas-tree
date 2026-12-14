import { useEffect, useRef, useState } from 'react';
import { Music2, VolumeX } from 'lucide-react';

const musicFile = "Dangrangto - 'để dành cho em' (Visualizer).mp3";
const musicSource = `${import.meta.env.BASE_URL}music/${encodeURIComponent(musicFile)}`;

export default function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    audio.volume = 0.35;

    function handleError() {
      setPlaying(false);
      setUnavailable(true);
    }

    audio.addEventListener('error', handleError);
    audio.play()
      .then(() => {
        setPlaying(true);
        setAutoplayBlocked(false);
      })
      .catch((error) => {
        if (error.name === 'NotAllowedError') {
          setAutoplayBlocked(true);
          return;
        }

        console.error('Unable to play the Christmas song:', error);
        setUnavailable(true);
      });

    return () => audio.removeEventListener('error', handleError);
  }, []);

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio || unavailable) return;

    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }

    try {
      await audio.play();
      setPlaying(true);
      setAutoplayBlocked(false);
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        setAutoplayBlocked(true);
        return;
      }

      console.error('Unable to play the Christmas song:', error);
      setUnavailable(true);
    }
  }

  return (
    <div className="music-control">
      <audio ref={audioRef} src={musicSource} loop preload="auto" hidden />
      <button
        className={`utility-button music-button${playing ? ' is-playing' : ''}`}
        type="button"
        onClick={toggleMusic}
        aria-pressed={playing}
        aria-label={playing ? 'Pause the music' : 'Play the music'}
        disabled={unavailable}
      >
        {playing ? <Music2 size={16} /> : <VolumeX size={16} />}
        <span>
          {playing ? 'Music on' : autoplayBlocked ? 'Tap to play' : 'Play music'}
        </span>
      </button>
      {unavailable && (
        <span className="control-hint">Could not load the music file.</span>
      )}
    </div>
  );
}
