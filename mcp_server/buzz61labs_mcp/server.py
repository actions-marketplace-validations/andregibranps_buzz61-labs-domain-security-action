"""Installable Buzz61 Labs MCP stdio server (JSON-RPC 2.0, zero heavy SDK required)."""

from __future__ import annotations

import json
import os
import sys
from typing import Any

import httpx

_DP_HOST = "domain-security-email-posture-api.p.rapidapi.com"
_BW_HOST = "brand-impersonation-typosquatting-watcher-api.p.rapidapi.com"
_FM_HOST = "public-feed-opportunity-monitor-api.p.rapidapi.com"

TOOLS: list[dict[str, Any]] = [
    {
        "name": "audit_domain",
        "description": "Audit DNS, SPF recursive (x/10), DKIM, DMARC, TLS, HTTP headers, and copy-paste DNS fixes for a domain.",
        "inputSchema": {
            "type": "object",
            "required": ["domain"],
            "properties": {
                "domain": {"type": "string", "description": "Target domain (e.g. example.com)"},
                "lang": {"type": "string", "enum": ["en", "pt"], "default": "en"},
            },
        },
    },
    {
        "name": "compare_domains",
        "description": "Compare a client domain security posture against a competitor domain.",
        "inputSchema": {
            "type": "object",
            "required": ["domain", "competitor"],
            "properties": {
                "domain": {"type": "string"},
                "competitor": {"type": "string"},
                "lang": {"type": "string", "enum": ["en", "pt"], "default": "en"},
            },
        },
    },
    {
        "name": "watch_brand",
        "description": "Detect live typosquatting, combosquatting, and crt.sh phishing lookalikes with RDAP abuse lookup and takedown draft.",
        "inputSchema": {
            "type": "object",
            "required": ["domain"],
            "properties": {
                "domain": {"type": "string"},
                "max_candidates": {"type": "integer", "default": 10},
            },
        },
    },
    {
        "name": "discover_feeds",
        "description": "Auto-discover RSS, Atom, and JSON feeds from any public website URL.",
        "inputSchema": {
            "type": "object",
            "required": ["page_url"],
            "properties": {"page_url": {"type": "string"}},
        },
    },
    {
        "name": "monitor_feed",
        "description": "Monitor RSS/Atom/Sitemap/JSON feeds with keyword filters, SHA-256 diffing, and webhook payloads.",
        "inputSchema": {
            "type": "object",
            "required": ["source_url"],
            "properties": {
                "source_url": {"type": "string"},
                "keywords": {"type": "array", "items": {"type": "string"}},
                "webhook_channel": {"type": "string", "enum": ["n8n", "slack", "discord"]},
            },
        },
    },
]


def _rapidapi_call(method: str, host: str, path: str, *, params: dict | None = None, json_body: dict | None = None) -> dict[str, Any]:
    api_key = os.getenv("RAPIDAPI_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Missing RAPIDAPI_KEY environment variable")
    headers = {"X-RapidAPI-Key": api_key, "X-RapidAPI-Host": host}
    with httpx.Client(timeout=30.0) as client:
        resp = client.request(method, f"https://{host}{path}", headers=headers, params=params, json=json_body)
        resp.raise_for_status()
        return resp.json()


def call_tool(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "audit_domain":
        return _rapidapi_call("GET", _DP_HOST, "/v1/audit", params={"domain": args["domain"], "lang": args.get("lang", "en")})
    if name == "compare_domains":
        return _rapidapi_call(
            "GET",
            _DP_HOST,
            "/v1/compare",
            params={"domain": args["domain"], "competitor": args["competitor"], "lang": args.get("lang", "en")},
        )
    if name == "watch_brand":
        return _rapidapi_call(
            "POST",
            _BW_HOST,
            "/v1/watch",
            json_body={"domain": args["domain"], "max_candidates": int(args.get("max_candidates", 10))},
        )
    if name == "discover_feeds":
        return _rapidapi_call("POST", _FM_HOST, "/v1/discover", json_body={"page_url": args["page_url"]})
    if name == "monitor_feed":
        body: dict[str, Any] = {"source_url": args["source_url"]}
        if args.get("keywords"):
            body["keywords"] = args["keywords"]
        if args.get("webhook_channel"):
            body["webhook_channel"] = args["webhook_channel"]
        return _rapidapi_call("POST", _FM_HOST, "/v1/monitor", json_body=body)
    raise ValueError(f"Unknown tool: {name}")


def _send(msg: dict[str, Any]) -> None:
    sys.stdout.write(json.dumps(msg, separators=(",", ":")) + "\n")
    sys.stdout.flush()


def handle_message(msg: dict[str, Any]) -> dict[str, Any] | None:
    method = msg.get("method")
    req_id = msg.get("id")
    params = msg.get("params") or {}

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": params.get("protocolVersion", "2024-11-05"),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "buzz61labs-mcp", "version": "1.0.0"},
            },
        }
    if method == "notifications/initialized":
        return None
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        try:
            data = call_tool(params["name"], params.get("arguments") or {})
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {"content": [{"type": "text", "text": json.dumps(data, indent=2)}]},
            }
        except Exception as exc:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {"isError": True, "content": [{"type": "text", "text": str(exc)}]},
            }
    if req_id is not None:
        return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}
    return None


def main() -> None:
    for line in sys.stdin:
        raw = line.strip()
        if not raw:
            continue
        reply = handle_message(json.loads(raw))
        if reply is not None:
            _send(reply)


if __name__ == "__main__":
    main()
