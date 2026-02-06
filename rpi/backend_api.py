from __future__ import annotations

import json
import os
import time
from typing import Any, Dict, Optional
from urllib import request, error

# Set your server base URL here or via env var.
# Default is HTTP based on the current dev server setup.
# BASE_URL = os.getenv("BACKEND_BASE_URL", "https://ssafya101.duckdns.org/backend")
BASE_URL = os.getenv("BACKEND_BASE_URL", "http://localhost:8000/backend")
DEBUG_HTTP = os.getenv("BACKEND_DEBUG", "").strip().lower() in (
    "1",
    "true",
    "yes",
    "y",
    "on",
)

# Fill in endpoints you plan to use.
ENDPOINTS = {
    "health": "/health",
    "temperature_latest": "/temperature/events/latest",
    "temperature_action": "/temperature/events/{event_id}/actions",
    "temperature_device": "/temperature/device",
    "temperature_alert_device": "/alert/device",
    "admin_policies_latest": "/admin/policies/latest",
    "inventory_list": "/inventory",
    "inventory_update": "/inventory/{instance_id}",
    "inventory_timeline": "/inventory/{instance_id}/timeline",
    "user": "/user/{user_id}",
    "user_tag": "/user/tag",
}


def build_url(endpoint: str) -> str:
    if not BASE_URL:
        raise ValueError("BASE_URL is empty. Set BACKEND_BASE_URL or edit BASE_URL.")
    if not endpoint.startswith("/"):
        endpoint = "/" + endpoint
    return BASE_URL.rstrip("/") + endpoint


class BackendApiClient:
    def __init__(self, timeout_s: float = 5.0) -> None:
        self.timeout_s = timeout_s

    def _read_http_error_body(self, exc: error.HTTPError) -> str:
        try:
            body = exc.read()
        except Exception:
            return ""
        if not body:
            return ""
        if isinstance(body, bytes):
            return body.decode("utf-8", errors="replace")
        return str(body)

    def _format_http_error(self, exc: error.HTTPError, url: str) -> str:
        body = self._read_http_error_body(exc)
        if body:
            return f"HTTP {exc.code} for {url} body={body}"
        return f"HTTP {exc.code} for {url}"

    def get(self, endpoint: str) -> Dict[str, Any]:
        url = build_url(endpoint)
        req = request.Request(url, method="GET")
        try:
            with request.urlopen(req, timeout=self.timeout_s) as resp:
                body = resp.read().decode("utf-8", errors="replace")
                return json.loads(body) if body else {}
        except error.HTTPError as exc:
            raise RuntimeError(self._format_http_error(exc, url)) from exc

    def post_json(self, endpoint: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        url = build_url(endpoint)
        data = json.dumps(payload).encode("utf-8")
        req = request.Request(
            url,
            data=data,
            method="POST",
            headers={"Content-Type": "application/json"},
        )
        if DEBUG_HTTP:
            print(f"[DEBUG] HTTP POST {url} payload={payload}")
        t0 = time.time()
        try:
            with request.urlopen(req, timeout=self.timeout_s) as resp:
                raw = resp.read()
                body = raw.decode("utf-8", errors="replace") if raw else ""
                if DEBUG_HTTP:
                    dt_ms = (time.time() - t0) * 1000.0
                    status = getattr(resp, "status", resp.getcode())
                    print(
                        f"[DEBUG] HTTP {status} {url} ms={dt_ms:.1f} body={body}"
                    )
                return json.loads(body) if body else {}
        except error.HTTPError as exc:
            if DEBUG_HTTP:
                dt_ms = (time.time() - t0) * 1000.0
                body = self._read_http_error_body(exc)
                print(
                    f"[DEBUG] HTTP ERROR {exc.code} {url} ms={dt_ms:.1f} body={body}"
                )
            raise RuntimeError(self._format_http_error(exc, url)) from exc
        except error.URLError as exc:
            if DEBUG_HTTP:
                dt_ms = (time.time() - t0) * 1000.0
                print(f"[DEBUG] HTTP URL ERROR {url} ms={dt_ms:.1f} err={exc}")
            raise

    def health_check(self) -> Dict[str, Any]:
        return self.get(ENDPOINTS["health"])

    def send_telemetry(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        raise NotImplementedError("Telemetry endpoint schema not provided yet.")

    def get_temperature_latest(self) -> Dict[str, Any]:
        return self.get(ENDPOINTS["temperature_latest"])

    def post_temperature_action(self, event_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        endpoint = ENDPOINTS["temperature_action"].format(event_id=event_id)
        return self.post_json(endpoint, payload)

    def post_temperature_device(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        return self.post_json(ENDPOINTS["temperature_device"], payload)

    def post_temperature_alert_device(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        return self.post_json(ENDPOINTS["temperature_alert_device"], payload)

    def get_admin_policies_latest(self) -> Dict[str, Any]:
        return self.get(ENDPOINTS["admin_policies_latest"])

    def get_inventory_list(self) -> Dict[str, Any]:
        return self.get(ENDPOINTS["inventory_list"])

    def patch_json(self, endpoint: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        url = build_url(endpoint)
        data = json.dumps(payload).encode("utf-8")
        req = request.Request(
            url,
            data=data,
            method="PATCH",
            headers={"Content-Type": "application/json"},
        )
        try:
            with request.urlopen(req, timeout=self.timeout_s) as resp:
                body = resp.read().decode("utf-8", errors="replace")
                return json.loads(body) if body else {}
        except error.HTTPError as exc:
            raise RuntimeError(self._format_http_error(exc, url)) from exc

    def patch_inventory(self, instance_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        endpoint = ENDPOINTS["inventory_update"].format(instance_id=instance_id)
        return self.patch_json(endpoint, payload)

    def get_inventory_timeline(self, instance_id: str) -> Dict[str, Any]:
        endpoint = ENDPOINTS["inventory_timeline"].format(instance_id=instance_id)
        return self.get(endpoint)

    def get_user(self, user_id: str) -> Dict[str, Any]:
        endpoint = ENDPOINTS["user"].format(user_id=user_id)
        return self.get(endpoint)

    def post_user_tag(self, user_id: str | int) -> Dict[str, Any]:
        payload = {"user_id": int(user_id)}
        return self.post_json(ENDPOINTS["user_tag"], payload)
