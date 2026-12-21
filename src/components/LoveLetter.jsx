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
        {photos.length > 0 && (
          <section className="letter-photos" aria-label="Ảnh kỷ niệm riêng">
            <h3>Một vài khoảnh khắc của chúng mình</h3>
            <div className="letter-photo-grid" data-count={photos.length}>
              {photos.map((photo, index) => (
                <figure className="letter-photo" key={photo.id}>
                  <img src={photo.src} alt={photo.alt} loading="lazy" />
                  <figcaption>Khoảnh khắc {String(index + 1).padStart(2, '0')}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
        <div className="letter-signoff">With all my love <Heart size={13} fill="currentColor" /></div>
      </div>
      <div className="floating-hearts" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <Heart key={index} size={12 + (index % 3) * 5} fill="currentColor" />
        ))}
      </div>
    </div>
  );
}
