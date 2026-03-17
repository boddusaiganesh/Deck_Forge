# backend/app/services/universal_render_service.py
"""
Universal Render Service
Handles exporting all renderer types to PPTX/PDF/HTML.
"""

import io
import json
import logging
from typing import Dict, Any, List, Optional

from app.services.render_engine import render_engine

logger = logging.getLogger(__name__)

SLIDE_WIDTH = 1280
SLIDE_HEIGHT = 720


async def render_universal_slide(
    slide_data: Dict[str, Any],
    theme: str = "midnight"
) -> bytes:
    """
    Render a universal slide to PNG bytes.
    
    Supports all renderer types: react, d3, chartjs, mermaid, webgl, etc.
    """
    renderer = slide_data.get("renderer", "html")
    universal_content = slide_data.get("universal_content", {})
    code = universal_content.get("code", "")
    dependencies = universal_content.get("dependencies", [])
    
    html_doc = await _build_universal_html(code, renderer, dependencies, theme)
    
    try:
        png_bytes = await render_engine.render_html_to_png(
            html_doc,
            "",
            theme
        )
        return png_bytes
    except Exception as e:
        logger.error(f"Failed to render {renderer} slide: {e}")
        raise


async def _build_universal_html(
    code: str,
    renderer: str,
    dependencies: List[str],
    theme: str
) -> str:
    """Build the HTML document for a universal slide."""
    
    tokens = _get_theme_tokens(theme)
    
    import_map = _build_import_map(dependencies)
    
    base_html = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {{
      theme: {{
        extend: {{
          colors: {{
            'df-bg': '{tokens['bg_primary']}',
            'df-accent': '{tokens['accent']}',
          }}
        }}
      }}
    }}
  </script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    * {{ margin: 0; padding: 0; box-sizing: border-box; }}
    :root {{
      --df-bg-primary: {tokens['bg_primary']};
      --df-accent: {tokens['accent']};
      --df-text-primary: {tokens['text_primary']};
    }}
    body {{
      font-family: 'Inter', sans-serif;
      background: var(--df-bg-primary);
      color: var(--df-text-primary);
      width: {SLIDE_WIDTH}px;
      height: {SLIDE_HEIGHT}px;
      overflow: hidden;
    }}
    #root {{ width: 100%; height: 100%; }}
  </style>
</head>
<body>
  <div id="root"></div>
</body>
</html>"""
    
    if renderer == "react":
        return _add_react_code(base_html, code, dependencies)
    elif renderer == "d3":
        return _add_d3_code(base_html, code, dependencies)
    elif renderer == "chartjs":
        return _add_chartjs_code(base_html, code, dependencies)
    elif renderer == "mermaid":
        return _add_mermaid_code(base_html, code)
    elif renderer == "katex":
        return _add_katex_code(base_html, code)
    elif renderer == "webgl":
        return _add_webgl_code(base_html, code)
    elif renderer == "canvas":
        return _add_canvas_code(base_html, code)
    elif renderer == "svg":
        return base_html.replace('<div id="root"></div>', f'<div id="root">{code}</div>')
    else:
        return base_html.replace('<div id="root"></div>', f'<div id="root">{code}</div>')


def _build_import_map(dependencies: List[str]) -> Dict[str, str]:
    """Build import map for dependencies."""
    import_map = {
        "imports": {
            "react": "https://esm.sh/react@18.3.1",
            "react-dom": "https://esm.sh/react-dom@18.3.1",
            "react-dom/client": "https://esm.sh/react-dom@18.3.1/client",
        }
    }
    
    dep_urls = {
        "recharts": "https://esm.sh/recharts@2.12.7",
        "chart.js": "https://esm.sh/chart.js@4.4.4",
        "d3": "https://esm.sh/d3@7.9.0",
        "three": "https://esm.sh/three@0.168.0",
        "mermaid": "https://esm.sh/mermaid@10.9.1",
        "katex": "https://esm.sh/katex@0.16.11",
    }
    
    for dep in dependencies:
        if dep in dep_urls:
            import_map["imports"][dep] = dep_urls[dep]
    
    return import_map


def _add_react_code(base_html: str, code: str, dependencies: List[str]) -> str:
    """Add React code to HTML."""
    import_map = _build_import_map(dependencies)
    
    transpiled = _transpile_jsx(code)
    
    mount_script = """
    const root = ReactDOM.createRoot(document.getElementById('root'));
    const App = typeof Slide !== 'undefined' ? Slide : (typeof App !== 'undefined' ? App : null);
    if (App) { root.render(React.createElement(App)); }
    """
    
    html = base_html.replace('</head>', f'''
  <script type="importmap">{json.dumps(import_map)}</script>
</head>''')
    
    html = html.replace('</body>', f'''
  <script type="module">
    {transpiled}
    {mount_script}
  </script>
</body>''')
    
    return html


def _transpile_jsx(code: str) -> str:
    """Simple JSX transpilation (placeholder - would use esbuild in production)."""
    return code.replace('className=', 'className=').replace('</>', '/>')


def _add_d3_code(base_html: str, code: str, dependencies: List[str]) -> str:
    """Add D3 code to HTML."""
    import_map = _build_import_map(["d3"])
    
    html = base_html.replace('</head>', f'''
  <script type="importmap">{json.dumps(import_map)}</script>
</head>''')
    
    html = html.replace('</body>', f'''
  <script type="module">
    import * as d3 from 'd3';
    {code}
  </script>
</body>''')
    
    return html


def _add_chartjs_code(base_html: str, code: str, dependencies: List[str]) -> str:
    """Add Chart.js code to HTML."""
    import_map = _build_import_map(["chart.js"])
    
    html = base_html.replace('</head>', f'''
  <script type="importmap">{json.dumps(import_map)}</script>
</head>''')
    
    html = html.replace('</body>', f'''
  <canvas id="chart" style="width:100%;height:100%"></canvas>
  <script type="module">
    import Chart from 'chart.js/auto';
    {code}
  </script>
</body>''')
    
    return html


def _add_mermaid_code(base_html: str, code: str) -> str:
    """Add Mermaid code to HTML."""
    html = base_html.replace('</head>', '''
  <script type="importmap">
  {
    "imports": {
      "mermaid": "https://esm.sh/mermaid@10.9.1"
    }
  }
  </script>
</head>''')
    
    html = html.replace('</body>', f'''
  <div id="root" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%"></div>
  <script type="module">
    import mermaid from 'mermaid';
    mermaid.initialize({{ startOnLoad: false, theme: 'dark' }});
    const {{ svg }} = await mermaid.render('mermaid-slide', `{code}`);
    document.getElementById('root').innerHTML = svg;
  </script>
</body>''')
    
    return html


def _add_katex_code(base_html: str, code: str) -> str:
    """Add KaTeX code to HTML."""
    html = base_html.replace('</head>', '''
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <script type="importmap">
  {
    "imports": {
      "katex": "https://esm.sh/katex@0.16.11"
    }
  }
  </script>
</head>''')
    
    html = html.replace('</body>', f'''
  <div id="root" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:48px"></div>
  <script type="module">
    import katex from 'katex';
    const html = katex.renderToString(`{code}`, {{ throwOnError: false, displayMode: true }});
    document.getElementById('root').innerHTML = html;
  </script>
</body>''')
    
    return html


def _add_webgl_code(base_html: str, code: str) -> str:
    """Add WebGL/Three.js code to HTML."""
    import_map = _build_import_map(["three"])
    
    html = base_html.replace('</head>', f'''
  <script type="importmap">{json.dumps(import_map)}</script>
</head>''')
    
    html = html.replace('</body>', f'''
  <canvas id="webgl" width="{SLIDE_WIDTH}" height="{SLIDE_HEIGHT}"></canvas>
  <script type="module">
    import * as THREE from 'three';
    const canvas = document.getElementById('webgl');
    const renderer = new THREE.WebGLRenderer({{ canvas, antialias: true }});
    renderer.setSize({SLIDE_WIDTH}, {SLIDE_HEIGHT});
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, {SLIDE_WIDTH}/{SLIDE_HEIGHT}, 0.1, 1000);
    camera.position.z = 5;
    {code}
    renderer.render(scene, camera);
  </script>
</body>''')
    
    return html


def _add_canvas_code(base_html: str, code: str) -> str:
    """Add Canvas code to HTML."""
    html = base_html.replace('</body>', f'''
  <canvas id="canvas" width="{SLIDE_WIDTH}" height="{SLIDE_HEIGHT}" style="display:block"></canvas>
  <script>
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    {code}
  </script>
</body>''')
    
    return html


def _get_theme_tokens(theme: str) -> Dict[str, str]:
    """Get design tokens for a theme."""
    tokens = {
        "midnight": {
            "bg_primary": "#0f0f1a",
            "text_primary": "#ffffff",
            "accent": "#6366f1",
        },
        "arctic": {
            "bg_primary": "#f8fafc",
            "text_primary": "#0f172a",
            "accent": "#2563eb",
        },
        "noir": {
            "bg_primary": "#000000",
            "text_primary": "#ffffff",
            "accent": "#ffffff",
        },
        "ember": {
            "bg_primary": "#1a0a0a",
            "text_primary": "#fff5f0",
            "accent": "#ff6b35",
        },
        "forest": {
            "bg_primary": "#0a1a0f",
            "text_primary": "#f0fdf4",
            "accent": "#22c55e",
        },
    }
    return tokens.get(theme, tokens["midnight"])
