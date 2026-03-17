# backend/app/services/component_library.py
"""
Component Library
Pre-built HTML/CSS components for AI-generated slides.
"""

from typing import Dict, List, Optional

COMPONENT_LIBRARY: Dict[str, Dict] = {
    "charts": {
        "bar_chart": {
            "name": "Bar Chart",
            "html": """<div class="bar-chart">
  {{#each bars}}
  <div class="bar-container">
    <div class="bar" style="height: {{height}}%"></div>
    <span class="label">{{label}}</span>
  </div>
  {{/each}}
</div>""",
            "css": """.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 400px;
  padding: 40px;
  gap: 20px;
}
.bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}
.bar {
  width: 60px;
  background: linear-gradient(180deg, var(--df-accent), var(--df-accent-light));
  border-radius: 8px 8px 0 0;
  transition: height 0.5s ease;
}
.label {
  margin-top: 12px;
  font-size: 14px;
  color: var(--df-text-secondary);
}""",
            "description": "Vertical bar chart for data visualization"
        },
        "pie_chart": {
            "name": "Pie Chart",
            "html": """<div class="pie-chart">
  <div class="pie" style="background: conic-gradient({{colors}});"></div>
  <div class="legend">
    {{#each items}}
    <div class="legend-item">
      <span class="dot" style="background: {{color}}"></span>
      <span>{{label}}</span>
    </div>
    {{/each}}
  </div>
</div>""",
            "css": """.pie-chart {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 60px;
}
.pie {
  width: 300px;
  height: 300px;
  border-radius: 50%;
}
.legend {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
}
.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}""",
            "description": "Pie chart with legend"
        },
        "donut_chart": {
            "name": "Donut Chart",
            "html": """<div class="donut-chart">
  <svg viewBox="0 0 100 100">
    {{#each segments}}
    <circle cx="50" cy="50" r="40" 
      fill="none" 
      stroke="{{color}}" 
      stroke-width="15"
      stroke-dasharray="{{dash}} {{rest}}"
      transform="rotate(-90 50 50)" />
    {{/each}}
  </svg>
  <div class="center-text">{{centerText}}</div>
</div>""",
            "css": """.donut-chart {
  position: relative;
  width: 400px;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}
svg {
  width: 100%;
  height: 100%;
}
.center-text {
  position: absolute;
  font-size: 32px;
  font-weight: bold;
  color: var(--df-text-primary);
}""",
            "description": "Donut chart with center text"
        },
        "line_chart": {
            "name": "Line Chart",
            "html": """<div class="line-chart">
  <svg viewBox="0 0 800 400">
    <polyline 
      points="{{points}}"
      fill="none"
      stroke="var(--df-accent)"
      stroke-width="3"
    />
    {{#each pointsArray}}
    <circle cx="{{x}}" cy="{{y}}" r="6" fill="var(--df-accent)" />
    {{/each}}
  </svg>
</div>""",
            "css": """.line-chart {
  width: 100%;
  height: 100%;
  padding: 20px;
}
svg {
  width: 100%;
  height: 100%;
}""",
            "description": "Line chart for trends"
        }
    },
    
    "diagrams": {
        "flowchart": {
            "name": "Flowchart",
            "html": """<div class="flowchart">
  {{#each steps}}
  <div class="flow-step">
    <div class="step-box">{{title}}</div>
    {{#unless @last}}
    <div class="arrow">↓</div>
    {{/unless}}
  </div>
  {{/each}}
</div>""",
            "css": """.flowchart {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 40px;
}
.flow-step {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.step-box {
  padding: 20px 40px;
  background: var(--df-bg-card);
  border: 2px solid var(--df-border);
  border-radius: 12px;
  font-size: 18px;
  font-weight: 600;
}
.arrow {
  font-size: 24px;
  color: var(--df-accent);
  margin: 8px 0;
}""",
            "description": "Vertical process flowchart"
        },
        "venn_diagram": {
            "name": "Venn Diagram",
            "html": """<div class="venn-diagram">
  <div class="circle a"></div>
  <div class="circle b"></div>
  <div class="circle c"></div>
  <div class="labels">
    <span class="label-a">A</span>
    <span class="label-b">B</span>
    <span class="label-c">C</span>
  </div>
</div>""",
            "css": """.venn-diagram {
  position: relative;
  width: 500px;
  height: 400px;
}
.circle {
  position: absolute;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  opacity: 0.7;
}
.circle.a {
  left: 60px;
  top: 60px;
  background: rgba(99, 102, 241, 0.6);
}
.circle.b {
  right: 60px;
  top: 60px;
  background: rgba(236, 72, 153, 0.6);
}
.circle.c {
  left: 50%;
  top: 140px;
  transform: translateX(-50%);
  width: 180px;
  height: 180px;
  background: rgba(34, 197, 94, 0.6);
}
.labels span {
  position: absolute;
  font-size: 24px;
  font-weight: bold;
  color: white;
}
.label-a { left: 120px; top: 80px; }
.label-b { right: 120px; top: 80px; }
.label-c { left: 50%; top: 200px; transform: translateX(-50%); }""",
            "description": "Three-circle Venn diagram"
        },
        "timeline": {
            "name": "Timeline",
            "html": """<div class="timeline">
  <div class="line"></div>
  {{#each events}}
  <div class="event {{position}}">
    <div class="marker"></div>
    <div class="content">
      <span class="year">{{year}}</span>
      <span class="title">{{title}}</span>
    </div>
  </div>
  {{/each}}
</div>""",
            "css": """.timeline {
  position: relative;
  padding: 40px;
}
.line {
  position: absolute;
  left: 50%;
  top: 40px;
  bottom: 40px;
  width: 2px;
  background: var(--df-border);
  transform: translateX(-50%);
}
.event {
  display: flex;
  align-items: center;
  margin: 30px 0;
  position: relative;
}
.event.left { flex-direction: row-reverse; }
.marker {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--df-accent);
  z-index: 1;
}
.content {
  padding: 20px;
  background: var(--df-bg-card);
  border-radius: 12px;
  flex: 1;
  margin: 0 30px;
}
.year {
  display: block;
  font-size: 14px;
  color: var(--df-accent);
  font-weight: 600;
}
.title {
  display: block;
  font-size: 18px;
  margin-top: 4px;
}""",
            "description": "Vertical timeline"
        }
    },
    
    "ui_elements": {
        "glass_card": {
            "name": "Glassmorphism Card",
            "html": """<div class="glass-card">
  <div class="icon">{{icon}}</div>
  <h3>{{title}}</h3>
  <p>{{description}}</p>
</div>""",
            "css": """.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  transition: transform 0.3s ease;
}
.glass-card:hover {
  transform: translateY(-8px);
}
.icon {
  font-size: 48px;
  margin-bottom: 20px;
}
h3 {
  font-size: 24px;
  margin-bottom: 12px;
}
p {
  color: var(--df-text-secondary);
  line-height: 1.6;
}""",
            "description": "Glassmorphism card with blur effect"
        },
        "gradient_border": {
            "name": "Gradient Border Card",
            "html": """<div class="gradient-border-card">
  <div class="content">
    <h3>{{title}}</h3>
    <p>{{description}}</p>
  </div>
</div>""",
            "css": """.gradient-border-card {
  background: var(--df-bg-primary);
  border-radius: 16px;
  padding: 3px;
  background: linear-gradient(135deg, var(--df-accent), var(--df-accent-light));
}
.content {
  background: var(--df-bg-primary);
  border-radius: 14px;
  padding: 30px;
}
h3 {
  font-size: 22px;
  margin-bottom: 10px;
}
p {
  color: var(--df-text-secondary);
}""",
            "description": "Card with gradient border"
        },
        "stat_card": {
            "name": "Stat Card",
            "html": """<div class="stat-card">
  <span class="value">{{value}}</span>
  <span class="label">{{label}}</span>
</div>""",
            "css": """.stat-card {
  background: var(--df-bg-card);
  border: 1px solid var(--df-border);
  border-radius: 16px;
  padding: 30px;
  text-align: center;
}
.value {
  display: block;
  font-size: 56px;
  font-weight: 800;
  color: var(--df-accent);
  line-height: 1;
}
.label {
  display: block;
  font-size: 14px;
  color: var(--df-text-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 8px;
}""",
            "description": "Large number stat display"
        },
        "feature_grid": {
            "name": "Feature Grid",
            "html": """<div class="feature-grid">
  {{#each features}}
  <div class="feature-item">
    <span class="icon">{{icon}}</span>
    <h4>{{title}}</h4>
    <p>{{description}}</p>
  </div>
  {{/each}}
</div>""",
            "css": """.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.feature-item {
  background: var(--df-bg-card);
  border: 1px solid var(--df-border);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s ease;
}
.feature-item:hover {
  border-color: var(--df-accent);
}
.icon {
  font-size: 32px;
  display: block;
  margin-bottom: 16px;
}
h4 {
  font-size: 18px;
  margin-bottom: 8px;
}
p {
  font-size: 14px;
  color: var(--df-text-secondary);
  line-height: 1.5;
}""",
            "description": "3-column feature grid"
        }
    },
    
    "visual_effects": {
        "particle_background": {
            "name": "Particle Background",
            "html": """<div class="particle-bg">
  {{#each particles}}
  <div class="particle" style="left: {{x}}%; top: {{y}}%; width: {{size}}px; height: {{size}}px; opacity: {{opacity}}"></div>
  {{/each}}
</div>""",
            "css": """.particle-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.particle {
  position: absolute;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: float 20s infinite;
}
@keyframes float {
  0%, 100% { transform: translateY(0) translateX(0); }
  25% { transform: translateY(-30px) translateX(10px); }
  50% { transform: translateY(-10px) translateX(-10px); }
  75% { transform: translateY(-20px) translateX(5px); }
}""",
            "description": "Animated particle background"
        },
        "mesh_gradient": {
            "name": "Mesh Gradient",
            "html": """<div class="mesh-gradient"></div>""",
            "css": """.mesh-gradient {
  background: 
    radial-gradient(at 40% 20%, var(--df-accent) 0px, transparent 50%),
    radial-gradient(at 80% 0%, var(--df-accent-light) 0px, transparent 50%),
    radial-gradient(at 0% 50%, rgba(236, 72, 153, 0.5) 0px, transparent 50%),
    radial-gradient(at 80% 50%, rgba(34, 197, 94, 0.5) 0px, transparent 50%),
    radial-gradient(at 0% 100%, var(--df-accent) 0px, transparent 50%),
    radial-gradient(at 80% 100%, var(--df-accent-light) 0px, transparent 50%);
  background-size: 200% 200%;
  animation: meshMove 15s ease infinite;
}
@keyframes meshMove {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}""",
            "description": "Animated mesh gradient background"
        },
        "grid_pattern": {
            "name": "Grid Pattern",
            "html": """<div class="grid-pattern"></div>""",
            "css": """.grid-pattern {
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
}""",
            "description": "Subtle grid overlay pattern"
        },
        "aurora_effect": {
            "name": "Aurora Effect",
            "html": """<div class="aurora">
  <div class="aurora-layer layer-1"></div>
  <div class="aurora-layer layer-2"></div>
  <div class="aurora-layer layer-3"></div>
</div>""",
            "css": """.aurora {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.aurora-layer {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.5;
}
.layer-1 {
  width: 600px;
  height: 600px;
  background: var(--df-accent);
  top: -200px;
  left: -100px;
  animation: aurora1 10s ease-in-out infinite;
}
.layer-2 {
  width: 500px;
  height: 500px;
  background: var(--df-accent-light);
  top: 100px;
  right: -100px;
  animation: aurora2 12s ease-in-out infinite;
}
.layer-3 {
  width: 400px;
  height: 400px;
  background: rgba(236, 72, 153, 0.5);
  bottom: -100px;
  left: 30%;
  animation: aurora3 14s ease-in-out infinite;
}
@keyframes aurora1 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(100px, 50px); }
}
@keyframes aurora2 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(-80px, 30px); }
}
@keyframes aurora3 {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(50px, -40px); }
}""",
            "description": "Animated aurora/borealis effect"
        }
    }
}


def get_components_by_category(category: str) -> Dict:
    """Get all components in a category."""
    return COMPONENT_LIBRARY.get(category, {})


def get_all_components() -> Dict:
    """Get all components."""
    return COMPONENT_LIBRARY


def get_component(component_id: str) -> Optional[Dict]:
    """Get a specific component by ID."""
    for category in COMPONENT_LIBRARY.values():
        if component_id in category:
            return category[component_id]
    return None


def get_component_css(component_id: str) -> str:
    """Get CSS for a component."""
    component = get_component(component_id)
    return component.get("css", "") if component else ""


def get_component_html(component_id: str) -> str:
    """Get HTML template for a component."""
    component = get_component(component_id)
    return component.get("html", "") if component else ""


def list_all_component_ids() -> List[str]:
    """List all available component IDs."""
    ids = []
    for category in COMPONENT_LIBRARY.values():
        ids.extend(category.keys())
    return ids
