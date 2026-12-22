import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MediaAssetPreview } from '@/features/media/media-asset-preview';
import { ReferenceInput } from '@/features/operations/reference-input';
import { listRecords } from '@/features/operations/services';
import { resourceMap } from '@/contracts/resources';

describe('Admin media preview integration', () => {
  it('renders preview frame only for valid UUID media IDs', () => {
    expect(renderToStaticMarkup(<MediaAssetPreview mediaId="" />)).toBe('');
    expect(renderToStaticMarkup(<MediaAssetPreview mediaId="not-a-uuid" />)).toBe('');

    const id = crypto.randomUUID();
    const html = renderToStaticMarkup(<MediaAssetPreview mediaId={id} label="Gallery Photo" />);
    expect(html).toContain('Gallery Photo');
    expect(html).toContain('Loading media preview');
  });

  it('renders inline media preview and upload button for media-assets reference fields', () => {
    const mediaId = crypto.randomUUID();
    const html = renderToStaticMarkup(
      <ReferenceInput
        field={{ key: 'media_id', label: 'Photo / video asset', type: 'reference', reference: 'media-assets' }}
        initial={mediaId}
      />
    );

    expect(html).toContain(`value="${mediaId}" selected=""`);
    expect(html).toContain('Upload new photo');
    expect(html).toContain('Loading media preview');
  });

  it('projects media_assets thumbnails for admin gallery and categories lists only in non-public scope', async () => {
    const rows = [{ id: crypto.randomUUID(), name: 'Gate Item', created_at: '2026-12-22T00:00:00Z' }];
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      order: vi.fn(),
      limit: vi.fn(),
      then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(resolve),
    };
    for (const key of ['select', 'eq', 'order', 'limit'] as const) query[key].mockReturnValue(query);
    const db = { from: vi.fn().mockReturnValue(query) } as unknown as SupabaseClient;

    await listRecords(db, resourceMap.gallery!, new URLSearchParams(), false);
    expect(query.select).toHaveBeenCalledWith(expect.stringContaining('media_assets(public_id,resource_type,visibility)'));

    query.select.mockClear();
    await listRecords(db, resourceMap.categories!, new URLSearchParams(), false);
    expect(query.select).toHaveBeenCalledWith(expect.stringContaining('media_assets!categories_image_media_id_fkey'));

    query.select.mockClear();
    await listRecords(db, resourceMap.gallery!, new URLSearchParams(), true);
    expect(query.select).not.toHaveBeenCalledWith(expect.stringContaining('media_assets('));
  });
});
