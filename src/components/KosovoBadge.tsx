import { Compass } from 'lucide-react';
import { useProgress } from '../context/useProgress';

interface KosovoBadgeProps {
  text: string;
  note?: string;
  forceShow?: boolean;
}

export function KosovoBadge({ text, note, forceShow = false }: KosovoBadgeProps) {
  const { progress } = useProgress();

  if (!forceShow && !progress.preferences.showKosovoHints) {
    return null;
  }

  return (
    <div className="kosovo-box">
      <div className="kosovo-box-head">
        <span className="kosovo-label">
          <Compass size={12} aria-hidden="true" />
          Alltag (Kosovo)
        </span>
        <span className="kosovo-text">{text}</span>
      </div>
      {note && <p className="kosovo-note">{note}</p>}
    </div>
  );
}
