'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, ImageIcon, Loader2, Maximize2, X } from 'lucide-react';
import { lockDialogScroll } from '@/lib/dialog-scroll-lock';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface MediaAssetPreviewProps {
  mediaId?: string | null;
  alt?: string;
  label?: string;
  layout?: 'card' | 'inline';
}

interface PreviewState {
  id: string;
  url: string | null;
  error: string;
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url) || /\/video\/upload\//i.test(url);
}

function isPdfUrl(url: string): boolean {
  return /\.pdf(\?|$)/i.test(url) || /format=pdf/i.test(url);
}

/** Fetches a verified media asset URL and displays an inline preview with click-to-zoom. */
export function MediaAssetPreview({
  mediaId,
  alt = 'Selected media preview',
  label,
  layout = 'card',
}: MediaAssetPreviewProps) {
  const validId = typeof mediaId === 'string' && UUID_PATTERN.test(mediaId.trim()) ? mediaId.trim() : null;
  const [state, setState] = useState<PreviewState | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const zoomDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!validId) return;
    const controller = new AbortController();

    fetch(`/api/v1/uploads/${encodeURIComponent(validId)}`, { signal: controller.signal })
      .then(async (response) => {
        const body = (await response.json()) as { data?: { url?: string }; error?: { message?: string } };
        if (!response.ok || !body.data?.url) {
          throw new Error(body.error?.message || 'Unable to load preview');
        }
        if (!controller.signal.aborted) {
          setState({ id: validId, url: body.data.url, error: '' });
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            id: validId,
            url: null,
            error: err instanceof Error ? err.message : 'Unable to load preview',
          });
        }
      });

    return () => controller.abort();
  }, [validId]);

  useEffect(() => {
    const dialog = zoomDialogRef.current;
    if (!dialog) return;
    if (!zoomOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    return lockDialogScroll();
  }, [zoomOpen]);

  if (!validId) return null;

  const loading = state?.id !== validId;
  const previewUrl = state?.id === validId ? state.url : null;
  const error = state?.id === validId ? state.error : '';
  const isImage = Boolean(previewUrl && !isVideoUrl(previewUrl) && !isPdfUrl(previewUrl));

  return (
    <>
      {layout === 'inline' ? (
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <div className="relative flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:h-28 sm:w-40">
            {loading ? (
              <Loader2 size={18} className="animate-spin text-amber-700" aria-label="Loading media preview" />
            ) : error || !previewUrl ? (
              <ImageIcon size={20} className="text-slate-400" aria-hidden="true" />
            ) : isVideoUrl(previewUrl) ? (
              <video src={previewUrl} preload="metadata" className="h-full w-full bg-black object-cover" />
            ) : isPdfUrl(previewUrl) ? (
              <FileText size={24} className="text-amber-700" aria-hidden="true" />
            ) : (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`Enlarge ${alt}`}
                className="group relative h-full w-full cursor-pointer"
              >
                <img
                  src={previewUrl}
                  alt={alt}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-white"
                >
                  <Maximize2 size={10} />
                  <span>Zoom</span>
                </span>
              </button>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <ImageIcon size={14} className="shrink-0 text-amber-700" aria-hidden="true" />
              <span className="truncate">{label || 'Photo / Media Preview'}</span>
            </div>
            {loading ? (
              <p className="text-xs text-slate-500">Loading media preview…</p>
            ) : error || !previewUrl ? (
              <p className="text-xs text-slate-500">{error || 'Media preview unavailable.'}</p>
            ) : isPdfUrl(previewUrl) ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline"
              >
                <span>Open PDF Document</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs text-slate-500">Click photo to inspect full size before saving or publishing.</p>
                {isImage && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-amber-400 hover:text-slate-950"
                  >
                    <Maximize2 size={11} />
                    <span>Enlarge</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/80">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-3.5 py-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <ImageIcon size={14} className="text-amber-700" aria-hidden="true" />
              <span>{label || 'Photo / Media Preview'}</span>
            </div>
            {isImage && (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <Maximize2 size={12} />
                <span>Enlarge</span>
              </button>
            )}
          </div>

          <div className="p-3">
            {loading ? (
              <div className="flex h-36 items-center justify-center gap-2 rounded-lg bg-slate-100 text-xs text-slate-500">
                <Loader2 size={16} className="animate-spin text-amber-700" />
                <span>Loading media preview…</span>
              </div>
            ) : error || !previewUrl ? (
              <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-3 text-center text-xs text-slate-500">
                {error || 'Media preview unavailable.'}
              </div>
            ) : isVideoUrl(previewUrl) ? (
              <video
                src={previewUrl}
                controls
                preload="metadata"
                className="max-h-64 w-full rounded-lg bg-black object-contain"
              />
            ) : isPdfUrl(previewUrl) ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-amber-400 hover:text-slate-950"
              >
                <FileText size={15} className="text-amber-700" />
                <span>Open PDF Document</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`Enlarge ${alt}`}
                className="group relative block w-full cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <img
                  src={previewUrl}
                  alt={alt}
                  className="max-h-64 w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </button>
            )}
          </div>
        </div>
      )}

      {isImage && previewUrl && (
        <dialog
          ref={zoomDialogRef}
          aria-label={alt}
          onCancel={(event) => {
            event.preventDefault();
            setZoomOpen(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setZoomOpen(false);
          }}
          className="m-auto max-h-[92dvh] w-[95vw] max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-slate-950/80"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-slate-900 px-4 py-3">
            <span className="truncate text-sm font-semibold">{label || alt}</span>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close media preview"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={16} />
            </button>
          </div>
          <div className="flex max-h-[82dvh] items-center justify-center p-4">
            <img src={previewUrl} alt={alt} className="max-h-[75dvh] w-auto max-w-full rounded-lg object-contain" />
          </div>
        </dialog>
      )}
    </>
  );
}
