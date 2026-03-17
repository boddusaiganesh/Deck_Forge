// frontend/src/services/UniversalRuntimeEngine.js
// Universal Runtime Engine - Executes ANY language for slide rendering

import esbuildWasm from 'esbuild-wasm';

const SLIDE_WIDTH = 1280;
const SLIDE_HEIGHT = 720;
const RENDER_TIMEOUT = 10000;

export const RENDERER_TYPES = {
  HTML: 'html',
  REACT: 'react',
  SVG: 'svg',
  CANVAS: 'canvas',
  WEBGL: 'webgl',
  D3: 'd3',
  CHARTJS: 'chartjs',
  MERMAID: 'mermaid',
  KATEX: 'katex',
  PYTHON: 'python',
  GRAPHVIZ: 'graphviz',
  EXCALIDRAW: 'excalidraw',
};

export const ALLOWED_DEPENDENCIES = [
  'react', 'react-dom', 'react-dom/client',
  'recharts', 'chart.js', 'd3', 'd3-selection', 'd3-scale', 'd3-axis', 'd3-shape',
  'three', '@react-three/fiber', '@react-three/drei',
  'framer-motion', 'motion',
  'mermaid', '@mermaid-js/mermaid',
  'katex',
  'roughjs',
  'lottie-web',
  'tsparticles', 'tsparticles-slim',
  'gsap',
  'lucide-react',
  'clsx', 'tailwind-merge',
];

const IMPORT_MAP = {
  imports: {
    'react': 'https://esm.sh/react@18.3.1',
    'react-dom': 'https://esm.sh/react-dom@18.3.1',
    'react-dom/client': 'https://esm.sh/react-dom@18.3.1/client',
    'recharts': 'https://esm.sh/recharts@2.12.7',
    'chart.js': 'https://esm.sh/chart.js@4.4.4',
    'd3': 'https://esm.sh/d3@7.9.0',
    'd3-selection': 'https://esm.sh/d3-selection@3.0.0',
    'd3-scale': 'https://esm.sh/d3-scale@3.3.0',
    'd3-axis': 'https://esm.sh/d3-axis@3.0.0',
    'd3-shape': 'https://esm.sh/d3-shape@3.2.0',
    'three': 'https://esm.sh/three@0.168.0',
    'framer-motion': 'https://esm.sh/framer-motion@11.5.4',
    'mermaid': 'https://esm.sh/mermaid@10.9.1',
    'katex': 'https://esm.sh/katex@0.16.11',
    'roughjs': 'https://esm.sh/roughjs@4.6.6',
    'lottie-web': 'https://esm.sh/lottie-web@5.12.2',
    'tsparticles': 'https://esm.sh/tsparticles@3.4.0',
    'tsparticles-slim': 'https://esm.sh/tsparticles-slim@3.4.0',
    'gsap': 'https://esm.sh/gsap@3.12.5',
    'lucide-react': 'https://esm.sh/lucide-react@0.441.0',
    'clsx': 'https://esm.sh/clsx@2.1.1',
  }
};

const DESIGN_TOKENS = {
  midnight: {
    bg_primary: '#0f0f1a',
    bg_secondary: 'rgba(255,255,255,0.05)',
    bg_card: 'rgba(255,255,255,0.08)',
    text_primary: '#ffffff',
    text_secondary: 'rgba(255,255,255,0.7)',
    text_muted: 'rgba(255,255,255,0.4)',
    accent: '#6366f1',
    accent_light: '#818cf8',
    accent_dark: '#4f46e5',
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
    accent_light: '#60a5fa',
    accent_dark: '#1d4ed8',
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
    accent_light: '#f5f5f5',
    accent_dark: '#e5e5e5',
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
    accent_light: '#ff8c5a',
    accent_dark: '#e55a2b',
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
    accent_light: '#4ade80',
    accent_dark: '#16a34a',
    border: 'rgba(34,197,94,0.15)',
  },
};

class UniversalRuntimeEngine {
  constructor() {
    this.esbuildInitialized = false;
    this.cache = new Map();
    this.renderTimeouts = new Map();
  }

  async initialize() {
    if (this.esbuildInitialized) return;
    
    try {
      await esbuildWasm.initialize({
        worker: true,
        wasmURL: 'https://esm.sh/esbuild-wasm@0.21.5/esbuild.wasm',
      });
      this.esbuildInitialized = true;
      console.log('esbuild-wasm initialized');
    } catch (error) {
      console.error('Failed to initialize esbuild-wasm:', error);
      throw error;
    }
  }

  getTokens(theme = 'midnight') {
    return DESIGN_TOKENS[theme] || DESIGN_TOKENS.midnight;
  }

  generateCSSVariables(theme = 'midnight') {
    const tokens = this.getTokens(theme);
    return `
      :root {
        --df-bg-primary: ${tokens.bg_primary};
        --df-bg-secondary: ${tokens.bg_secondary};
        --df-bg-card: ${tokens.bg_card};
        --df-text-primary: ${tokens.text_primary};
        --df-text-secondary: ${tokens.text_secondary};
        --df-text-muted: ${tokens.text_muted};
        --df-accent: ${tokens.accent};
        --df-accent-light: ${tokens.accent_light};
        --df-accent-dark: ${tokens.accent_dark};
        --df-border: ${tokens.border};
      }
    `;
  }

  async transpileJSX(code) {
    await this.initialize();
    
    try {
      const result = await esbuildWasm.transform(code, {
        loader: 'jsx',
        jsx: 'automatic',
        target: 'es2020',
        format: 'esm',
        minify: false,
        sourcemap: false,
      });
      
      return result.code;
    } catch (error) {
      console.error('JSX transpilation error:', error);
      throw error;
    }
  }

  validateDependencies(dependencies) {
    const invalid = dependencies.filter(dep => !ALLOWED_DEPENDENCIES.includes(dep));
    if (invalid.length > 0) {
      console.warn('Blocked invalid dependencies:', invalid);
    }
    return dependencies.filter(dep => ALLOWED_DEPENDENCIES.includes(dep));
  }

  buildImportMap(dependencies) {
    const map = { ...IMPORT_MAP };
    const validDeps = this.validateDependencies(dependencies);
    
    validDeps.forEach(dep => {
      if (!map.imports[dep]) {
        map.imports[dep] = `https://esm.sh/${dep}@latest`;
      }
    });
    
    return map;
  }

  createBaseHTML(theme = 'midnight') {
    const tokens = this.getTokens(theme);
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=1280, height=720">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            'df-bg-primary': '${tokens.bg_primary}',
            'df-bg-secondary': '${tokens.bg_secondary}',
            'df-bg-card': '${tokens.bg_card}',
            'df-text-primary': '${tokens.text_primary}',
            'df-text-secondary': '${tokens.text_secondary}',
            'df-accent': '${tokens.accent}',
          }
        }
      }
    }
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    ${this.generateCSSVariables(theme)}
    body {
      font-family: 'Inter', sans-serif;
      background: var(--df-bg-primary);
      color: var(--df-text-primary);
      width: ${SLIDE_WIDTH}px;
      height: ${SLIDE_HEIGHT}px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #root { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="root"></div>
</body>
</html>`;
  }

  async renderHTMLSlide(code, css, theme = 'midnight') {
    const html = this.createBaseHTML(theme);
    const styledHTML = html.replace('</head>', `
  <style>${css}</style>
</head>`).replace('<div id="root"></div>', `
  <div id="root">${code}</div>
`);

    return styledHTML;
  }

  async renderReactSlide(code, dependencies = [], theme = 'midnight') {
    await this.initialize();
    
    let transpiledCode = code;
    try {
      transpiledCode = await this.transpileJSX(code);
    } catch (e) {
      console.warn('JSX transpilation failed, using raw code:', e);
    }

    transpiledCode = this.rewriteImports(transpiledCode, dependencies);
    
    const autoMount = `
      const root = ReactDOM.createRoot(document.getElementById('root'));
      const App = typeof Slide !== 'undefined' ? Slide : (typeof App !== 'undefined' ? App : null);
      if (App) {
        root.render(React.createElement(App));
      }
    `;

    const importMap = this.buildImportMap(['react', 'react-dom', ...dependencies]);
    
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <script type="importmap">${JSON.stringify(importMap)}</script>
</head>`).replace('</body>', `
  <script type="module">
    ${transpiledCode}
    ${autoMount}
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`);

    return fullHTML;
  }

  rewriteImports(code, dependencies) {
    let result = code;
    
    dependencies.forEach(dep => {
      if (IMPORT_MAP.imports[dep]) {
        const regex = new RegExp(`from ['"]${dep}['"]|require\\(['"]${dep}['"]\\)`, 'g');
        result = result.replace(regex, `from '${IMPORT_MAP.imports[dep]}'`);
      }
    });

    return result;
  }

  async renderSVGSlide(code, theme = 'midnight') {
    const html = this.createBaseHTML(theme);
    const styledHTML = html.replace('</head>', `
  <style>
    svg { width: 100%; height: 100%; }
  </style>
</head>`).replace('<div id="root"></div>', `
  <div id="root">${code}</div>
`);

    return styledHTML;
  }

  async renderCanvasSlide(code, theme = 'midnight') {
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <style>
    canvas { display: block; }
  </style>
</head>`).replace('<div id="root"></div>', `
  <canvas id="canvas" width="${SLIDE_WIDTH}" height="${SLIDE_HEIGHT}"></canvas>
  <script type="module">
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    ${code}
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`.replace('</body>', ''));

    return fullHTML;
  }

  async renderWebGLSlide(code, theme = 'midnight') {
    const importMap = this.buildImportMap(['three']);
    
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <script type="importmap">${JSON.stringify(importMap)}</script>
</head>`).replace('<div id="root"></div>', `
  <canvas id="webgl-canvas" width="${SLIDE_WIDTH}" height="${SLIDE_HEIGHT}"></canvas>
  <script type="module">
    import * as THREE from 'three';
    const canvas = document.getElementById('webgl-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(${SLIDE_WIDTH}, ${SLIDE_HEIGHT});
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, ${SLIDE_WIDTH}/${SLIDE_HEIGHT}, 0.1, 1000);
    camera.position.z = 5;
    ${code}
    renderer.render(scene, camera);
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`.replace('</body>', ''));

    return fullHTML;
  }

  async renderD3Slide(code, theme = 'midnight') {
    const importMap = this.buildImportMap(['d3']);
    
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <script type="importmap">${JSON.stringify(importMap)}</script>
</head>`).replace('<div id="root"></div>', `
  <div id="root" style="width: 100%; height: 100%;"></div>
  <script type="module">
    import * as d3 from 'd3';
    ${code}
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`.replace('</body>', ''));

    return fullHTML;
  }

  async renderChartJSSlide(code, theme = 'midnight') {
    const importMap = this.buildImportMap(['chart.js']);
    
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <script type="importmap">${JSON.stringify(importMap)}</script>
</head>`).replace('<div id="root"></div>', `
  <canvas id="chart"></canvas>
  <script type="module">
    import Chart from 'chart.js/auto';
    ${code}
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`.replace('</body>', ''));

    return fullHTML;
  }

  async renderMermaidSlide(code, theme = 'midnight') {
    const importMap = this.buildImportMap(['mermaid']);
    const tokens = this.getTokens(theme);
    
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <script type="importmap">${JSON.stringify(importMap)}</script>
</head>`).replace('<div id="root"></div>', `
  <div id="root" class="flex items-center justify-center w-full h-full"></div>
  <script type="module">
    import mermaid from 'mermaid';
    mermaid.initialize({ 
      startOnLoad: false,
      theme: 'dark',
      themeVariables: {
        primaryColor: '${tokens.accent}',
        primaryTextColor: '${tokens.text_primary}',
        primaryBorderColor: '${tokens.border}',
        lineColor: '${tokens.text_secondary}',
      }
    });
    const { svg } = await mermaid.render('mermaid-${Date.now()}', \`${code}\`);
    document.getElementById('root').innerHTML = svg;
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`.replace('</body>', ''));

    return fullHTML;
  }

  async renderKaTeXSlide(code, theme = 'midnight') {
    const importMap = this.buildImportMap(['katex']);
    const tokens = this.getTokens(theme);
    
    const html = this.createBaseHTML(theme);
    const fullHTML = html.replace('</head>', `
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <script type="importmap">${JSON.stringify(importMap)}</script>
</head>`).replace('<div id="root"></div>', `
  <div id="root" class="flex items-center justify-center w-full h-full text-4xl"></div>
  <script type="module">
    import katex from 'katex';
    const html = katex.renderToString(\`${code}\`, {
      throwOnError: false,
      displayMode: true,
    });
    document.getElementById('root').innerHTML = html;
    window.parent.postMessage({ type: 'slide-rendered' }, '*');
  </script>
</body>`.replace('</body>', ''));

    return fullHTML;
  }

  async renderSlide(slide, theme = 'midnight') {
    const { renderer = 'html', code = '', dependencies = [] } = slide;

    switch (renderer) {
      case RENDERER_TYPES.HTML:
        return this.renderHTMLSlide(code, '', theme);
      case RENDERER_TYPES.REACT:
        return this.renderReactSlide(code, dependencies, theme);
      case RENDERER_TYPES.SVG:
        return this.renderSVGSlide(code, theme);
      case RENDERER_TYPES.CANVAS:
        return this.renderCanvasSlide(code, theme);
      case RENDERER_TYPES.WEBGL:
        return this.renderWebGLSlide(code, theme);
      case RENDERER_TYPES.D3:
        return this.renderD3Slide(code, theme);
      case RENDERER_TYPES.CHARTJS:
        return this.renderChartJSSlide(code, theme);
      case RENDERER_TYPES.MERMAID:
        return this.renderMermaidSlide(code, theme);
      case RENDERER_TYPES.KATEX:
        return this.renderKaTeXSlide(code, theme);
      default:
        return this.renderHTMLSlide(code, '', theme);
    }
  }

  validateCode(code, renderer) {
    const dangerousPatterns = [
      /fetch\s*\(/,
      /XMLHttpRequest/,
      /WebSocket/,
      /localStorage/,
      /sessionStorage/,
      /document\.cookie/,
      /window\.open/,
      /window\.location/,
      /eval\s*\(/,
      /Function\s*\(/,
      /postMessage\s*\(/,
      /import\s*\(\s*['"`]/,
    ];

    const warnings = [];
    dangerousPatterns.forEach(pattern => {
      if (pattern.test(code)) {
        warnings.push(`Potentially dangerous pattern detected: ${pattern.source}`);
      }
    });

    if (code.length > 100000) {
      warnings.push('Code exceeds maximum size limit');
    }

    return warnings;
  }
}

export const runtimeEngine = new UniversalRuntimeEngine();
export default runtimeEngine;
