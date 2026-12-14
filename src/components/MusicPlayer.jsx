import { useEffect, useRef, useState } from 'react';
import { Music2, VolumeX } from 'lucide-react';

const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 783.99, 698.46];

export default function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const noteRef = useRef(0);

  function playNote() {
    const audio = audioRef.current;
    if (!audio || audio.state !== 'running') return;

    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const now = audio.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.value = melody[noteRef.current % melody.length];
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.035, now + 0.035);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
    oscillator.connect(envelope);
    envelope.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.78);
    noteRef.current += 1;
  }

  async function toggleMusic() {
    if (playing) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
      await audioRef.current?.suspend();
      setPlaying(false);
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setUnavailable(true);
      return;
    }

    try {
      if (!audioRef.current) audioRef.current = new AudioContextClass();
      await audioRef.current.resume();
      playNote();
      timerRef.current = window.setInterval(playNote, 850);
      setPlaying(true);
      setUnavailable(false);
    } catch (error) {
      console.error('Unable to start the Christmas chimes:', error);
      setUnavailable(true);
    }
  }

  useEffect(
    () => () => {
      window.clearInterval(timerRef.current);
      audioRef.current?.close();
    },
    [],
  );

  return (
    <div className="music-control">
      <button
        className={`utility-button music-button${playing ? ' is-playing' : ''}`}
        type="button"
        onClick={toggleMusic}
        aria-pressed={playing}
        aria-label={playing ? 'Turn off Christmas chimes' : 'Play Christmas chimes'}
      >
        {playing ? <Music2 size={16} /> : <VolumeX size={16} />}
        <span>{playing ? 'Chimes on' : 'Play the music'}</span>
      </button>
      {unavailable && <span className="control-hint">Audio is unavailable in this browser.</span>}
    </div>
  );
}
