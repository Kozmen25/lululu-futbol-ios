/**
 * Self-contained HTML5 + PDF.js v3.11.174 rendering, search, outline, thumbnail,
 * reading-mode, layout-mode, and vector annotation engine for iOS WKWebView.
 */

import { PDFJS_LIB_B64, PDFJS_WORKER_B64 } from './pdfjsBundle';

export const PDF_VIEWER_BASE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

export function buildPdfViewerHtml(): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <title>Lumina PDF Engine</title>
  <style>
    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
      -webkit-touch-callout: none;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif;
      background: #E5E5EA;
      color: #1C1C1E;
      user-select: none;
      -webkit-user-select: none;
    }

    #scroller {
      position: fixed;
      inset: 0;
      overflow-y: auto;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      padding: 60px 10px 92px 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      scrollbar-width: thin;
      scrollbar-color: rgba(142, 142, 147, 0.28) transparent;
    }

    #scroller::-webkit-scrollbar {
      width: 3px;
      height: 3px;
    }
    #scroller::-webkit-scrollbar-track {
      background: transparent;
    }
    #scroller::-webkit-scrollbar-thumb {
      background: rgba(142, 142, 147, 0.30);
      border-radius: 99px;
    }
    body.theme-night #scroller::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.18);
    }

    body.theme-day { background: #EFEFF4; }
    body.theme-sepia { background: #EDE4D3; }
    body.theme-night { background: #111113; }
    body.theme-contrast { background: #E2E2E7; }

    body.mode-horizontal #scroller,
    body.mode-book #scroller {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 84px 10px 104px 10px;
    }

    body.annotating #scroller {
      overflow: hidden !important;
      touch-action: none !important;
    }

    #pages-root {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      width: 100%;
      transform-origin: top center;
    }

    body.mode-book #pages-root {
      flex-direction: row;
      justify-content: center;
      align-items: center;
      gap: 4px;
      flex-wrap: nowrap;
    }

    .page-shell {
      position: relative;
      background: #FFFFFF;
      border-radius: 2px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.06);
      overflow: hidden;
      flex-shrink: 0;
    }

    body.theme-night .page-shell {
      background: #1B1B1E;
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08);
    }

    body.theme-sepia .page-shell {
      background: #F8F1E3;
      box-shadow: 0 1px 2px rgba(84, 62, 32, 0.1), 0 0 0 1px rgba(120, 92, 54, 0.12);
    }

    body.mode-book .page-shell.book-left {
      border-top-right-radius: 2px;
      border-bottom-right-radius: 2px;
    }

    body.mode-book .page-shell.book-right {
      border-top-left-radius: 2px;
      border-bottom-left-radius: 2px;
    }

    body.mode-book .page-shell.book-left::after {
      content: '';
      position: absolute;
      top: 0; right: 0; bottom: 0;
      width: 16px;
      background: linear-gradient(to left, rgba(0,0,0,0.14), rgba(0,0,0,0));
      pointer-events: none;
      z-index: 6;
    }

    body.mode-book .page-shell.book-right::before {
      content: '';
      position: absolute;
      top: 0; left: 0; bottom: 0;
      width: 14px;
      background: linear-gradient(to right, rgba(0,0,0,0.12), rgba(0,0,0,0));
      pointer-events: none;
      z-index: 6;
    }

    .pdf-canvas {
      display: block;
      width: 100%;
      height: 100%;
      transition: filter 0.2s ease;
    }

    body.theme-day .pdf-canvas {
      filter: none;
    }
    body.theme-sepia .pdf-canvas {
      filter: sepia(0.32) brightness(0.97) contrast(0.95);
    }
    body.theme-night .pdf-canvas {
      filter: invert(0.91) hue-rotate(180deg) brightness(0.96) contrast(0.95);
    }
    body.theme-contrast .pdf-canvas {
      filter: contrast(1.28) brightness(1.03);
    }

    .page-placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 500;
      color: #8E8E93;
      pointer-events: none;
    }

    .search-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 3;
    }

    .search-hit {
      position: absolute;
      background: rgba(255, 204, 0, 0.42);
      border-radius: 3px;
      box-shadow: 0 0 0 1px rgba(255, 165, 0, 0.35);
    }

    .search-hit.active {
      background: rgba(255, 115, 0, 0.56);
      box-shadow: 0 0 0 2px #FF6B00, 0 2px 8px rgba(255, 107, 0, 0.45);
      z-index: 4;
    }

    .annot-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 4;
      pointer-events: none;
      touch-action: none;
    }

    body.annotating .annot-svg {
      pointer-events: auto;
    }

    .notes-layer {
      position: absolute;
      inset: 0;
      z-index: 5;
      pointer-events: none;
    }

    .note-pin {
      position: absolute;
      width: 30px;
      height: 30px;
      margin-left: -15px;
      margin-top: -15px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.22), 0 0 0 2px rgba(255,255,255,0.95);
      pointer-events: auto;
      cursor: pointer;
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.16s ease;
    }

    .note-pin:hover {
      transform: scale(1.1);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28), 0 0 0 2.5px #FFFFFF;
    }

    .note-pin:active {
      transform: scale(0.96);
    }

    .note-pin svg {
      width: 15px;
      height: 15px;
      fill: #1C1C1E;
      opacity: 0.85;
    }

    .page-number-chip {
      position: absolute;
      bottom: 9px;
      right: 10px;
      padding: 2.5px 8px;
      border-radius: 99px;
      font-size: 10px;
      font-weight: 700;
      background: rgba(17, 18, 23, 0.52);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #FFFFFF;
      pointer-events: none;
      z-index: 6;
      opacity: 0.82;
    }

    #status-overlay {
      position: fixed;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      background: inherit;
      z-index: 20;
      padding: 32px;
      text-align: center;
    }

    #status-overlay.hidden {
      display: none;
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid rgba(142, 142, 147, 0.25);
      border-top-color: #007AFF;
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .status-text {
      font-size: 14px;
      font-weight: 500;
      color: #8E8E93;
      max-width: 280px;
      line-height: 1.45;
    }
  </style>
</head>
<body class="theme-day mode-vertical">
  <div id="status-overlay">
    <div class="spinner"></div>
    <div id="status-text" class="status-text">PDF motoru hazırlanıyor...</div>
  </div>

  <div id="scroller">
    <div id="pages-root"></div>
  </div>

  <script>window.__PDFJS_LIB_B64 = '${PDFJS_LIB_B64}'; window.__PDFJS_WORKER_B64 = '${PDFJS_WORKER_B64}';</script>
  <script>
    (function () {
      const state = {
        pdfLibReady: false,
        chunks: [],
        expectedChunks: 0,
        pdfBytes: null,
        pdfDoc: null,
        numPages: 0,
        currentPage: 1,
        zoom: 1.0,
        theme: 'day',
        scrollMode: 'vertical',
        showPageBadge: true,
        pageInfos: {}, // pageNum -> { width, height, ratio }
        renderedPages: {}, // pageNum -> { scale, rendering }
        observer: null,
        textCache: {}, // pageNum -> { items, normalizedFullText, itemRanges }
        searchQuery: '',
        searchMatches: [], // { page, matchIndex, snippet, itemIndexes }
        activeMatchIdx: -1,
        // Annotations
        tool: 'none', // none | pen | highlighter | note | eraser
        color: '#FF3B30',
        strokeWidth: 4,
        strokes: [],
        notes: [],
        undoStack: [],
        redoStack: [],
        activeStroke: null,
        activeStrokePage: null,
        activeSvgEl: null,
        activePathEl: null,
        isErasing: false,
        // Gestures
        pinchStartDist: 0,
        pinchStartZoom: 1.0,
        isPinching: false,
        touchStartX: 0,
        touchStartY: 0,
        touchStartTime: 0,
        lastTapTime: 0,
        lastTapX: 0,
        lastTapY: 0,
        rerenderTimer: null,
        scrollThrottleTimer: null,
      };

      const scroller = document.getElementById('scroller');
      const pagesRoot = document.getElementById('pages-root');
      const statusOverlay = document.getElementById('status-overlay');
      const statusText = document.getElementById('status-text');

      function postToRN(payload) {
        try {
          const serialized = JSON.stringify(payload);
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(serialized);
          } else if (window.parent && window.parent !== window) {
            window.parent.postMessage({ __luminaFromEngine: true, payload }, '*');
          }
        } catch (e) {}
      }

      function showStatus(msg, showSpinner = true) {
        statusOverlay.classList.remove('hidden');
        statusText.textContent = msg;
        const sp = statusOverlay.querySelector('.spinner');
        if (sp) sp.style.display = showSpinner ? 'block' : 'none';
      }

      function hideStatus() {
        statusOverlay.classList.add('hidden');
      }

      function loadScript(url) {
        return new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = url;
          s.async = true;
          s.onload = () => resolve();
          s.onerror = () => reject(new Error('Script load failed: ' + url));
          document.head.appendChild(s);
        });
      }

      async function ensurePdfJsLoaded() {
        if (window.pdfjsLib) {
          state.pdfLibReady = true;
          return true;
        }
        try {
          if (window.__PDFJS_LIB_B64 && window.__PDFJS_WORKER_B64) {
            const libUrl = URL.createObjectURL(new Blob([base64ToUint8Array(window.__PDFJS_LIB_B64)], { type: 'text/javascript' }));
            await loadScript(libUrl);
            if (window.pdfjsLib) {
              const workerUrl = URL.createObjectURL(new Blob([base64ToUint8Array(window.__PDFJS_WORKER_B64)], { type: 'text/javascript' }));
              window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
              state.pdfLibReady = true;
              return true;
            }
          }
        } catch (e) {}
        const sources = [
          {
            lib: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
            worker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
          },
          {
            lib: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
            worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
          },
        ];
        for (const src of sources) {
          try {
            await loadScript(src.lib);
            if (window.pdfjsLib) {
              window.pdfjsLib.GlobalWorkerOptions.workerSrc = src.worker;
              state.pdfLibReady = true;
              return true;
            }
          } catch (e) {}
        }
        return false;
      }

      function base64ToUint8Array(base64) {
        const binary = atob(base64);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
      }

      function applyThemeClass() {
        document.body.classList.remove('theme-day', 'theme-sepia', 'theme-night', 'theme-contrast');
        document.body.classList.add('theme-' + state.theme);
      }

      function applyModeClass() {
        document.body.classList.remove('mode-vertical', 'mode-horizontal', 'mode-book');
        document.body.classList.add('mode-' + state.scrollMode);
      }

      function applyToolClass() {
        if (state.tool === 'pen' || state.tool === 'highlighter' || state.tool === 'eraser') {
          document.body.classList.add('annotating');
        } else {
          document.body.classList.remove('annotating');
        }
      }

      function getTargetPageWidth() {
        const vw = Math.max(window.innerWidth || 375, 300);
        if (state.scrollMode === 'book') {
          return Math.floor(((vw - 28) / 2) * state.zoom);
        }
        return Math.floor((vw - 24) * state.zoom);
      }

      async function getPageRatio(pageNum) {
        if (state.pageInfos[pageNum]) return state.pageInfos[pageNum].ratio;
        try {
          const p = await state.pdfDoc.getPage(pageNum);
          const vp = p.getViewport({ scale: 1 });
          const ratio = vp.height / vp.width;
          state.pageInfos[pageNum] = { width: vp.width, height: vp.height, ratio };
          return ratio;
        } catch (e) {
          return 1.414;
        }
      }

      function getVisiblePagesForMode() {
        if (state.scrollMode === 'vertical') {
          const arr = [];
          for (let i = 1; i <= state.numPages; i++) arr.push(i);
          return arr;
        }
        if (state.scrollMode === 'horizontal') {
          return [state.currentPage];
        }
        // Book mode: page 1 alone as cover; then pairs (2,3), (4,5)...
        if (state.currentPage <= 1 || state.numPages === 1) {
          return [1];
        }
        const left = state.currentPage % 2 === 0 ? state.currentPage : state.currentPage - 1;
        const pages = [left];
        if (left + 1 <= state.numPages) pages.push(left + 1);
        return pages;
      }

      function createPageShell(pageNum, cssWidth, cssHeight, bookSide) {
        const shell = document.createElement('div');
        shell.className = 'page-shell' + (bookSide ? ' book-' + bookSide : '');
        shell.dataset.page = String(pageNum);
        shell.style.width = cssWidth + 'px';
        shell.style.height = cssHeight + 'px';

        const placeholder = document.createElement('div');
        placeholder.className = 'page-placeholder';
        placeholder.textContent = 'Sayfa ' + pageNum;
        shell.appendChild(placeholder);

        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-canvas';
        shell.appendChild(canvas);

        const searchLayer = document.createElement('div');
        searchLayer.className = 'search-layer';
        shell.appendChild(searchLayer);

        const aspectH = Math.round((cssHeight / cssWidth) * 1000);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'annot-svg');
        svg.setAttribute('viewBox', '0 0 1000 ' + aspectH);
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.dataset.page = String(pageNum);
        svg.dataset.aspectH = String(aspectH);
        attachAnnotationListeners(svg, pageNum);
        shell.appendChild(svg);

        const notesLayer = document.createElement('div');
        notesLayer.className = 'notes-layer';
        shell.appendChild(notesLayer);

        if (state.showPageBadge) {
          const chip = document.createElement('div');
          chip.className = 'page-number-chip';
          chip.textContent = String(pageNum);
          shell.appendChild(chip);
        }

        // Handle sticky-note placement on page click
        shell.addEventListener('click', (ev) => {
          if (state.tool !== 'note') return;
          if (ev.target && ev.target.closest && ev.target.closest('.note-pin')) return;
          const rect = shell.getBoundingClientRect();
          const x = Math.max(0.05, Math.min(0.95, (ev.clientX - rect.left) / rect.width));
          const y = Math.max(0.05, Math.min(0.95, (ev.clientY - rect.top) / rect.height));
          postToRN({ type: 'REQUEST_NEW_NOTE', page: pageNum, x, y });
        });

        renderAnnotationsOnPage(shell, pageNum);
        renderNotesOnPage(shell, pageNum);
        renderSearchHitsOnPage(shell, pageNum);

        return shell;
      }

      async function renderPageCanvas(pageNum, force = false) {
        if (!state.pdfDoc) return;
        const shell = pagesRoot.querySelector('.page-shell[data-page="' + pageNum + '"]');
        if (!shell) return;

        const targetWidth = getTargetPageWidth();
        const prev = state.renderedPages[pageNum];
        if (!force && prev && prev.rendering) return;
        if (!force && prev && Math.abs(prev.width - targetWidth) < 2) return;

        state.renderedPages[pageNum] = { width: targetWidth, rendering: true };

        try {
          const page = await state.pdfDoc.getPage(pageNum);
          const unscaledVp = page.getViewport({ scale: 1 });
          const ratio = unscaledVp.height / unscaledVp.width;
          state.pageInfos[pageNum] = { width: unscaledVp.width, height: unscaledVp.height, ratio };

          const cssWidth = targetWidth;
          const cssHeight = Math.round(cssWidth * ratio);
          shell.style.width = cssWidth + 'px';
          shell.style.height = cssHeight + 'px';

          const svg = shell.querySelector('.annot-svg');
          if (svg) {
            const aspectH = Math.round(ratio * 1000);
            svg.setAttribute('viewBox', '0 0 1000 ' + aspectH);
            svg.dataset.aspectH = String(aspectH);
            renderAnnotationsOnPage(shell, pageNum);
          }

          const dpr = Math.min(window.devicePixelRatio || 2, 2.75);
          const scale = (cssWidth / unscaledVp.width) * dpr;
          const viewport = page.getViewport({ scale });

          const canvas = shell.querySelector('.pdf-canvas');
          if (!canvas) return;
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);

          const ctx = canvas.getContext('2d', { alpha: false });
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: ctx, viewport }).promise;

          const ph = shell.querySelector('.page-placeholder');
          if (ph) ph.style.display = 'none';

          state.renderedPages[pageNum] = { width: targetWidth, rendering: false };
          renderSearchHitsOnPage(shell, pageNum);
        } catch (err) {
          state.renderedPages[pageNum] = { width: 0, rendering: false };
        }
      }

      async function rebuildLayout(preservePage = true) {
        if (!state.pdfDoc) return;
        const targetPage = preservePage ? state.currentPage : 1;

        if (state.observer) {
          state.observer.disconnect();
          state.observer = null;
        }

        pagesRoot.innerHTML = '';
        state.renderedPages = {};
        applyModeClass();
        applyThemeClass();

        const defaultRatio = await getPageRatio(1);
        const cssWidth = getTargetPageWidth();
        const visiblePages = getVisiblePagesForMode();

        for (let i = 0; i < visiblePages.length; i++) {
          const pNum = visiblePages[i];
          const ratio = state.pageInfos[pNum]?.ratio || defaultRatio;
          const cssHeight = Math.round(cssWidth * ratio);
          let bookSide = null;
          if (state.scrollMode === 'book' && visiblePages.length === 2) {
            bookSide = i === 0 ? 'left' : 'right';
          }
          const shell = createPageShell(pNum, cssWidth, cssHeight, bookSide);
          pagesRoot.appendChild(shell);
        }

        if (state.scrollMode === 'vertical') {
          state.observer = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  const p = Number(entry.target.dataset.page);
                  renderPageCanvas(p);
                }
              }
            },
            { root: scroller, rootMargin: '600px 0px 600px 0px', threshold: 0.01 }
          );

          const shells = pagesRoot.querySelectorAll('.page-shell');
          shells.forEach((s) => state.observer.observe(s));

          scrollToPageInternal(targetPage, 'auto');
          renderPageCanvas(targetPage);
          if (targetPage + 1 <= state.numPages) renderPageCanvas(targetPage + 1);
          if (targetPage - 1 >= 1) renderPageCanvas(targetPage - 1);
        } else {
          scroller.scrollTop = 0;
          scroller.scrollLeft = 0;
          for (const pNum of visiblePages) {
            renderPageCanvas(pNum, true);
          }
        }
      }

      function scrollToPageInternal(pageNum, behavior = 'smooth') {
        const clamped = Math.max(1, Math.min(state.numPages, pageNum));
        state.currentPage = clamped;

        if (state.scrollMode === 'vertical') {
          const shell = pagesRoot.querySelector('.page-shell[data-page="' + clamped + '"]');
          if (shell) {
            const top = shell.offsetTop - 78;
            scroller.scrollTo({ top: Math.max(0, top), behavior });
          }
          renderPageCanvas(clamped);
        } else {
          rebuildLayout(true);
        }

        postToRN({ type: 'PAGE_CHANGED', page: state.currentPage, numPages: state.numPages });
      }

      function nextPageOrSpread() {
        if (!state.pdfDoc) return;
        let next = state.currentPage + 1;
        if (state.scrollMode === 'book') {
          if (state.currentPage === 1) next = 2;
          else next = state.currentPage % 2 === 0 ? state.currentPage + 2 : state.currentPage + 1;
        }
        if (next <= state.numPages) {
          scrollToPageInternal(next, 'smooth');
        }
      }

      function prevPageOrSpread() {
        if (!state.pdfDoc) return;
        let prev = state.currentPage - 1;
        if (state.scrollMode === 'book') {
          if (state.currentPage <= 2) prev = 1;
          else prev = state.currentPage % 2 === 0 ? state.currentPage - 2 : state.currentPage - 3;
        }
        if (prev >= 1) {
          scrollToPageInternal(prev, 'smooth');
        }
      }

      // Track current page while scrolling in vertical mode
      scroller.addEventListener('scroll', () => {
        if (state.scrollMode !== 'vertical' || !state.pdfDoc) return;
        if (state.scrollThrottleTimer) return;
        state.scrollThrottleTimer = setTimeout(() => {
          state.scrollThrottleTimer = null;
          const centerY = scroller.scrollTop + scroller.clientHeight * 0.42;
          const shells = pagesRoot.querySelectorAll('.page-shell');
          let closestPage = state.currentPage;
          let minDist = Infinity;
          for (let i = 0; i < shells.length; i++) {
            const s = shells[i];
            const mid = s.offsetTop + s.offsetHeight / 2;
            const d = Math.abs(mid - centerY);
            if (d < minDist) {
              minDist = d;
              closestPage = Number(s.dataset.page);
            }
          }
          if (closestPage !== state.currentPage) {
            state.currentPage = closestPage;
            postToRN({ type: 'PAGE_CHANGED', page: state.currentPage, numPages: state.numPages });
          }
        }, 120);
      }, { passive: true });

      // ---------------- ANNOTATIONS ----------------

      function pointsToSmoothPath(points, aspectH) {
        if (!points || points.length === 0) return '';
        if (points.length === 1) {
          const x = (points[0].x * 1000).toFixed(1);
          const y = (points[0].y * aspectH).toFixed(1);
          return 'M ' + x + ' ' + y + ' L ' + (Number(x) + 0.5).toFixed(1) + ' ' + y;
        }
        let d = 'M ' + (points[0].x * 1000).toFixed(1) + ' ' + (points[0].y * aspectH).toFixed(1);
        for (let i = 1; i < points.length - 1; i++) {
          const p1x = points[i].x * 1000;
          const p1y = points[i].y * aspectH;
          const midX = ((points[i].x + points[i + 1].x) / 2) * 1000;
          const midY = ((points[i].y + points[i + 1].y) / 2) * aspectH;
          d += ' Q ' + p1x.toFixed(1) + ' ' + p1y.toFixed(1) + ', ' + midX.toFixed(1) + ' ' + midY.toFixed(1);
        }
        const last = points[points.length - 1];
        d += ' L ' + (last.x * 1000).toFixed(1) + ' ' + (last.y * aspectH).toFixed(1);
        return d;
      }

      function renderAnnotationsOnPage(shell, pageNum) {
        const svg = shell.querySelector('.annot-svg');
        if (!svg) return;
        const aspectH = Number(svg.dataset.aspectH || 1414);
        svg.innerHTML = '';

        const pageStrokes = state.strokes.filter((s) => s.page === pageNum);
        for (const s of pageStrokes) {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', pointsToSmoothPath(s.points, aspectH));
          path.setAttribute('fill', 'none');
          path.setAttribute('stroke', s.color);
          path.setAttribute('stroke-width', String(s.width));
          path.setAttribute('stroke-linecap', 'round');
          path.setAttribute('stroke-linejoin', 'round');
          path.setAttribute('stroke-opacity', String(s.opacity));
          if (s.tool === 'highlighter' && state.theme !== 'night') {
            path.style.mixBlendMode = 'multiply';
          }
          svg.appendChild(path);
        }
      }

      function renderAllPageAnnotations() {
        const shells = pagesRoot.querySelectorAll('.page-shell');
        shells.forEach((shell) => {
          const p = Number(shell.dataset.page);
          renderAnnotationsOnPage(shell, p);
          renderNotesOnPage(shell, p);
        });
      }

      function renderNotesOnPage(shell, pageNum) {
        const layer = shell.querySelector('.notes-layer');
        if (!layer) return;
        layer.innerHTML = '';

        const pageNotes = state.notes.filter((n) => n.page === pageNum);
        for (const note of pageNotes) {
          const pin = document.createElement('div');
          pin.className = 'note-pin';
          pin.style.left = (note.x * 100) + '%';
          pin.style.top = (note.y * 100) + '%';
          pin.style.background = note.color || '#FFE66D';
          pin.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 4h16v11.5L15.5 20H4V4zm2 2v12h8v-4h4V6H6zm2 3h8v1.8H8V9zm0 3.5h5.5v1.8H8v-1.8z"/></svg>';
          pin.addEventListener('click', (ev) => {
            ev.stopPropagation();
            postToRN({ type: 'OPEN_NOTE', noteId: note.id });
          });
          layer.appendChild(pin);
        }
      }

      function pushUndoSnapshot() {
        state.undoStack.push(JSON.parse(JSON.stringify(state.strokes)));
        if (state.undoStack.length > 40) state.undoStack.shift();
        state.redoStack = [];
      }

      function syncAnnotationsToRN() {
        postToRN({
          type: 'STROKES_UPDATED',
          strokes: state.strokes,
          canUndo: state.undoStack.length > 0,
          canRedo: state.redoStack.length > 0,
        });
      }

      function eraseAtPoint(pageNum, nx, ny, shell) {
        const threshold = 0.032;
        const beforeCount = state.strokes.length;
        const remaining = state.strokes.filter((s) => {
          if (s.page !== pageNum) return true;
          for (let i = 0; i < s.points.length; i++) {
            const dx = s.points[i].x - nx;
            const dy = s.points[i].y - ny;
            if (dx * dx + dy * dy < threshold * threshold) {
              return false;
            }
          }
          return true;
        });
        if (remaining.length !== beforeCount) {
          pushUndoSnapshot();
          state.strokes = remaining;
          renderAnnotationsOnPage(shell, pageNum);
          syncAnnotationsToRN();
        }
      }

      function attachAnnotationListeners(svg, pageNum) {
        const getNormPt = (ev) => {
          const rect = svg.getBoundingClientRect();
          const touch = ev.touches ? ev.touches[0] : ev;
          return {
            x: Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width)),
            y: Math.max(0, Math.min(1, (touch.clientY - rect.top) / rect.height)),
          };
        };

        const onStart = (ev) => {
          if (state.tool !== 'pen' && state.tool !== 'highlighter' && state.tool !== 'eraser') return;
          if (ev.touches && ev.touches.length > 1) return;
          ev.preventDefault();
          ev.stopPropagation();

          const pt = getNormPt(ev);
          const shell = svg.closest('.page-shell');

          if (state.tool === 'eraser') {
            state.isErasing = true;
            eraseAtPoint(pageNum, pt.x, pt.y, shell);
            return;
          }

          const isHL = state.tool === 'highlighter';
          const stroke = {
            id: 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            page: pageNum,
            tool: state.tool,
            color: state.color,
            width: isHL ? Math.max(22, state.strokeWidth * 5) : state.strokeWidth * 1.4,
            opacity: isHL ? 0.36 : 0.95,
            points: [pt],
            createdAt: Date.now(),
          };
          state.activeStroke = stroke;
          state.activeStrokePage = pageNum;
          state.activeSvgEl = svg;

          const aspectH = Number(svg.dataset.aspectH || 1414);
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', pointsToSmoothPath(stroke.points, aspectH));
          path.setAttribute('fill', 'none');
          path.setAttribute('stroke', stroke.color);
          path.setAttribute('stroke-width', String(stroke.width));
          path.setAttribute('stroke-linecap', 'round');
          path.setAttribute('stroke-linejoin', 'round');
          path.setAttribute('stroke-opacity', String(stroke.opacity));
          if (isHL && state.theme !== 'night') {
            path.style.mixBlendMode = 'multiply';
          }
          svg.appendChild(path);
          state.activePathEl = path;
        };

        const onMove = (ev) => {
          if (ev.touches && ev.touches.length > 1) return;
          if (state.isErasing && state.tool === 'eraser') {
            ev.preventDefault();
            const pt = getNormPt(ev);
            eraseAtPoint(pageNum, pt.x, pt.y, svg.closest('.page-shell'));
            return;
          }
          if (!state.activeStroke || state.activeStrokePage !== pageNum) return;
          ev.preventDefault();
          ev.stopPropagation();
          const pt = getNormPt(ev);
          const pts = state.activeStroke.points;
          const prev = pts[pts.length - 1];
          const distSq = (pt.x - prev.x) ** 2 + (pt.y - prev.y) ** 2;
          if (distSq < 0.000008) return;
          pts.push(pt);
          const aspectH = Number(svg.dataset.aspectH || 1414);
          state.activePathEl.setAttribute('d', pointsToSmoothPath(pts, aspectH));
        };

        const onEnd = (ev) => {
          if (state.isErasing) {
            state.isErasing = false;
            return;
          }
          if (!state.activeStroke) return;
          ev.preventDefault();
          pushUndoSnapshot();
          state.strokes.push(state.activeStroke);
          state.activeStroke = null;
          state.activePathEl = null;
          state.activeSvgEl = null;
          state.activeStrokePage = null;
          syncAnnotationsToRN();
        };

        svg.addEventListener('touchstart', onStart, { passive: false });
        svg.addEventListener('touchmove', onMove, { passive: false });
        svg.addEventListener('touchend', onEnd, { passive: false });
        svg.addEventListener('touchcancel', onEnd, { passive: false });

        svg.addEventListener('mousedown', onStart);
        svg.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);
      }

      // ---------------- GESTURES (PINCH ZOOM, DOUBLE TAP, SWIPE, CHROME TOGGLE) ----------------

      function touchDist(t1, t2) {
        const dx = t1.clientX - t2.clientX;
        const dy = t1.clientY - t2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
      }

      scroller.addEventListener('touchstart', (ev) => {
        if (state.tool !== 'none') return;
        if (ev.touches.length === 2) {
          state.isPinching = true;
          state.pinchStartDist = touchDist(ev.touches[0], ev.touches[1]);
          state.pinchStartZoom = state.zoom;
        } else if (ev.touches.length === 1) {
          state.isPinching = false;
          state.touchStartX = ev.touches[0].clientX;
          state.touchStartY = ev.touches[0].clientY;
          state.touchStartTime = Date.now();
        }
      }, { passive: true });

      scroller.addEventListener('touchmove', (ev) => {
        if (state.tool !== 'none') return;
        if (ev.touches.length === 2 && state.isPinching && state.pinchStartDist > 0) {
          ev.preventDefault();
          const dist = touchDist(ev.touches[0], ev.touches[1]);
          const ratio = dist / state.pinchStartDist;
          const nextZoom = Math.max(0.65, Math.min(3.0, state.pinchStartZoom * ratio));
          const visualScale = nextZoom / state.zoom;
          pagesRoot.style.transform = 'scale(' + visualScale.toFixed(3) + ')';
          state._pendingZoom = nextZoom;
        }
      }, { passive: false });

      scroller.addEventListener('touchend', (ev) => {
        if (state.tool !== 'none') return;

        if (state.isPinching && ev.touches.length < 2) {
          state.isPinching = false;
          pagesRoot.style.transform = '';
          if (state._pendingZoom) {
            setZoomInternal(state._pendingZoom);
            state._pendingZoom = null;
          }
          return;
        }

        if (ev.changedTouches && ev.changedTouches.length === 1) {
          const t = ev.changedTouches[0];
          const dx = t.clientX - state.touchStartX;
          const dy = t.clientY - state.touchStartY;
          const dt = Date.now() - state.touchStartTime;

          // Swipe left/right to turn page in horizontal or book mode when zoom <= 1.05
          if ((state.scrollMode === 'horizontal' || state.scrollMode === 'book') && state.zoom <= 1.06) {
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35 && dt < 500) {
              if (dx < 0) nextPageOrSpread();
              else prevPageOrSpread();
              return;
            }
          }

          // Tap detection
          if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && dt < 280) {
            if (ev.target && ev.target.closest && ev.target.closest('.note-pin')) return;

            const now = Date.now();
            const isDoubleTap =
              now - state.lastTapTime < 280 &&
              Math.abs(t.clientX - state.lastTapX) < 36 &&
              Math.abs(t.clientY - state.lastTapY) < 36;

            if (isDoubleTap) {
              state.lastTapTime = 0;
              clearTimeout(state._singleTapTimer);
              const targetZoom = state.zoom > 1.25 ? 1.0 : 1.75;
              setZoomInternal(targetZoom);
            } else {
              state.lastTapTime = now;
              state.lastTapX = t.clientX;
              state.lastTapY = t.clientY;
              clearTimeout(state._singleTapTimer);
              state._singleTapTimer = setTimeout(() => {
                postToRN({ type: 'TOGGLE_CHROME' });
              }, 240);
            }
          }
        }
      }, { passive: true });

      function setZoomInternal(newZoom) {
        const clamped = Math.max(0.65, Math.min(3.0, Math.round(newZoom * 100) / 100));
        if (Math.abs(clamped - state.zoom) < 0.01) return;
        state.zoom = clamped;
        postToRN({ type: 'ZOOM_CHANGED', zoom: state.zoom });

        const cssWidth = getTargetPageWidth();
        const shells = pagesRoot.querySelectorAll('.page-shell');
        shells.forEach((shell) => {
          const p = Number(shell.dataset.page);
          const ratio = state.pageInfos[p]?.ratio || 1.414;
          shell.style.width = cssWidth + 'px';
          shell.style.height = Math.round(cssWidth * ratio) + 'px';
        });

        clearTimeout(state.rerenderTimer);
        state.rerenderTimer = setTimeout(() => {
          const visible = getVisiblePagesForMode();
          if (state.scrollMode === 'vertical') {
            renderPageCanvas(state.currentPage, true);
            if (state.currentPage > 1) renderPageCanvas(state.currentPage - 1, true);
            if (state.currentPage < state.numPages) renderPageCanvas(state.currentPage + 1, true);
          } else {
            visible.forEach((p) => renderPageCanvas(p, true));
          }
        }, 180);
      }

      // ---------------- SEARCH ENGINE ----------------

      function normalizeForSearch(str) {
        return (str || '')
          .toLowerCase()
          .replace(/İ/g, 'i')
          .replace(/ı/g, 'i')
          .replace(/ğ/g, 'g')
          .replace(/ş/g, 's')
          .replace(/ç/g, 'c')
          .replace(/ö/g, 'o')
          .replace(/ü/g, 'u');
      }

      async function getPageTextCache(pageNum) {
        if (state.textCache[pageNum]) return state.textCache[pageNum];
        const page = await state.pdfDoc.getPage(pageNum);
        const vp = page.getViewport({ scale: 1 });
        const content = await page.getTextContent();
        const items = [];
        let fullText = '';
        let normText = '';

        for (let i = 0; i < content.items.length; i++) {
          const it = content.items[i];
          if (!it.str) continue;
          const start = normText.length;
          const normStr = normalizeForSearch(it.str);
          fullText += it.str + ' ';
          normText += normStr + ' ';
          const end = normText.length;

          // Compute normalized bounding box (0..1)
          const tx = window.pdfjsLib.Util.transform(vp.transform, it.transform);
          const fontHeight = Math.hypot(tx[2], tx[3]) || Math.abs(it.height) || 12;
          const x = tx[4] / vp.width;
          const y = (tx[5] - fontHeight) / vp.height;
          const w = Math.max(0.015, (it.width || fontHeight * it.str.length * 0.5) / vp.width);
          const h = Math.max(0.014, (fontHeight * 1.25) / vp.height);

          items.push({ start, end, str: it.str, normStr, x, y, w, h });
        }

        const cached = { items, fullText, normText };
        state.textCache[pageNum] = cached;
        return cached;
      }

      function renderSearchHitsOnPage(shell, pageNum) {
        const layer = shell.querySelector('.search-layer');
        if (!layer) return;
        layer.innerHTML = '';
        if (!state.searchQuery || state.searchMatches.length === 0) return;

        const cache = state.textCache[pageNum];
        if (!cache) return;

        for (let mIdx = 0; mIdx < state.searchMatches.length; mIdx++) {
          const m = state.searchMatches[mIdx];
          if (m.page !== pageNum) continue;
          const isActive = mIdx === state.activeMatchIdx;
          for (const itemIdx of m.itemIndexes) {
            const it = cache.items[itemIdx];
            if (!it) continue;
            const box = document.createElement('div');
            box.className = 'search-hit' + (isActive ? ' active' : '');
            box.style.left = Math.max(0, it.x * 100) + '%';
            box.style.top = Math.max(0, it.y * 100) + '%';
            box.style.width = Math.min(100, it.w * 100) + '%';
            box.style.height = Math.min(100, it.h * 100) + '%';
            layer.appendChild(box);
          }
        }
      }

      function refreshAllSearchLayers() {
        const shells = pagesRoot.querySelectorAll('.page-shell');
        shells.forEach((shell) => {
          renderSearchHitsOnPage(shell, Number(shell.dataset.page));
        });
      }

      async function performSearch(rawQuery) {
        const q = (rawQuery || '').trim();
        state.searchQuery = q;
        state.searchMatches = [];
        state.activeMatchIdx = -1;

        if (!q || !state.pdfDoc) {
          refreshAllSearchLayers();
          postToRN({ type: 'SEARCH_RESULTS', query: q, total: 0, activeIndex: -1, matches: [] });
          return;
        }

        const normQ = normalizeForSearch(q);
        const matches = [];

        for (let p = 1; p <= state.numPages; p++) {
          const cache = await getPageTextCache(p);
          let pos = 0;
          let countOnPage = 0;
          while (true) {
            const idx = cache.normText.indexOf(normQ, pos);
            if (idx === -1) break;
            const endIdx = idx + normQ.length;

            // Find covering items
            const itemIndexes = [];
            for (let i = 0; i < cache.items.length; i++) {
              const it = cache.items[i];
              if (it.end > idx && it.start < endIdx) {
                itemIndexes.push(i);
              }
            }

            const snipStart = Math.max(0, idx - 26);
            const snipEnd = Math.min(cache.fullText.length, endIdx + 34);
            const snippet = cache.fullText.slice(snipStart, snipEnd).replace(/\s+/g, ' ').trim();

            matches.push({
              page: p,
              matchIndex: countOnPage++,
              snippet,
              itemIndexes,
            });

            pos = idx + Math.max(1, normQ.length);
            if (matches.length >= 250) break;
          }
          if (matches.length >= 250) break;
        }

        state.searchMatches = matches;
        state.activeMatchIdx = matches.length > 0 ? 0 : -1;

        if (matches.length > 0) {
          scrollToPageInternal(matches[0].page, 'smooth');
        }
        refreshAllSearchLayers();

        postToRN({
          type: 'SEARCH_RESULTS',
          query: q,
          total: matches.length,
          activeIndex: state.activeMatchIdx,
          matches: matches.slice(0, 80).map((m) => ({
            page: m.page,
            matchIndex: m.matchIndex,
            snippet: m.snippet,
          })),
        });
      }

      function focusSearchMatch(globalIdx) {
        if (state.searchMatches.length === 0) return;
        const wrapped = ((globalIdx % state.searchMatches.length) + state.searchMatches.length) % state.searchMatches.length;
        state.activeMatchIdx = wrapped;
        const match = state.searchMatches[wrapped];
        scrollToPageInternal(match.page, 'smooth');
        refreshAllSearchLayers();
        postToRN({
          type: 'SEARCH_ACTIVE_CHANGED',
          activeIndex: wrapped,
          total: state.searchMatches.length,
          page: match.page,
        });
      }

      // ---------------- OUTLINE & THUMBNAILS ----------------

      async function resolveOutlineItems(items, prefix = 'ol') {
        const result = [];
        if (!items || !items.length) return result;
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          let pageNum = null;
          try {
            let dest = item.dest;
            if (typeof dest === 'string') {
              dest = await state.pdfDoc.getDestination(dest);
            }
            if (Array.isArray(dest) && dest[0]) {
              const pageIndex = await state.pdfDoc.getPageIndex(dest[0]);
              pageNum = pageIndex + 1;
            }
          } catch (e) {}

          const children = item.items && item.items.length
            ? await resolveOutlineItems(item.items, prefix + '_' + i)
            : [];

          result.push({
            id: prefix + '_' + i,
            title: item.title || 'Bölüm',
            page: pageNum,
            children,
          });
        }
        return result;
      }

      async function loadOutline() {
        try {
          const raw = await state.pdfDoc.getOutline();
          const outline = await resolveOutlineItems(raw || []);
          postToRN({ type: 'OUTLINE_LOADED', outline });
        } catch (e) {
          postToRN({ type: 'OUTLINE_LOADED', outline: [] });
        }
      }

      async function renderThumbnailsRange(startPage, endPage) {
        if (!state.pdfDoc) return;
        const s = Math.max(1, startPage);
        const e = Math.min(state.numPages, endPage);
        for (let p = s; p <= e; p++) {
          try {
            const page = await state.pdfDoc.getPage(p);
            const vp0 = page.getViewport({ scale: 1 });
            const scale = 170 / vp0.width;
            const vp = page.getViewport({ scale });
            const c = document.createElement('canvas');
            c.width = Math.floor(vp.width);
            c.height = Math.floor(vp.height);
            const ctx = c.getContext('2d', { alpha: false });
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, c.width, c.height);
            await page.render({ canvasContext: ctx, viewport: vp }).promise;
            const dataUrl = c.toDataURL('image/jpeg', 0.72);
            postToRN({ type: 'THUMBNAIL_READY', page: p, dataUrl });
          } catch (err) {}
        }
      }

      // ---------------- DOCUMENT LOADING ----------------

      async function openPdfBytes(password) {
        showStatus('PDF yükleniyor...');
        const ok = await ensurePdfJsLoaded();
        if (!ok) {
          showStatus('PDF motoru yüklenemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.', false);
          postToRN({ type: 'LOAD_ERROR', message: 'PDF.js kütüphanesi yüklenemedi.' });
          return;
        }

        try {
          if (state.pdfDoc) {
            try { await state.pdfDoc.destroy(); } catch (e) {}
            state.pdfDoc = null;
          }
          state.textCache = {};
          state.pageInfos = {};
          state.renderedPages = {};

          const bytesCopy = new Uint8Array(state.pdfBytes);
          const loadingTask = window.pdfjsLib.getDocument({
            data: bytesCopy,
            password: password || undefined,
            cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
            cMapPacked: true,
            standardFontDataUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/standard_fonts/',
          });

          const doc = await loadingTask.promise;
          state.pdfDoc = doc;
          state.numPages = doc.numPages;
          state.currentPage = Math.max(1, Math.min(state.currentPage, doc.numPages));

          await rebuildLayout(true);
          hideStatus();

          postToRN({
            type: 'PDF_LOADED',
            numPages: doc.numPages,
            currentPage: state.currentPage,
            isEncrypted: Boolean(password),
          });

          loadOutline();
        } catch (err) {
          if (err && err.name === 'PasswordException') {
            const incorrect = err.code === 2;
            showStatus('Bu belge parola ile korunuyor.', false);
            postToRN({ type: 'PASSWORD_REQUIRED', incorrect });
            return;
          }
          const msg = (err && err.message) ? err.message : 'PDF dosyası açılamadı.';
          showStatus('Belge açılamadı: ' + msg, false);
          postToRN({ type: 'LOAD_ERROR', message: msg });
        }
      }

      // ---------------- BRIDGE API CALLED BY REACT NATIVE ----------------

      window.LuminaBridge = {
        beginPdf(totalChunks, initialPage, settings, annotations) {
          state.chunks = new Array(totalChunks);
          state.expectedChunks = totalChunks;
          state.currentPage = initialPage || 1;
          if (settings) {
            state.theme = settings.readingTheme || 'day';
            state.scrollMode = settings.scrollMode || 'vertical';
            state.showPageBadge = settings.showPageBadge !== false;
            applyThemeClass();
            applyModeClass();
          }
          if (annotations) {
            state.strokes = Array.isArray(annotations.strokes) ? annotations.strokes : [];
            state.notes = Array.isArray(annotations.notes) ? annotations.notes : [];
            state.undoStack = [];
            state.redoStack = [];
          }
          showStatus('Belge hazırlanıyor...');
        },

        pushPdfChunk(index, chunkStr) {
          state.chunks[index] = chunkStr;
        },

        finishPdf(password) {
          try {
            const fullB64 = state.chunks.join('');
            state.chunks = [];
            state.pdfBytes = base64ToUint8Array(fullB64);
            openPdfBytes(password || '');
          } catch (e) {
            showStatus('PDF verisi çözümlenemedi.', false);
            postToRN({ type: 'LOAD_ERROR', message: 'PDF verisi çözümlenemedi.' });
          }
        },

        retryWithPassword(password) {
          if (!state.pdfBytes) return;
          openPdfBytes(password);
        },

        goToPage(pageNum) {
          scrollToPageInternal(pageNum, 'smooth');
        },

        nextPage() {
          nextPageOrSpread();
        },

        prevPage() {
          prevPageOrSpread();
        },

        setTheme(theme) {
          state.theme = theme;
          applyThemeClass();
          renderAllPageAnnotations();
        },

        setScrollMode(mode) {
          if (state.scrollMode === mode) return;
          state.scrollMode = mode;
          rebuildLayout(true);
        },

        setShowPageBadge(show) {
          state.showPageBadge = Boolean(show);
          rebuildLayout(true);
        },

        setZoom(zoomVal) {
          setZoomInternal(zoomVal);
        },

        setAnnotationTool(tool, color, width) {
          state.tool = tool || 'none';
          if (color) state.color = color;
          if (width) state.strokeWidth = width;
          applyToolClass();
        },

        setNotes(notes) {
          state.notes = Array.isArray(notes) ? notes : [];
          renderAllPageAnnotations();
        },

        undoStroke() {
          if (state.undoStack.length === 0) return;
          state.redoStack.push(JSON.parse(JSON.stringify(state.strokes)));
          state.strokes = state.undoStack.pop();
          renderAllPageAnnotations();
          syncAnnotationsToRN();
        },

        redoStroke() {
          if (state.redoStack.length === 0) return;
          state.undoStack.push(JSON.parse(JSON.stringify(state.strokes)));
          state.strokes = state.redoStack.pop();
          renderAllPageAnnotations();
          syncAnnotationsToRN();
        },

        clearPageStrokes(pageNum) {
          const target = pageNum || state.currentPage;
          const hasAny = state.strokes.some((s) => s.page === target);
          if (!hasAny) return;
          pushUndoSnapshot();
          state.strokes = state.strokes.filter((s) => s.page !== target);
          renderAllPageAnnotations();
          syncAnnotationsToRN();
        },

        search(query) {
          performSearch(query);
        },

        goToSearchMatch(idx) {
          focusSearchMatch(idx);
        },

        requestThumbnails(startPage, endPage) {
          renderThumbnailsRange(startPage, endPage);
        },
      };

      window.addEventListener('message', (ev) => {
        try {
          const data = ev.data;
          if (data && data.__luminaToEngine && typeof data.code === 'string') {
            (0, eval)(data.code);
          }
        } catch (e) {}
      });

      window.addEventListener('resize', () => {
        if (!state.pdfDoc) return;
        clearTimeout(state.rerenderTimer);
        state.rerenderTimer = setTimeout(() => rebuildLayout(true), 220);
      });

      // Signal engine ready
      ensurePdfJsLoaded().finally(() => {
        postToRN({ type: 'ENGINE_READY', pdfLibReady: state.pdfLibReady });
      });
    })();
  </script>
</body>
</html>`;
}
