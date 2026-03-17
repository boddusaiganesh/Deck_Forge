# backend/app/config.py
import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from backend directory
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


class Settings:
    """Application settings loaded from environment variables."""

    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    UNSPLASH_ACCESS_KEY: str = os.getenv("UNSPLASH_ACCESS_KEY", "")
    CORS_ORIGINS: list[str] = os.getenv(
        "BACKEND_CORS_ORIGINS", "http://localhost:5173"
    ).split(",")

    # Generation defaults
    MAX_RETRIES: int = 3
    AI_TEMPERATURE: float = 0.7
    AI_MODEL: str = "gemini-1.5-flash"

    # API protection
    REQUIRE_API_KEY: bool = os.getenv("BACKEND_REQUIRE_API_KEY", "false").lower() == "true"
    API_ACCESS_KEY: str = os.getenv("BACKEND_API_ACCESS_KEY", "")

    # Simple in-process rate limiting
    RATE_LIMIT_ENABLED: bool = os.getenv("BACKEND_RATE_LIMIT_ENABLED", "true").lower() == "true"
    RATE_LIMIT_PER_MINUTE: int = int(os.getenv("BACKEND_RATE_LIMIT_PER_MINUTE", "120"))
    RATE_LIMIT_GENERATE_PER_MINUTE: int = int(os.getenv("BACKEND_RATE_LIMIT_GENERATE_PER_MINUTE", "20"))

    def validate(self) -> list[str]:
        """Return list of configuration warnings."""
        warnings = []
        if not self.GOOGLE_API_KEY:
            warnings.append("GOOGLE_API_KEY is not set — AI generation will fail")
        if not self.UNSPLASH_ACCESS_KEY:
            warnings.append("UNSPLASH_ACCESS_KEY is not set — images will be skipped")
        if self.REQUIRE_API_KEY and not self.API_ACCESS_KEY:
            warnings.append("BACKEND_REQUIRE_API_KEY is true but BACKEND_API_ACCESS_KEY is not set")
        if self.RATE_LIMIT_PER_MINUTE <= 0:
            warnings.append("BACKEND_RATE_LIMIT_PER_MINUTE should be > 0")
        if self.RATE_LIMIT_GENERATE_PER_MINUTE <= 0:
            warnings.append("BACKEND_RATE_LIMIT_GENERATE_PER_MINUTE should be > 0")
        return warnings


settings = Settings()
