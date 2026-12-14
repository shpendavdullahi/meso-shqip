import availableAudioMap from 'virtual:audio-manifest';

export type AudioPlayResult =
  | { status: 'playing'; url: string }
  | { status: 'missing'; expectedPath: string }
  | { status: 'error'; expectedPath: string };

let activeAudio: HTMLAudioElement | null = null;
let activeAudioId: string | null = null;
const listeners = new Set<(playingId: string | null) => void>();

function notifyListeners() {
  for (const fn of listeners) {
    fn(activeAudioId);
  }
}

export function subscribeAudioState(listener: (playingId: string | null) => void): () => void {
  listeners.add(listener);
  listener(activeAudioId);
  return () => {
    listeners.delete(listener);
  };
}

export function stopActiveAudio() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (activeAudioId !== null) {
    activeAudioId = null;
    notifyListeners();
  }
}

function resolveAudioUrl(audioId: string): string | null {
  const relPath = availableAudioMap[audioId];
  if (!relPath) return null;
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${relPath}`;
}

export async function playAudio(audioId: string): Promise<AudioPlayResult> {
  const expectedPath = `public/audio/${audioId}.mp3`;

  if (activeAudioId === audioId) {
    stopActiveAudio();
    return { status: 'playing', url: expectedPath };
  }

  stopActiveAudio();

  const resolvedUrl = resolveAudioUrl(audioId);
  if (!resolvedUrl) {
    return { status: 'missing', expectedPath };
  }

  try {
    const audio = new Audio(resolvedUrl);
    activeAudio = audio;
    activeAudioId = audioId;
    notifyListeners();

    audio.addEventListener('ended', () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeAudioId = null;
        notifyListeners();
      }
    });

    audio.addEventListener('error', () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeAudioId = null;
        notifyListeners();
      }
    });

    await audio.play();
    return { status: 'playing', url: resolvedUrl };
  } catch {
    activeAudio = null;
    activeAudioId = null;
    notifyListeners();
    return { status: 'error', expectedPath };
  }
}
