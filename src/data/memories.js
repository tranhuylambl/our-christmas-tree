const photoFiles = [
  '2026_08_06_01_48_15_IMG_6501.JPG',
  '2026_08_16_23_34_15_IMG_6625.JPG',
  '2026_08_16_23_34_18_IMG_6629.JPG',
  '2026_08_16_23_54_25_IMG_6639.JPG',
  '2026_08_16_23_54_25_IMG_6640.JPG',
  '2026_08_18_22_52_40_IMG_6726.PNG',
  '2026_08_18_23_12_14_IMG_6730.JPEG',
  '2026_08_26_01_58_39_IMG_6960.JPEG',
  '2026_09_17_22_32_58_IMG_7781.JPG',
  '2026_09_17_22_33_19_IMG_7783.JPG',
  '2026_09_17_22_42_06_IMG_7789.JPG',
  '2026_11_11_23_17_49_IMG_9074.JPG',
  '2026_11_11_23_19_55_IMG_9075.JPG',
  '2026_11_16_21_38_40_IMG_9121.JPG',
  '2026_11_25_20_33_36_IMG_9181.JPG',
  '2026_12_10_20_33_51_IMG_9413.JPEG',
];

export const memories = photoFiles
  .sort((first, second) =>
    first.localeCompare(second, undefined, { numeric: true }),
  )
  .map((filename) => {
    const id = filename.replace(/\.[^.]+$/, '');
    const title = id
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

    return {
      id,
      src: `/photos/${encodeURIComponent(filename)}`,
      title,
      message: 'A little moment I want to keep forever.',
    };
  });
