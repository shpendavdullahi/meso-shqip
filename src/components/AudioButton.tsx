import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useProgress } from '../context/useProgress';
import { playAudio, subscribeAudioState } from '../utils/audio';

interface AudioButtonProps {
  audioId: string;
  label?: string;
  size?: 'sm' | 'md';
}

export function AudioButton({ audioId, label, size = 'md' }: AudioButtonProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const { showToast } = useProgress();

  useEffect(() => {
    return subscribeAudioState(setPlayingId);
  }, []);

  const isPlaying = playingId === audioId;

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await playAudio(audioId);
    if (res.status === 'missing') {
      showToast(
        `Noch keine Sprachaufnahme hinterlegt (${res.expectedPath}) – nutze solange die Aussprache-Hilfe.`,
      );
    } else if (res.status === 'error') {
      showToast(`Aufnahme konnte nicht abgespielt werden (${res.expectedPath}).`);
    }
  };

  return (
    <button
      type="button"
      className={`audio-btn ${isPlaying ? 'is-playing' : ''}`}
      onClick={handleClick}
      aria-label={label ? `Aussprache anhören: ${label}` : 'Aussprache anhören'}
      title="Sprachaufnahme abspielen (falls hinterlegt)"
      style={size === 'sm' ? { minWidth: 36, minHeight: 36, padding: 6 } : undefined}
    >
      {isPlaying ? <VolumeX size={17} /> : <Volume2 size={17} />}
    </button>
  );
}
