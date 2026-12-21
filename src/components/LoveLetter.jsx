import { Heart, X } from 'lucide-react';

export default function LoveLetter({
  open,
  onClose,
  title,
  letter,
  photos = [],
}) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop letter-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="letter-composition">
        <div
          className="letter-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="letter-title"
        >
          <button
            className="icon-button modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close letter"
          >
            <X size={18} />
          </button>
          <div className="letter-sparkle" aria-hidden="true">
            <Heart size={20} fill="currentColor" />
          </div>
          <p className="eyebrow">JUST FOR YOU</p>
          <h2 id="letter-title">{title}</h2>
          <div className="letter-copy">
            {letter.split('\n\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div className="letter-signoff">
            With all my love <Heart size={13} fill="currentColor" />
          </div>
        </div>
        {photos.length > 0 && (
          <div className="letter-photo-orbit" aria-label="Ảnh kỷ niệm">
            {photos.map((photo) => (
              <figure className="letter-photo" key={photo.id}>
                <img src={photo.src} alt={photo.alt} loading="lazy" />
              </figure>
            ))}
          </div>
        )}
      </div>
      <div className="floating-hearts" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <Heart key={index} size={12 + (index % 3) * 5} fill="currentColor" />
        ))}
      </div>
    </div>
  );
}
