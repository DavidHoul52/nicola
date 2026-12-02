/**
 * Client details used across the site — header, footer, enquiry form, privacy
 * notice and SEO. Everything client-specific lives here so it changes in one place.
 *
 * TODO: replace the placeholder values before launch. `origin` in particular is
 * written into every page's canonical link at build time.
 */
export const SITE = {
  /** Practitioner's name as shown in the header, footer and page titles. */
  name: 'Nicola Akhurst',
  /** Shown under the name in the header wordmark. */
  fullname: 'Nicola Akhurst',
  onlinevideoplatform: 'Zoom',
  tagline: 'Psychological Therapist',
  /** Credentials line shown under the name in the footer. Empty hides it. */
  credentials: 'BABCP-accredited psychological therapist',
  /** Live site origin, no trailing slash. Used to build canonical and link-preview URLs. */
  origin: 'https://example.com',
  /**
   * Link-preview image (og:image) for WhatsApp, Facebook, LinkedIn, etc., as a
   * path under public/, e.g. 'images/share.jpg'. 1200 × 630 JPG, ideally under
   * 300 KB. Empty omits the image tags and falls back to a small text-only card.
   */
  shareImage: 'images/nicola-orig-1.jpg',
  /** The share image's real pixel size — must match the file. */
  shareImageWidth: 1833,
  shareImageHeight: 2048,
  /** Describes the share image for screen readers on the platforms that use it. */
  shareImageAlt: 'Nicola Akhurst, psychological therapist',
  email: 'NicolaAkhurst.Therapy@proton.me',
  /** Display form of the phone number. Empty hides it. */
  phone: '',
  /** Postal address lines for the footer. Empty hides the address. */
  address: [] as string[],
} as const;

/**
 * Web3Forms access key. Get a free key by entering the client's email at
 * https://web3forms.com — submissions are emailed to that address. No backend
 * required, which is why this works on a static site.
 *
 * Public by design: it ships in the JS bundle and only lets a form send to the
 * registered address. Spam is stopped by hCaptcha (see enquiry.ts), which needs
 * "Block Spam: hCaptcha" switched on for this form in the Web3Forms dashboard.
 *
 * If emptied, the enquiry form refuses to submit and points visitors at the
 * email address instead of failing silently.
 */
export const WEB3FORMS_ACCESS_KEY = '97a319bc-452b-4a7c-86fa-be8e1a9e2afd';
