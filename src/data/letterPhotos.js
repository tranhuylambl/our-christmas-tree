const photoFiles = import.meta.glob(
  '../assets/letter-photos/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP,avif,AVIF}',
  { eager: true, import: 'default', query: '?url' },
);

export const letterPhotos = Object.entries(photoFiles)
  .sort(([first], [second]) =>
    first.localeCompare(second, undefined, { numeric: true }),
  )
  .slice(0, 4)
  .map(([, src], index) => ({
    id: `letter-photo-${index + 1}`,
    src,
    alt: `Kỷ niệm riêng ${index + 1}`,
  }));
