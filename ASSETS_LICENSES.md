# Asset licenses

Kalash ships with original SVG illustrations (temple, peacock, palace, Kerala lamps, floral, Anand Karaj motifs, elephant/lotus footers, hanging bells, corner torans). These are original works created for this project and may be used with the Kalash product.

## Third-party fonts (Google Fonts)

Loaded via `next/font/google` (SIL Open Font License / Apache as applicable):

- Great Vibes
- Cinzel Decorative
- Playfair Display
- Cormorant Garamond
- Lora
- Montserrat

## Demo photography

Demo gallery/hero URLs point at [Unsplash](https://unsplash.com/license) images (Unsplash License — free to use). Replace with the couple’s own photos before publishing a real wedding.

## Music

No copyrighted audio is bundled. Customers may upload or paste their own track (stored in Supabase `wedding-media` when configured, or `public/uploads` locally).

If no track is set, the music button plays a quiet sine drone generated in the browser (`MusicToggle`). That tone is original and not a recording of a song.

## Motion libraries

- GSAP and ScrollTrigger are used as the published npm package (`gsap`). Webflow’s GSAP licence allows free use, including the plugins, as of their “GSAP is now 100% free” change. We do not vendor GSAP source.
- Lenis (`lenis`) is MIT.
- Framer Motion is MIT.
- `qrcode` (soldair/node-qrcode) is MIT. Used for the couple’s shagun QR.
- `react-photo-album` (igordanchenko) is MIT.
- `yet-another-react-lightbox` (igordanchenko) is MIT.
- `@tsparticles/react` and `@tsparticles/slim` are used for the celebration particles Abhinav added.

## Reference reel

`reel_small.mp4` was a visual brief (temple, arch, garden, mandap, gallery, elephant pond). It is not shipped in the app, and no frame was traced into the SVG.

## Icons

Decorative shapes are inline SVG. Lucide React icons (ISC License) may be used in marketing/dashboard UI.
