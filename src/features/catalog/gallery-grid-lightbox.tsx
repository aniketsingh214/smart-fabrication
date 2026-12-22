'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Calculator, ChevronLeft, ChevronRight, MessageSquareQuote, X, ZoomIn } from 'lucide-react';
import { lockDialogScroll } from '@/lib/dialog-scroll-lock';

export interface GalleryLightboxItem {
  id: string;
  name: string;
  alt: string;
  thumbUrl: string | null;
  fullUrl: string | null;
}

interface GalleryGridLightboxProps {
  items: GalleryLightboxItem[];
  isHi: boolean;
}

/** Displays workshop gallery cards with an accessible full-screen zoom lightbox and quote CTA. */
export function GalleryGridLightbox({ items, isHi }: GalleryGridLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const close = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length <= 1) return prev;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length <= 1) return prev;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIndex === null) {
      if (dialog.open) dialog.close();
      return;
    }

    if (!dialog.open) dialog.showModal();
    const unlock = lockDialogScroll();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNext();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlock();
    };
  }, [activeIndex, showPrev, showNext]);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  const quoteHref = activeItem
    ? `/contact?requirement=${encodeURIComponent(
        isHi
          ? `नमस्ते Royal Gates! मुझे आपकी गैलरी का "${activeItem.name}" प्रोजेक्ट पसंद आया है। कृपया इसके जैसा डिज़ाइन और कोटेशन शेयर करें।`
          : `I would like a quotation for a custom design similar to your gallery project "${activeItem.name}".`
      )}`
    : '/contact';

  return (
    <>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <article key={item.id} className="card group overflow-hidden hover:shadow-md transition">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={isHi ? `फोटो बड़ा करें: ${item.name}` : `View project photo: ${item.name}`}
              className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {item.thumbUrl && (
                <div className="relative overflow-hidden bg-slate-100">
                  <Image
                    src={item.thumbUrl}
                    width={900}
                    height={600}
                    alt={item.alt}
                    className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-white opacity-90 backdrop-blur-xs transition group-hover:bg-blue-600 group-hover:opacity-100"
                  >
                    <ZoomIn size={13} />
                    <span>{isHi ? 'देखें' : 'Zoom'}</span>
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 p-5">
                <h2 className="text-sm font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                  {item.name}
                </h2>
                {!item.thumbUrl && <ZoomIn size={16} className="shrink-0 text-slate-400" aria-hidden="true" />}
              </div>
            </button>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={activeItem ? activeItem.name : isHi ? 'प्रोजेक्ट फोटो व्यूअर' : 'Project photo viewer'}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto max-h-[94dvh] w-[96vw] max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-slate-950/85 backdrop:backdrop-blur-xs"
      >
        {activeItem && (
          <div className="flex max-h-[94dvh] flex-col">
            <header className="flex items-center justify-between gap-4 border-b border-white/10 bg-slate-900/95 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                  {isHi
                    ? `प्रोजेक्ट ${(activeIndex ?? 0) + 1} / ${items.length}`
                    : `Project ${(activeIndex ?? 0) + 1} of ${items.length}`}
                </p>
                <h2 className="truncate text-sm font-bold text-white sm:text-base">{activeItem.name}</h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label={isHi ? 'फोटो बंद करें' : 'Close photo viewer'}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </header>

            <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden bg-slate-950 p-3 sm:p-6">
              {activeItem.fullUrl ? (
                <Image
                  unoptimized
                  src={activeItem.fullUrl}
                  alt={activeItem.alt}
                  width={1600}
                  height={1100}
                  className="max-h-[65dvh] w-auto max-w-full rounded-lg object-contain"
                />
              ) : (
                <p className="text-sm text-slate-400">
                  {isHi ? 'इस प्रोजेक्ट की बड़ी फोटो उपलब्ध नहीं है।' : 'Full-size photograph is unavailable for this item.'}
                </p>
              )}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label={isHi ? 'पिछली फोटो' : 'Previous project'}
                    className="absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-slate-900/80 p-2.5 text-white shadow-lg ring-1 ring-white/15 transition hover:bg-blue-600 sm:left-4"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label={isHi ? 'अगली फोटो' : 'Next project'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-slate-900/80 p-2.5 text-white shadow-lg ring-1 ring-white/15 transition hover:bg-blue-600 sm:right-4"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-900/95 px-4 py-3.5 sm:px-6">
              <p className="text-xs text-slate-300 max-w-md line-clamp-2">{activeItem.alt || activeItem.name}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/estimate"
                  onClick={close}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
                >
                  <Calculator size={14} />
                  <span>{isHi ? 'कीमत का अंदाज़ा' : 'Price Estimate'}</span>
                </Link>
                <Link
                  href={quoteHref}
                  onClick={close}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500"
                >
                  <MessageSquareQuote size={14} />
                  <span>{isHi ? 'ऐसा डिज़ाइन बनवाएं (Quote)' : 'Request Quote for Similar Design'}</span>
                </Link>
              </div>
            </footer>
          </div>
        )}
      </dialog>
    </>
  );
}
