"""
Cache Service
Redis-based caching for AI responses, deck metadata, and session data.
Falls back to in-memory cache when Redis is unavailable.
"""

import os
import json
import hashlib
import logging
from typing import Optional, Any, Dict
from datetime import datetime, timedelta
from functools import wraps
import threading

logger = logging.getLogger(__name__)

# Try to import Redis
try:
    import redis.asyncio as redis
    REDIS_AVAILABLE = True
except ImportError:
    REDIS_AVAILABLE = False


class InMemoryCache:
    """Simple in-memory cache fallback when Redis is unavailable."""
    
    def __init__(self):
        self._cache: Dict[str, tuple[Any, datetime]] = {}
        self._lock = threading.Lock()
        self._max_size = 1000
    
    def get(self, key: str) -> Optional[Any]:
        with self._lock:
            if key in self._cache:
                value, expiry = self._cache[key]
                if datetime.utcnow() < expiry:
                    return value
                else:
                    del self._cache[key]
            return None
    
    def set(self, key: str, value: Any, ttl_seconds: int = 300) -> bool:
        with self._lock:
            if len(self._cache) >= self._max_size:
                # Remove expired items first
                now = datetime.utcnow()
                expired = [k for k, (_, exp) in self._cache.items() if now >= exp]
                for k in expired:
                    del self._cache[k]
                
                # If still full, remove oldest
                if len(self._cache) >= self._max_size:
                    oldest_key = min(self._cache.keys(), key=lambda k: self._cache[k][1])
                    del self._cache[oldest_key]
            
            expiry = datetime.utcnow() + timedelta(seconds=ttl_seconds)
            self._cache[key] = (value, expiry)
            return True
    
    def delete(self, key: str) -> bool:
        with self._lock:
            if key in self._cache:
                del self._cache[key]
                return True
            return False
    
    def exists(self, key: str) -> bool:
        with self._lock:
            if key in self._cache:
                _, expiry = self._cache[key]
                if datetime.utcnow() < expiry:
                    return True
                else:
                    del self._cache[key]
            return False
    
    def clear(self) -> bool:
        with self._lock:
            self._cache.clear()
            return True


class CacheService:
    """
    Caching service with Redis backend and in-memory fallback.
    Handles AI response caching, deck metadata caching, and session caching.
    """
    
    def __init__(self):
        self.redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
        self._redis: Optional[redis.Redis] = None
        self._memory_cache = InMemoryCache()
        self._use_redis = False
        
        if REDIS_AVAILABLE and os.getenv("REDIS_URL"):
            try:
                # Note: In production, use async redis
                # For sync operations, we'll use a simple approach
                logger.info("Redis available, attempting connection")
            except Exception as e:
                logger.warning(f"Redis not available: {e}, using in-memory cache")
        else:
            logger.info("Using in-memory cache (REDIS_URL not set)")
    
    async def connect(self):
        """Connect to Redis (async)."""
        if not REDIS_AVAILABLE:
            return False
        
        try:
            self._redis = redis.from_url(
                self.redis_url,
                encoding="utf-8",
                decode_responses=True
            )
            await self._redis.ping()
            self._use_redis = True
            logger.info("Connected to Redis")
            return True
        except Exception as e:
            logger.warning(f"Failed to connect to Redis: {e}")
            self._use_redis = False
            return False
    
    async def disconnect(self):
        """Disconnect from Redis."""
        if self._redis:
            await self._redis.close()
            self._redis = None
            self._use_redis = False
    
    def _hash_key(self, key: str) -> str:
        """Create a hash for long keys."""
        if len(key) > 200:
            return hashlib.sha256(key.encode()).hexdigest()
        return key
    
    # ─── Generic Cache Operations ──────────────────────────────────────────────
    
    async def get(self, key: str) -> Optional[Any]:
        """Get a value from cache."""
        hashed_key = self._hash_key(key)
        
        if self._use_redis and self._redis:
            try:
                value = await self._redis.get(hashed_key)
                if value:
                    return json.loads(value)
            except Exception as e:
                logger.warning(f"Redis get failed: {e}")
        
        return self._memory_cache.get(hashed_key)
    
    async def set(self, key: str, value: Any, ttl_seconds: int = 300) -> bool:
        """Set a value in cache with TTL."""
        hashed_key = self._hash_key(key)
        serialized = json.dumps(value)
        
        if self._use_redis and self._redis:
            try:
                await self._redis.setex(hashed_key, ttl_seconds, serialized)
                return True
            except Exception as e:
                logger.warning(f"Redis set failed: {e}")
        
        return self._memory_cache.set(hashed_key, value, ttl_seconds)
    
    async def delete(self, key: str) -> bool:
        """Delete a key from cache."""
        hashed_key = self._hash_key(key)
        
        if self._use_redis and self._redis:
            try:
                await self._redis.delete(hashed_key)
                return True
            except Exception as e:
                logger.warning(f"Redis delete failed: {e}")
        
        return self._memory_cache.delete(hashed_key)
    
    async def exists(self, key: str) -> bool:
        """Check if a key exists in cache."""
        hashed_key = self._hash_key(key)
        
        if self._use_redis and self._redis:
            try:
                return await self._redis.exists(hashed_key) > 0
            except Exception as e:
                logger.warning(f"Redis exists failed: {e}")
        
        return self._memory_cache.exists(hashed_key)
    
    async def clear_pattern(self, pattern: str) -> int:
        """Clear all keys matching a pattern."""
        if self._use_redis and self._redis:
            try:
                keys = []
                async for key in self._redis.scan_iter(match=pattern):
                    keys.append(key)
                if keys:
                    return await self._redis.delete(*keys)
            except Exception as e:
                logger.warning(f"Redis clear_pattern failed: {e}")
        
        # For in-memory, we can only clear everything
        if pattern == "*":
            return self._memory_cache.clear()
        
        return 0
    
    # ─── AI Response Caching ───────────────────────────────────────────────────
    
    async def get_ai_response(
        self,
        topic: str,
        config_hash: str
    ) -> Optional[Dict[str, Any]]:
        """Get cached AI response for a topic and config."""
        key = f"ai:response:{config_hash}:{hashlib.md5(topic.encode()).hexdigest()}"
        return await self.get(key)
    
    async def cache_ai_response(
        self,
        topic: str,
        config_hash: str,
        response: Dict[str, Any],
        ttl_seconds: int = 3600  # 1 hour default
    ) -> bool:
        """Cache an AI response."""
        key = f"ai:response:{config_hash}:{hashlib.md5(topic.encode()).hexdigest()}"
        return await self.set(key, response, ttl_seconds)
    
    async def invalidate_ai_cache(self) -> int:
        """Invalidate all AI response caches."""
        return await self.clear_pattern("ai:response:*")
    
    # ─── Outline Caching ──────────────────────────────────────────────────────
    
    async def get_cached_outline(
        self,
        topic: str,
        num_cards: int,
        audience: str,
        style: str
    ) -> Optional[list]:
        """Get cached outline for a generation request."""
        config = f"{topic}:{num_cards}:{audience}:{style}"
        config_hash = hashlib.sha256(config.encode()).hexdigest()
        return await self.get(f"ai:outline:{config_hash}")
    
    async def cache_outline(
        self,
        topic: str,
        num_cards: int,
        audience: str,
        style: str,
        outline: list,
        ttl_seconds: int = 7200  # 2 hours
    ) -> bool:
        """Cache an outline."""
        config = f"{topic}:{num_cards}:{audience}:{style}"
        config_hash = hashlib.sha256(config.encode()).hexdigest()
        return await self.set(f"ai:outline:{config_hash}", outline, ttl_seconds)
    
    # ─── Deck Metadata Caching ─────────────────────────────────────────────────
    
    async def get_deck_metadata(self, deck_id: str) -> Optional[Dict[str, Any]]:
        """Get cached deck metadata."""
        return await self.get(f"deck:meta:{deck_id}")
    
    async def cache_deck_metadata(
        self,
        deck_id: str,
        metadata: Dict[str, Any],
        ttl_seconds: int = 300  # 5 minutes
    ) -> bool:
        """Cache deck metadata."""
        return await self.set(f"deck:meta:{deck_id}", metadata, ttl_seconds)
    
    async def invalidate_deck_cache(self, deck_id: str) -> bool:
        """Invalidate all cache entries for a deck."""
        pattern = f"deck:*:{deck_id}"
        await self.clear_pattern(pattern)
        await self.delete(f"deck:meta:{deck_id}")
        return True
    
    # ─── User Session Caching ─────────────────────────────────────────────────
    
    async def get_user_session(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get cached user session data."""
        return await self.get(f"session:user:{user_id}")
    
    async def cache_user_session(
        self,
        user_id: str,
        session_data: Dict[str, Any],
        ttl_seconds: int = 86400  # 24 hours
    ) -> bool:
        """Cache user session data."""
        return await self.set(f"session:user:{user_id}", session_data, ttl_seconds)
    
    # ─── Rate Limiting ─────────────────────────────────────────────────────────
    
    async def check_rate_limit(
        self,
        key: str,
        max_requests: int,
        window_seconds: int
    ) -> tuple[bool, int]:
        """
        Check if a rate limit is exceeded.
        Returns (allowed, remaining_requests).
        """
        cache_key = f"ratelimit:{key}"
        
        if self._use_redis and self._redis:
            try:
                current = await self._redis.get(cache_key)
                count = int(current) if current else 0
                
                if count >= max_requests:
                    ttl = await self._redis.ttl(cache_key)
                    return False, 0
                
                pipe = self._redis.pipeline()
                pipe.incr(cache_key)
                if count == 0:
                    pipe.expire(cache_key, window_seconds)
                await pipe.execute()
                
                return True, max_requests - count - 1
            except Exception as e:
                logger.warning(f"Redis rate limit check failed: {e}")
        
        # Fallback to memory cache
        current = self._memory_cache.get(cache_key) or 0
        
        if current >= max_requests:
            return False, 0
        
        self._memory_cache.set(cache_key, current + 1, window_seconds)
        return True, max_requests - current - 1
    
    # ─── Template Caching ──────────────────────────────────────────────────────
    
    async def get_templates(self, category: str = None) -> Optional[list]:
        """Get cached templates."""
        key = f"templates:{category or 'all'}"
        return await self.get(key)
    
    async def cache_templates(
        self,
        templates: list,
        category: str = None,
        ttl_seconds: int = 3600  # 1 hour
    ) -> bool:
        """Cache templates."""
        key = f"templates:{category or 'all'}"
        return await self.set(key, templates, ttl_seconds)


# Decorator for caching function results
def cached(ttl_seconds: int = 300, key_func=None):
    """Decorator to cache function results."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache = cache_service
            
            # Build cache key
            if key_func:
                cache_key = key_func(*args, **kwargs)
            else:
                cache_key = f"{func.__name__}:{':'.join(str(a) for a in args)}"
            
            # Try to get from cache
            cached_value = await cache.get(cache_key)
            if cached_value is not None:
                return cached_value
            
            # Call function and cache result
            result = await func(*args, **kwargs)
            if result is not None:
                await cache.set(cache_key, result, ttl_seconds)
            
            return result
        return wrapper
    return decorator


# Singleton instance
cache_service = CacheService()
