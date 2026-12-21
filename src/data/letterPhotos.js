const photos = [
  '2026_12_19_23_14_35_IMG_9493.JPG',
  '2026_12_19_23_14_36_IMG_9494.JPG',
  '2026_12_19_23_22_42_IMG_9504.JPG',
  '2026_12_19_23_23_01_IMG_9510.JPG',
];

export const letterPhotos = photos.map((filename, index) => ({
  id: `letter-photo-${index + 1}`,
  src: `/letter-photos/${encodeURIComponent(filename)}`,
  alt: `Kỷ niệm riêng ${index + 1}`,
}));
