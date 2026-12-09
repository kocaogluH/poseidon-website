import React, { useRef, useState } from 'react';
import type { PhotoCategory, PhotoItem } from '../types/ekspertiz';
import { makeDemoSvgDataUrl, SAMPLE_PHOTO_TEMPLATES } from '../data/mockReports';
import { PhotoAnnotationModal } from './PhotoAnnotationModal';
import {
  Camera,
  ImagePlus,
  PenTool,
  RotateCw,
  Sparkles,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';

interface PhotoGalleryProps {
  photos: PhotoItem[];
  onAddPhotos: (newPhotos: PhotoItem[]) => void;
  onUpdatePhoto: (id: string, patch: Partial<PhotoItem>) => void;
  onDeletePhoto: (id: string) => void;
}

const PHOTO_CATEGORIES: PhotoCategory[] = [
  'Dış görünüm',
  'Motor bölümü',
  'İç mekan',
  'Hasar/Ayrıntı',
  'Belge',
];

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  photos,
  onAddPhotos,
  onUpdatePhoto,
  onDeletePhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<PhotoCategory>('Hasar/Ayrıntı');
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoItem | null>(null);
  const [annotatingPhoto, setAnnotatingPhoto] = useState<PhotoItem | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const readers = Array.from(files).map(
      (file, idx) =>
        new Promise<PhotoItem>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const now = new Date();
            const timestamp = `${now.toLocaleDateString('tr-TR')} ${now.toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            })}`;
            resolve({
              id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              title: `${selectedCategory} #${photos.length + idx + 1}`,
              description: '',
              category: selectedCategory,
              dataUrl: String(reader.result),
              rotation: 0,
              includeAsDocumentPage: selectedCategory === 'Belge',
              timestamp,
            });
          };
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((loaded) => {
      onAddPhotos(loaded);
    });
  };

  const handleAddDemoPhoto = () => {
    const template = SAMPLE_PHOTO_TEMPLATES[photos.length % SAMPLE_PHOTO_TEMPLATES.length];
    const now = new Date();
    const timestamp = `${now.toLocaleDateString('tr-TR')} ${now.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    onAddPhotos([
      {
        id: `demo-${Date.now()}`,
        title: template.title,
        description: template.subtitle,
        category: template.category,
        dataUrl: makeDemoSvgDataUrl(template.title, template.subtitle, template.color),
        rotation: 0,
        timestamp,
      },
    ]);
  };

  const getDisplayUrl = (photo: PhotoItem) =>
    photo.useAnnotatedInReport && photo.annotatedDataUrl
      ? photo.annotatedDataUrl
      : photo.dataUrl;

  const rotatePhoto = (photo: PhotoItem) => {
    const next = (((photo.rotation ?? 0) + 90) % 360) as 0 | 90 | 180 | 270;
    onUpdatePhoto(photo.id, { rotation: next });
  };

  return (
    <div className="space-y-6">
      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? 'border-orange-500 bg-orange-50/60'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-orange-500">
          <Camera className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">
          Araç, Hasar &amp; Belge Fotoğrafları Yükle
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Fotoğrafları buraya sürükleyip bırakın veya cihazınızdan seçin (JPG, PNG, WEBP)
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as PhotoCategory)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:outline-none"
          >
            {PHOTO_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                Kategori: {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-700"
          >
            <Upload className="h-4 w-4" />
            Bilgisayardan / Telefondan Seç
          </button>

          <button
            type="button"
            onClick={handleAddDemoPhoto}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            Örnek Fotoğraf Ekle
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {/* Gallery Grid */}
      {photos.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <ImagePlus className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">Henüz fotoğraf eklenmedi</p>
          <p className="mt-1 text-xs text-slate-500">
            Rapor PDF çıktısında görünmesi için yukarıdan fotoğraf yükleyebilir veya örnek
            ekleyebilirsiniz.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => {
            const displayUrl = getDisplayUrl(photo);
            const rot = photo.rotation ?? 0;
            const isBelge = photo.category === 'Belge';

            return (
              <div
                key={photo.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-slate-900">
                  <img
                    src={displayUrl}
                    alt={photo.title}
                    style={{ transform: `rotate(${rot}deg)` }}
                    className="max-h-full max-w-full object-contain transition duration-300"
                  />

                  <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAnnotatingPhoto(photo)}
                      className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs transition hover:bg-orange-700"
                    >
                      <PenTool className="h-3 w-3" />
                      İşaretle
                    </button>
                    <button
                      type="button"
                      onClick={() => rotatePhoto(photo)}
                      title="90° Döndür"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2 py-1 text-[11px] font-bold text-white backdrop-blur transition hover:bg-slate-900"
                    >
                      <RotateCw className="h-3 w-3" />
                      {rot > 0 ? `${rot}°` : 'Döndür'}
                    </button>
                  </div>

                  <div className="absolute right-2 top-2 flex gap-1.5 opacity-95">
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(photo)}
                      title="Büyüt"
                      className="rounded-lg bg-slate-900/75 p-1.5 text-white backdrop-blur transition hover:bg-slate-900"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePhoto(photo.id)}
                      title="Sil"
                      className="rounded-lg bg-red-600/85 p-1.5 text-white backdrop-blur transition hover:bg-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                    {photo.timestamp}
                  </span>

                  {photo.annotatedDataUrl && (
                    <span className="absolute bottom-2 right-2 rounded-md bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                      İşaretli kopya hazır
                    </span>
                  )}
                </div>

                <div className="space-y-2 p-3.5">
                  <input
                    type="text"
                    value={photo.title}
                    onChange={(e) => onUpdatePhoto(photo.id, { title: e.target.value })}
                    placeholder="Örn: Airbag bağlantısı, Ön görünüm..."
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
                  />

                  <input
                    type="text"
                    value={photo.description ?? ''}
                    onChange={(e) => onUpdatePhoto(photo.id, { description: e.target.value })}
                    placeholder="Açıklama / detay notu..."
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 focus:border-orange-500 focus:outline-none"
                  />

                  <select
                    value={photo.category}
                    onChange={(e) => {
                      const nextCat = e.target.value as PhotoCategory;
                      onUpdatePhoto(photo.id, {
                        category: nextCat,
                        includeAsDocumentPage:
                          nextCat === 'Belge'
                            ? photo.includeAsDocumentPage ?? true
                            : photo.includeAsDocumentPage,
                      });
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-orange-500 focus:outline-none"
                  >
                    {PHOTO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    {!PHOTO_CATEGORIES.includes(photo.category) && (
                      <option value={photo.category}>{photo.category}</option>
                    )}
                  </select>

                  {/* Original vs Annotated selector */}
                  {photo.annotatedDataUrl && (
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px]">
                      <span className="font-bold text-slate-600">Raporda kullan:</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => onUpdatePhoto(photo.id, { useAnnotatedInReport: false })}
                          className={`rounded px-2 py-0.5 font-bold ${
                            !photo.useAnnotatedInReport
                              ? 'bg-slate-900 text-white'
                              : 'bg-white text-slate-600'
                          }`}
                        >
                          Orijinal
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdatePhoto(photo.id, { useAnnotatedInReport: true })}
                          className={`rounded px-2 py-0.5 font-bold ${
                            photo.useAnnotatedInReport
                              ? 'bg-orange-600 text-white'
                              : 'bg-white text-slate-600'
                          }`}
                        >
                          İşaretli
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Document Page option for Belge */}
                  {isBelge && (
                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-orange-200 bg-orange-50/70 px-2.5 py-1.5 text-[11px] font-bold text-orange-900">
                      <span>Rapora ek A4 sayfa olarak koy</span>
                      <input
                        type="checkbox"
                        checked={photo.includeAsDocumentPage ?? true}
                        onChange={(e) =>
                          onUpdatePhoto(photo.id, {
                            includeAsDocumentPage: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-orange-600"
                      />
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Annotation Editor Modal */}
      <PhotoAnnotationModal
        key={annotatingPhoto?.id ?? 'closed'}
        photo={annotatingPhoto}
        onClose={() => setAnnotatingPhoto(null)}
        onSave={(annotatedDataUrl) => {
          if (annotatingPhoto) {
            onUpdatePhoto(annotatingPhoto.id, {
              annotatedDataUrl,
              useAnnotatedInReport: true,
            });
          }
          setAnnotatingPhoto(null);
        }}
      />

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={getDisplayUrl(lightboxPhoto)}
              alt={lightboxPhoto.title}
              style={{ transform: `rotate(${lightboxPhoto.rotation ?? 0}deg)` }}
              className="max-h-[75vh] w-full bg-slate-900 object-contain"
            />
            <div className="flex items-center justify-between px-5 py-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{lightboxPhoto.title}</h4>
                <p className="text-xs text-slate-500">
                  {lightboxPhoto.category}
                  {lightboxPhoto.description ? ` • ${lightboxPhoto.description}` : ''}
                </p>
              </div>
              <span className="text-xs font-medium text-slate-400">{lightboxPhoto.timestamp}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
