# backend/app/services/universal_validator.py
"""
Universal Code Validator
Validates and sanitizes AI-generated code for all renderer types.
"""

import re
import logging
from typing import List, Tuple, Dict, Any
from dataclasses import dataclass

logger = logging.getLogger(__name__)

ALLOWED_RENDERERS = [
    "html", "react", "svg", "canvas", "webgl",
    "d3", "chartjs", "mermaid", "katex", "python",
    "graphviz", "excalidraw"
]

ALLOWED_DEPENDENCIES = {
    "react", "react-dom", "react-dom/client",
    "recharts", "chart.js", "d3", "d3-selection", "d3-scale",
    "d3-axis", "d3-shape",
    "three", "@react-three/fiber", "@react-three/drei",
    "framer-motion", "motion",
    "mermaid", "@mermaid-js/mermaid",
    "katex",
    "roughjs",
    "lottie-web",
    "tsparticles", "tsparticles-slim",
    "gsap",
    "lucide-react",
    "clsx", "tailwind-merge",
}

DANGEROUS_PATTERNS = [
    (r'<script', "Script tags are not allowed"),
    (r'on\w+\s*=', "Event handlers are not allowed"),
    (r'javascript:', "JavaScript URLs are not allowed"),
    (r'eval\s*\(', "eval() is not allowed"),
    (r'Function\s*\(', "Function constructor is not allowed"),
    (r'fetch\s*\(', "Network requests are not allowed"),
    (r'XMLHttpRequest', "Network requests are not allowed"),
    (r'WebSocket', "WebSocket is not allowed"),
    (r'localStorage', "localStorage is not allowed"),
    (r'sessionStorage', "sessionStorage is not allowed"),
    (r'document\.cookie', "Cookie access is not allowed"),
    (r'window\.open', "Popup windows are not allowed"),
    (r'window\.location', "Navigation is not allowed"),
    (r'import\s*\(\s*[\'"][^\'"]+://', "Dynamic imports to external URLs are not allowed"),
    (r'postMessage\s*\(', "postMessage is not allowed"),
    (r'<iframe', "Iframes are not allowed"),
    (r'<object', "Object tags are not allowed"),
    (r'<embed', "Embed tags are not allowed"),
    (r'<form', "Form elements are not allowed"),
    (r'<input', "Input elements are not allowed"),
    (r'<button', "Button elements are not allowed"),
    (r'data:text/html', "Data URI with HTML is not allowed"),
]

MAX_CODE_SIZE = 100000


@dataclass
class ValidationResult:
    """Result of code validation."""
    valid: bool
    renderer: str
    errors: List[str]
    warnings: List[str]
    sanitized_code: str
    dependencies: List[str]


def _extract_dependencies(code: str) -> List[str]:
    """Extract npm dependencies from code."""
    dependencies = []
    
    import_pattern = r"import\s+.*?\s+from\s+['\"]([^'\"]+)['\"]"
    for match in re.finditer(import_pattern, code):
        dep = match.group(1)
        if not dep.startswith('.') and not dep.startswith('/'):
            # Preserve scoped package names like @react-three/fiber.
            base_dep = dep if dep.startswith('@') else dep.split('/')[0]
            dependencies.append(base_dep)
    
    require_pattern = r"require\s*\(\s*['\"]([^'\"]+)['\"]"
    for match in re.finditer(require_pattern, code):
        dep = match.group(1)
        if not dep.startswith('.') and not dep.startswith('/'):
            base_dep = dep if dep.startswith('@') else dep.split('/')[0]
            dependencies.append(base_dep)
    
    return list(set(dependencies))


def _validate_dependencies(dependencies: List[str]) -> Tuple[List[str], List[str]]:
    """Validate dependencies against allowed list."""
    valid = []
    invalid = []
    
    for dep in dependencies:
        if dep in ALLOWED_DEPENDENCIES:
            valid.append(dep)
        else:
            invalid.append(dep)
    
    return valid, invalid


def _sanitize_code(code: str) -> str:
    """Sanitize dangerous patterns from code."""
    sanitized = code
    
    sanitized = re.sub(r'<script[^>]*>.*?</script>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'<script[^>]*/>', '', sanitized, flags=re.IGNORECASE)
    
    sanitized = re.sub(r'\s*on\w+\s*=\s*["\'][^"\']*["\']', '', sanitized, flags=re.IGNORECASE)
    sanitized = re.sub(r'\s*on\w+\s*=\s*[^\s>]+', '', sanitized, flags=re.IGNORECASE)
    
    sanitized = re.sub(r'javascript:[^\s<>"{}]+', '', sanitized, flags=re.IGNORECASE)
    
    return sanitized


def validate_universal_code(code: str, renderer: str, theme: str = "midnight") -> ValidationResult:
    """
    Validate AI-generated universal code.
    
    Args:
        code: The source code to validate
        renderer: The renderer type (react, d3, etc.)
        theme: The theme name
        
    Returns:
        ValidationResult with validation status and any issues
    """
    errors = []
    warnings = []
    
    if not code or not code.strip():
        errors.append("Code cannot be empty")
        return ValidationResult(
            valid=False,
            renderer=renderer,
            errors=errors,
            warnings=warnings,
            sanitized_code="",
            dependencies=[]
        )
    
    if len(code) > MAX_CODE_SIZE:
        errors.append(f"Code exceeds maximum size: {len(code)} > {MAX_CODE_SIZE}")
    
    if renderer not in ALLOWED_RENDERERS:
        errors.append(f"Invalid renderer type: {renderer}")
    
    for pattern, message in DANGEROUS_PATTERNS:
        if re.search(pattern, code, re.IGNORECASE):
            errors.append(message)
    
    dependencies = _extract_dependencies(code)
    valid_deps, invalid_deps = _validate_dependencies(dependencies)
    
    if invalid_deps:
        warnings.append(f"Unknown dependencies (will be stripped): {invalid_deps}")
    
    sanitized_code = _sanitize_code(code)
    
    if len(sanitized_code) < len(code):
        warnings.append("Some unsafe content was removed")
    
    is_valid = len(errors) == 0
    
    if is_valid:
        logger.info(f"Code validation passed (renderer: {renderer}, deps: {len(valid_deps)})")
    else:
        logger.warning(f"Code validation failed: {errors}")
    
    return ValidationResult(
        valid=is_valid,
        renderer=renderer,
        errors=errors,
        warnings=warnings,
        sanitized_code=sanitized_code,
        dependencies=valid_deps
    )


def validate_universal_slide(slide_data: Dict[str, Any]) -> ValidationResult:
    """
    Validate a universal slide's code.
    
    Args:
        slide_data: The slide data dictionary
        
    Returns:
        ValidationResult
    """
    renderer = slide_data.get("renderer", "html")
    code = slide_data.get("code", "")
    theme = slide_data.get("theme", "midnight")
    
    return validate_universal_code(code, renderer, theme)
