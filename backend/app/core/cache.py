"""Lightweight, thread-safe, per-process in-memory TTL cache for public GET endpoints."""

from __future__ import annotations

import logging
import threading
import time
from collections import OrderedDict
from collections.abc import Callable
from typing import Any, TypeVar

T = TypeVar("T")

logger = logging.getLogger("app.cache")

DEFAULT_CACHE_TTL_SECONDS = 300  # 5 minutes
DEFAULT_MAX_ENTRIES = 256


class _InFlightSlot:
    """Coordinates concurrent cache misses for the same key."""

    def __init__(self) -> None:
        self.event = threading.Event()
        self.value: Any = None
        self.error: BaseException | None = None


class InMemoryTTLCache:
    """Thread-safe LRU + TTL cache with singleflight miss deduplication."""

    def __init__(
        self,
        ttl_seconds: int = DEFAULT_CACHE_TTL_SECONDS,
        max_entries: int = DEFAULT_MAX_ENTRIES,
    ) -> None:
        self._ttl_seconds = ttl_seconds
        self._max_entries = max_entries
        self._lock = threading.Lock()
        self._store: OrderedDict[str, tuple[float, Any]] = OrderedDict()
        self._in_flight: dict[str, _InFlightSlot] = {}

    def _prune_expired_locked(self, now: float) -> None:
        expired_keys = [
            k for k, (expires_at, _) in self._store.items() if now >= expires_at
        ]
        for k in expired_keys:
            self._store.pop(k, None)

    def get_or_load(
        self,
        key: str,
        loader: Callable[[], T],
        ttl_seconds: int | None = None,
    ) -> T:
        """Return cached value or execute loader once for concurrent misses."""
        start = time.perf_counter()
        now = time.monotonic()
        ttl = ttl_seconds if ttl_seconds is not None else self._ttl_seconds

        slot: _InFlightSlot | None = None
        is_leader = False

        with self._lock:
            entry = self._store.get(key)
            if entry is not None:
                expires_at, cached_value = entry
                if now < expires_at:
                    self._store.move_to_end(key)
                    elapsed_ms = (time.perf_counter() - start) * 1000
                    logger.info("cache=HIT key=%s elapsed_ms=%.2f", key, elapsed_ms)
                    return cached_value
                self._store.pop(key, None)

            existing_slot = self._in_flight.get(key)
            if existing_slot is not None:
                slot = existing_slot
            else:
                slot = _InFlightSlot()
                self._in_flight[key] = slot
                is_leader = True

        if not is_leader:
            slot.event.wait()
            if slot.error is not None:
                raise slot.error
            elapsed_ms = (time.perf_counter() - start) * 1000
            logger.info("cache=COALESCED key=%s elapsed_ms=%.2f", key, elapsed_ms)
            return slot.value

        db_start = time.perf_counter()
        try:
            value = loader()
            db_ms = (time.perf_counter() - db_start) * 1000
        except BaseException as exc:
            slot.error = exc
            with self._lock:
                self._in_flight.pop(key, None)
            slot.event.set()
            raise

        with self._lock:
            now_after = time.monotonic()
            self._prune_expired_locked(now_after)
            self._store[key] = (now_after + ttl, value)
            self._store.move_to_end(key)
            while len(self._store) > self._max_entries:
                self._store.popitem(last=False)
            self._in_flight.pop(key, None)

        slot.value = value
        slot.event.set()

        total_ms = (time.perf_counter() - start) * 1000
        logger.info(
            "cache=MISS key=%s db_ms=%.2f total_ms=%.2f",
            key,
            db_ms,
            total_ms,
        )
        return value

    def invalidate_prefixes(self, *prefixes: str) -> int:
        """Remove all cached entries whose keys start with any given prefix."""
        if not prefixes:
            return 0
        removed = 0
        with self._lock:
            keys_to_delete = [
                k for k in self._store if any(k.startswith(p) for p in prefixes)
            ]
            for k in keys_to_delete:
                self._store.pop(k, None)
                removed += 1
        if removed:
            logger.info("cache=INVALIDATE prefixes=%s removed=%d", prefixes, removed)
        return removed

    def clear(self) -> None:
        with self._lock:
            self._store.clear()


public_cache = InMemoryTTLCache(
    ttl_seconds=DEFAULT_CACHE_TTL_SECONDS,
    max_entries=DEFAULT_MAX_ENTRIES,
)


def make_cache_key(namespace: str, **params: Any) -> str:
    """Build a deterministic cache key including all normalized query parameters."""
    ordered = "&".join(
        f"{k}={repr(params[k])}" for k in sorted(params.keys())
    )
    return f"{namespace}:{ordered}"
