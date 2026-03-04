export interface SkoposCssOptions {
  href?: string;
  id?: string;
}

const DEFAULT_CSS_ID = "skopos-css";
const DEFAULT_CSS_HREF =
  "https://cdn.jsdelivr.net/npm/@menesesevandro/skopos@1.0.0/styles.min.css";

export function ensureSkoposCss(options: SkoposCssOptions = {}): void {
  if (typeof document === "undefined") return;

  const href = options.href || DEFAULT_CSS_HREF;
  const id = options.id || DEFAULT_CSS_ID;

  if (document.getElementById(id)) return;
  if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}
