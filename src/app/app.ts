import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import {
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs/operators';
import { gtagPageView } from './analytics';
import { SITE } from './site';

interface SeoEntry {
  canonical: string;
  title: string;
  description: string;
}

const HOME_SEO: SeoEntry = {
  canonical: `${SITE.origin}/`,
  title: `${SITE.name} | ${SITE.tagline} — Individual & Couples CBT`,
  description:
    'Individual and couples CBT therapy in a supportive, non-judgemental space, with a BABCP-accredited psychological therapist.',
};

const CONTACT_SEO: SeoEntry = {
  canonical: `${SITE.origin}/contact`,
  title: `Contact | ${SITE.name}`,
  description: `Get in touch with ${SITE.name} to find out whether individual or couples therapy could help.`,
};

/** Per-route SEO metadata (title, description, canonical). Add an entry for every new page. */
const SEO_BY_PATH: Record<string, SeoEntry> = {
  '/': HOME_SEO,
  '/experience': {
    canonical: `${SITE.origin}/experience`,
    title: `Professional Background | ${SITE.name}, ${SITE.tagline}`,
    description:
      'BABCP-accredited psychological therapist with 23 years in the NHS, trained in couples therapy at Tavistock Relationships.',
  },
  '/cbt': {
    canonical: `${SITE.origin}/cbt`,
    title: `How I Can Help with CBT | ${SITE.name}`,
    description:
      'CBT for anxiety, low mood, relationship and health-related difficulties — time-limited therapy focused on building your own skills.',
  },
  '/couples-therapy': {
    canonical: `${SITE.origin}/couples-therapy`,
    title: `Couples Therapy | ${SITE.name}`,
    description:
      'Couples therapy with a Tavistock Relationships-trained therapist: a space for both of you to be heard and find new ways of relating.',
  },
  '/fees': {
    canonical: `${SITE.origin}/fees`,
    title: `Fees and Practicalities | ${SITE.name}`,
    description: `Session fees, location, payment, cancellations and confidentiality for therapy with ${SITE.name}.`,
  },
  '/contact': CONTACT_SEO,
  // Confirmation URL shows the Contact page, so it shares its canonical.
  '/enquiry-received': CONTACT_SEO,
  '/privacy': {
    canonical: `${SITE.origin}/privacy`,
    title: `Privacy Notice | ${SITE.name}`,
    description: `How ${SITE.name} collects, uses, and protects your personal information.`,
  },
};

/** Open Graph properties set on every page with an SEO_BY_PATH entry. */
const OG_PROPERTIES = [
  'og:type',
  'og:site_name',
  'og:locale',
  'og:title',
  'og:description',
  'og:url',
] as const;

/** Open Graph properties set only when SITE.shareImage is configured. */
const SHARE_IMAGE_PROPERTIES = [
  'og:image',
  'og:image:width',
  'og:image:height',
  'og:image:alt',
] as const;

interface NavLink {
  label: string;
  /** Router path. */
  link: string;
  /** Optional in-page target, e.g. the homepage's "about" section. */
  fragment?: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly site = SITE;
  protected readonly year = new Date().getFullYear();

  /** Mobile navigation toggle */
  protected readonly menuOpen = signal(false);

  /** Header and footer are hidden on standalone pages (e.g. /privacy). */
  protected readonly showChrome = signal(true);

  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  constructor(router: Router, viewportScroller: ViewportScroller) {
    // Fragment links (e.g. /cbt#approach) would otherwise land under the
    // sticky header: the router scrolls with window.scrollTo, which ignores CSS
    // scroll-margin, so offset by the header's live height (0 when it's hidden).
    viewportScroller.setOffset(() => [
      0,
      (this.document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0) + 16,
    ]);

    router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const path = event.urlAfterRedirects.split(/[?#]/)[0];
        this.showChrome.set(!path.startsWith('/privacy'));
        this.applySeo(path);
        // Send after applySeo so the GA4 page_title reflects this route's <title>.
        gtagPageView(path);
      });
  }

  /**
   * Set <title>, meta description, <link rel="canonical"> and the link-preview
   * (Open Graph / Twitter card) tags for the current route. Every route is
   * prerendered, so these land in each page's static HTML, which is all that
   * link-preview scrapers read (they don't run JavaScript).
   */
  private applySeo(path: string): void {
    const entry = SEO_BY_PATH[path];

    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!entry) {
      // e.g. the 404 page: no canonical, and nothing worth previewing.
      link?.remove();
      this.removeSocialTags();
      return;
    }

    this.title.setTitle(entry.title);
    this.meta.updateTag({ name: 'description', content: entry.description });

    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', entry.canonical);

    this.applySocialTags(entry);
  }

  /** Open Graph tags, read by WhatsApp, Facebook, LinkedIn, Slack and (as a fallback) X. */
  private applySocialTags(entry: SeoEntry): void {
    const og: Record<string, string> = {
      'og:type': 'website',
      'og:site_name': SITE.name,
      'og:locale': 'en_GB',
      'og:title': entry.title,
      'og:description': entry.description,
      // The canonical, so every variant of a URL (tracking parameters, the
      // onrender.com address) previews and counts as the same page.
      'og:url': entry.canonical,
    };

    if (SITE.shareImage) {
      og['og:image'] = `${SITE.origin}/${SITE.shareImage}`;
      og['og:image:width'] = String(SITE.shareImageWidth);
      og['og:image:height'] = String(SITE.shareImageHeight);
      og['og:image:alt'] = SITE.shareImageAlt;
    } else {
      for (const property of SHARE_IMAGE_PROPERTIES) {
        this.meta.removeTag(`property="${property}"`);
      }
    }

    for (const [property, content] of Object.entries(og)) {
      this.meta.updateTag({ property, content }, `property="${property}"`);
    }

    // X uses og:title/description/image; it only needs to know the card size.
    this.meta.updateTag({
      name: 'twitter:card',
      content: SITE.shareImage ? 'summary_large_image' : 'summary',
    });
  }

  private removeSocialTags(): void {
    for (const property of [...OG_PROPERTIES, ...SHARE_IMAGE_PROPERTIES]) {
      this.meta.removeTag(`property="${property}"`);
    }
    this.meta.removeTag('name="twitter:card"');
  }

  /** Header navigation, in display order. Each page also needs a route and an SEO_BY_PATH entry. */
  protected readonly navLinks: NavLink[] = [
    { label: 'Home', link: '/' },
    // Visitors on phones tend to tap a link rather than scroll the homepage,
    // so the About me section gets its own entry.
    { label: 'About me', link: '/', fragment: 'about' },
    { label: 'My Experience', link: '/experience' },
    { label: 'CBT', link: '/cbt' },
    { label: 'Couples therapy', link: '/couples-therapy' },
    { label: 'Fees & practicalities', link: '/fees' },
    { label: 'Contact', link: '/contact' },
  ];

  /**
   * Exact paths so Home isn't underlined on every page. Fragments are ignored,
   * so Contact stays marked when its "enquiry form" link jumps to #enquiry.
   */
  private readonly pageActiveOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  /**
   * Home and About me share the path "/", so on the homepage they are told
   * apart by fragment: Home is active with no fragment, About me with #about.
   */
  private readonly fragmentActiveOptions: IsActiveMatchOptions = {
    ...this.pageActiveOptions,
    fragment: 'exact',
  };

  protected navActiveOptions(link: NavLink): IsActiveMatchOptions {
    return link.link === '/' ? this.fragmentActiveOptions : this.pageActiveOptions;
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
