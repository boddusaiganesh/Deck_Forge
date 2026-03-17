// frontend/src/components/CodeSlideRenderer.jsx
// Sandboxed Iframe Renderer for Code Mode Slides
/* eslint-disable react/prop-types */

import React, { useRef, useEffect, useState } from 'react';

const DESIGN_TOKENS = {
  midnight: {
    bg_primary: '#0f0f1a',
    bg_secondary: 'rgba(255,255,255,0.05)',
    bg_card: 'rgba(255,255,255,0.08)',
    text_primary: '#ffffff',
    text_secondary: 'rgba(255,255,255,0.7)',
    text_muted: 'rgba(255,255,255,0.4)',
    accent: '#6366f1',
    border: 'rgba(255,255,255,0.1)',
  },
  arctic: {
    bg_primary: '#f8fafc',
    bg_secondary: 'rgba(0,0,0,0.03)',
    bg_card: 'rgba(0,0,0,0.05)',
    text_primary: '#0f172a',
    text_secondary: 'rgba(15,23,42,0.7)',
    text_muted: 'rgba(15,23,42,0.4)',
    accent: '#2563eb',
    border: 'rgba(0,0,0,0.1)',
  },
  noir: {
    bg_primary: '#000000',
    bg_secondary: 'rgba(255,255,255,0.03)',
    bg_card: 'rgba(255,255,255,0.05)',
    text_primary: '#ffffff',
    text_secondary: 'rgba(255,255,255,0.8)',
    text_muted: 'rgba(255,255,255,0.5)',
    accent: '#ffffff',
    border: 'rgba(255,255,255,0.2)',
  },
  ember: {
    bg_primary: '#1a0a0a',
    bg_secondary: 'rgba(255,100,50,0.05)',
    bg_card: 'rgba(255,100,50,0.08)',
    text_primary: '#fff5f0',
    text_secondary: 'rgba(255,245,240,0.7)',
    text_muted: 'rgba(255,245,240,0.4)',
    accent: '#ff6b35',
    border: 'rgba(255,100,50,0.15)',
  },
  forest: {
    bg_primary: '#0a1a0f',
    bg_secondary: 'rgba(34,197,94,0.05)',
    bg_card: 'rgba(34,197,94,0.08)',
    text_primary: '#f0fdf4',
    text_secondary: 'rgba(240,253,244,0.7)',
    text_muted: 'rgba(240,253,244,0.4)',
    accent: '#22c55e',
    border: 'rgba(34,197,94,0.15)',
  },
};

const BASE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@400;600;700&display=swap');
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  :root {
    --bg-primary: #0f0f1a;
    --bg-secondary: rgba(255,255,255,0.05);
    --bg-card: rgba(255,255,255,0.08);
    --text-primary: #ffffff;
    --text-secondary: rgba(255,255,255,0.7);
    --text-muted: rgba(255,255,255,0.4);
    --accent: #6366f1;
    --border: rgba(255,255,255,0.1);
  }
  
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
    overflow: hidden;
  }
  
  .slide-viewport {
    width: 1280px;
    height: 720px;
    position: relative;
    overflow: hidden;
    transform-origin: top left;
  }
`;

const FIT_GUARD_CSS = `
  html, body {
    width: 1280px;
    height: 720px;
    overflow: hidden !important;
  }

  .slide-viewport,
  .slide-viewport * {
    box-sizing: border-box;
    max-width: 100%;
  }

  .slide-viewport {
    max-height: 100%;
    overflow: hidden;
  }

  .slide-viewport h1,
  .slide-viewport h2,
  .slide-viewport h3,
  .slide-viewport p,
  .slide-viewport li,
  .slide-viewport span {
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .slide-viewport img,
  .slide-viewport svg,
  .slide-viewport canvas,
  .slide-viewport video {
    max-width: 100% !important;
    max-height: 100% !important;
    height: auto;
  }

  .slide-viewport pre,
  .slide-viewport code {
    white-space: pre-wrap;
    word-break: break-word;
  }

  .slide-viewport table {
    width: 100%;
    table-layout: fixed;
  }
`;

function sanitizeCodeSlidePayload(html, css) {
  const rawHtml = typeof html === 'string' ? html : '';
  const rawCss = typeof css === 'string' ? css : '';

  let cleanedHtml = rawHtml
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .trim();

  cleanedHtml = cleanedHtml
    .replace(/(?:html\s*,\s*body|\.slide(?:[\s\w\.,:#>\-*]+)?|table)\s*\{[^{}]*\}/gi, '')
    .replace(/\\n/g, ' ')
    .trim();

  const firstTagIndex = cleanedHtml.indexOf('<');
  if (firstTagIndex > 0) {
    const prefix = cleanedHtml.slice(0, firstTagIndex);
    if (['html, body', '.slide', 'table-layout', 'overflow-wrap', 'max-width'].some((t) => prefix.includes(t))) {
      cleanedHtml = cleanedHtml.slice(firstTagIndex);
    }
  }

  cleanedHtml = cleanedHtml.replace(/^\s*(?:[^<{]+\{[^{}]*\}\s*)+/, '').trim();

  if (!cleanedHtml.includes('<') && cleanedHtml.includes('{') && cleanedHtml.includes('}')) {
    cleanedHtml = '';
  }

  if (!cleanedHtml) {
    cleanedHtml = "<div class='slide-viewport'></div>";
  }

  const cleanedCss = rawCss.replace(/<\/?style[^>]*>/gi, '').trim();

  return {
    html: cleanedHtml,
    css: cleanedCss,
  };
}

function CodeSlideRenderer({ html, css, theme = 'midnight', width = 1280, height = 720, scale = 1 }) {
  const iframeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const sanitized = sanitizeCodeSlidePayload(html, css);

  const tokens = DESIGN_TOKENS[theme] || DESIGN_TOKENS.midnight;

  const fullHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    ${BASE_CSS}
    :root {
      --bg-primary: ${tokens.bg_primary};
      --bg-secondary: ${tokens.bg_secondary};
      --bg-card: ${tokens.bg_card};
      --text-primary: ${tokens.text_primary};
      --text-secondary: ${tokens.text_secondary};
      --text-muted: ${tokens.text_muted};
      --accent: ${tokens.accent};
      --border: ${tokens.border};
    }
    ${sanitized.css}
    ${FIT_GUARD_CSS}
  </style>
</head>
<body>
  <div class="slide-viewport">
    ${sanitized.html}
  </div>
</body>
</html>
`;

  useEffect(() => {
    if (iframeRef.current) {
      const iframe = iframeRef.current;
      iframe.srcdoc = fullHtml;
      setLoaded(true);
    }
  }, [fullHtml]);

  return (
    <div 
      className="relative overflow-hidden rounded-xl"
      style={{ 
        width: width * scale, 
        height: height * scale,
        transform: `scale(${scale})`,
        transformOrigin: 'top left'
      }}
    >
      <iframe
        ref={iframeRef}
        title="Slide Preview"
        sandbox="allow-same-origin"
        className="w-full h-full border-0"
        style={{
          width: width,
          height: height,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      />
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      )}
    </div>
  );
}

export default CodeSlideRenderer;
