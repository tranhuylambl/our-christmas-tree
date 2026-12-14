const photoFiles = import.meta.glob(
  '../assets/photos/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP,avif,AVIF}',
  { eager: true, import: 'default', query: '?url' },
);

export const memories = Object.entries(photoFiles)
  .sort(([first], [second]) => first.localeCompare(second, undefined, { numeric: true }))
  .map(([path, src]) => {
    const filename = path.split('/').pop().replace(/\.[^.]+$/, '');
    const title = filename
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

    return {
      id: filename,
      src,
      title,
      message: 'A little moment I want to keep forever.',
    };
  });
