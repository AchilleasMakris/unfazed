/** Stops the films, or starts them again. */
export function FilmButton({ playing, onClick, label, className = '' }: { playing: boolean; onClick: () => void; label: string; className?: string }) {
  return (
    <button type="button" className={`film__button ${className}`.trim()} onClick={onClick} aria-label={`${playing ? 'Stop' : 'Play'} ${label}`}>
      <svg viewBox="0 0 12 12" width="14" height="14" fill="currentColor" aria-hidden="true"><path d={playing ? 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z' : 'M3 1.2l7.2 4.8L3 10.8z'} /></svg>
    </button>
  );
}
