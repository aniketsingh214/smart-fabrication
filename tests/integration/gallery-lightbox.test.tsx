import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GalleryGridLightbox } from '@/features/catalog/gallery-grid-lightbox';

describe('GalleryGridLightbox', () => {
  it('renders interactive trigger buttons for each gallery project with accessible labels and zoom thumbnails', () => {
    const html = renderToStaticMarkup(
      <GalleryGridLightbox
        isHi={false}
        items={[
          {
            id: 'item-1',
            name: 'Laser Cut Garden Villa Entry Gate',
            alt: 'Steel laser cut villa gate',
            thumbUrl: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_900/gate-1',
            fullUrl: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_1600/gate-1',
          },
          {
            id: 'item-2',
            name: 'Minimalist Horizontal Louver Gate',
            alt: 'Horizontal louver gate',
            thumbUrl: null,
            fullUrl: null,
          },
        ]}
      />
    );

    expect(html).toContain('aria-label="View project photo: Laser Cut Garden Villa Entry Gate"');
    expect(html).toContain('aria-label="View project photo: Minimalist Horizontal Louver Gate"');
    expect(html).toContain('Laser Cut Garden Villa Entry Gate');
    expect(html).toContain('Minimalist Horizontal Louver Gate');
    expect(html).toContain('Zoom');
    expect(html).toContain('<dialog');
  });

  it('supports Hindi labels when locale is Hindi', () => {
    const html = renderToStaticMarkup(
      <GalleryGridLightbox
        isHi
        items={[
          {
            id: 'item-hi',
            name: 'Main Steel Gate',
            alt: 'Main Steel Gate photo',
            thumbUrl: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_900/gate-hi',
            fullUrl: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_1600/gate-hi',
          },
        ]}
      />
    );

    expect(html).toContain('फोटो बड़ा करें: Main Steel Gate');
    expect(html).toContain('देखें');
  });
});
