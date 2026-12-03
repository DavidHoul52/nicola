import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * How each route is built. The site is deployed as static files (outputMode
 * "static" in angular.json): every route is rendered once at build time into
 * its own <path>/index.html, with its real title, description, canonical and
 * content.
 *
 * Every route is prerendered so that every real URL exists as a file. Render
 * resolves /fees to fees/index.html only when no catch-all rewrite is
 * configured (a rewrite overrides anything but an exact file match), so
 * render.yaml has none, and unknown URLs get a genuine 404.
 */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
