// Lightweight client-side "DOM node -> PDF" exporter.
//
// We avoid adding html2canvas/jspdf as npm dependencies (which would require
// a fresh `npm install`) and instead load them from a CDN the first time
// they're needed, then cache the loaded script so repeat downloads are fast.

const SCRIPT_CACHE = {};

const loadScript = (src, globalName) =>
  new Promise((resolve, reject) => {
    // Already loaded on window (e.g. from a previous download)
    if (window[globalName]) {
      resolve(window[globalName]);
      return;
    }
    // Already loading — reuse the same promise
    if (SCRIPT_CACHE[src]) {
      SCRIPT_CACHE[src].then(resolve).catch(reject);
      return;
    }

    const promise = new Promise((res, rej) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => {
        if (window[globalName]) res(window[globalName]);
        else rej(new Error(`${globalName} failed to load from ${src}`));
      };
      script.onerror = () => rej(new Error(`Failed to load script: ${src}`));
      document.head.appendChild(script);
    });

    SCRIPT_CACHE[src] = promise;
    promise.then(resolve).catch(reject);
  });

const loadPdfLibs = async () => {
  const [html2canvas, jspdfNs] = await Promise.all([
    loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
      "html2canvas",
    ),
    loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
      "jspdf",
    ),
  ]);
  return { html2canvas, jsPDF: jspdfNs.jsPDF };
};

/**
 * Renders `element` to a canvas and saves it as a single-page A4 PDF,
 * shrinking the content to fit the page if it would otherwise overflow —
 * matching the on-screen (and print) layout as closely as possible while
 * guaranteeing everything lands on one page (no split rows/footer across
 * a second page).
 *
 * @param {HTMLElement} element - the DOM node to capture (e.g. the invoice sheet)
 * @param {string} filename - filename without extension
 */
export const downloadElementAsPdf = async (element, filename = "document") => {
  if (!element) throw new Error("No element provided to export as PDF.");

  const { html2canvas, jsPDF } = await loadPdfLibs();

  // Capture at the element's *actual* box size (not scrollWidth, which can
  // include a few extra px from nested overflow containers and throws off
  // the aspect ratio -> looks "shrunk"/off-center once scaled to page width).
  const captureWidth = element.offsetWidth;

  // Build a detached, off-screen copy of the element rather than relying on
  // html2canvas's onclone hook. We need to *measure* the compacted height
  // before capturing (see below), and onclone's clone isn't reliably
  // measurable before html2canvas has already locked in a canvas size — so
  // we do the clone + compaction + measurement ourselves, then hand the
  // finished, correctly-sized clone straight to html2canvas.
  const clone = element.cloneNode(true);
  clone.style.position = "fixed";
  clone.style.top = "0";
  clone.style.left = "-99999px";
  clone.style.margin = "0";
  clone.style.transform = "none";
  clone.style.opacity = "1";
  clone.style.width = `${captureWidth}px`;
  document.body.appendChild(clone);

  try {
    // Any scroll containers (e.g. the items table's overflow-x-auto wrapper)
    // should show their full content instead of clipping it.
    clone.querySelectorAll("*").forEach((node) => {
      const style = window.getComputedStyle(node);
      if (style.overflowX === "auto" || style.overflowX === "scroll") {
        node.style.overflow = "visible";
      }
    });

    // The on-screen layout uses generous padding/margins (comfortable to
    // read in a browser tab, but wasteful on a printed page). Tighten
    // vertical spacing on this detached clone so the content is more likely
    // to fit one A4 page at full width, rather than needing to shrink the
    // whole rendered image down afterwards (which would otherwise leave
    // empty margins on the left/right once scaled to fit the height).
    const COMPACT_FACTOR = 0.62;
    const compact = (px) => {
      const n = parseFloat(px);
      return Number.isFinite(n) && n >= 12 ? `${n * COMPACT_FACTOR}px` : px;
    };
    clone.querySelectorAll("*").forEach((node) => {
      const style = window.getComputedStyle(node);
      if (parseFloat(style.paddingTop) >= 12)
        node.style.paddingTop = compact(style.paddingTop);
      if (parseFloat(style.paddingBottom) >= 12)
        node.style.paddingBottom = compact(style.paddingBottom);
      if (parseFloat(style.marginTop) >= 12)
        node.style.marginTop = compact(style.marginTop);
      if (parseFloat(style.marginBottom) >= 12)
        node.style.marginBottom = compact(style.marginBottom);
      if (parseFloat(style.rowGap) >= 12)
        node.style.rowGap = compact(style.rowGap);
    });

    // Measure *after* compaction so the capture height matches the
    // now-tighter layout exactly (no leftover blank space at the bottom).
    const captureHeight = clone.scrollHeight;

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      width: captureWidth,
      height: captureHeight,
      windowWidth: captureWidth,
      windowHeight: captureHeight,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0,
    });

    // A4 page size in points (jsPDF default unit), with a small print-style
    // margin so content doesn't butt right up against the page edge.
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });
    const margin = 24;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    // Scale the full canvas to fit the page width first...
    const ptPerCanvasPxAtFullWidth = usableWidth / canvas.width;
    const heightAtFullWidth = canvas.height * ptPerCanvasPxAtFullWidth;

    // ...and if compaction alone wasn't enough to bring it under one page,
    // shrink further so the *entire* capture (width and height) fits within
    // a single page. This only kicks in for unusually long invoices/quotes
    // (e.g. many line items) — most documents will fit at full width from
    // compaction alone.
    const fitScale = Math.min(1, usableHeight / heightAtFullWidth);
    const renderWidth = usableWidth * fitScale;
    const renderHeight = heightAtFullWidth * fitScale;

    // Center the (possibly shrunk) content on the page.
    const offsetX = margin + (usableWidth - renderWidth) / 2;
    const offsetY = margin + (usableHeight - renderHeight) / 2;

    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", offsetX, offsetY, renderWidth, renderHeight);

    pdf.save(`${filename}.pdf`);
  } finally {
    document.body.removeChild(clone);
  }
};
