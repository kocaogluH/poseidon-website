import type { PhotoItem } from '../types/ekspertiz';

export function resolveReportPhotoUrl(photo: PhotoItem): string {
  return photo.useAnnotatedInReport && photo.annotatedDataUrl
    ? photo.annotatedDataUrl
    : photo.dataUrl;
}

export function splitPhotosForReport(photos: PhotoItem[]): {
  galleryPhotos: PhotoItem[];
  documentPhotos: PhotoItem[];
} {
  const documentPhotos: PhotoItem[] = [];
  const galleryPhotos: PhotoItem[] = [];

  for (const p of photos) {
    if (p.category === 'Belge' && (p.includeAsDocumentPage ?? true)) {
      documentPhotos.push(p);
    } else {
      galleryPhotos.push(p);
    }
  }

  return { galleryPhotos, documentPhotos };
}

/**
 * Splits gallery photos into pages of up to 6 items each.
 */
export function chunkPhotosForPages(photos: PhotoItem[], perPage = 6): PhotoItem[][] {
  const pages: PhotoItem[][] = [];
  for (let i = 0; i < photos.length; i += perPage) {
    pages.push(photos.slice(i, i + perPage));
  }
  return pages;
}

/**
 * Returns grid layout metadata for 1, 2, 4 (3-4), or 6 (5-6) photos per page.
 */
export function getPhotoGridLayout(count: number): {
  gridClass: string;
  imageHeightClass: string;
  modeLabel: string;
} {
  if (count <= 1) {
    return {
      gridClass: 'grid-cols-1',
      imageHeightClass: 'h-[190mm]',
      modeLabel: '1’li Düzen',
    };
  }
  if (count === 2) {
    return {
      gridClass: 'grid-cols-2',
      imageHeightClass: 'h-[180mm]',
      modeLabel: '2’li Düzen',
    };
  }
  if (count <= 4) {
    return {
      gridClass: 'grid-cols-2',
      imageHeightClass: 'h-[86mm]',
      modeLabel: '4’lü Düzen',
    };
  }
  return {
    gridClass: 'grid-cols-2 sm:grid-cols-3',
    imageHeightClass: 'h-[76mm]',
    modeLabel: '6’lı Düzen',
  };
}
