#!/usr/bin/env bash
set -euo pipefail

# Replace with your RapidAPI key (free tier available on all 3 APIs)
RAPIDAPI_KEY="${RAPIDAPI_KEY:-YOUR_RAPIDAPI_KEY}"

# 1. Domain Security & Email Posture Audit
curl -s "https://domain-security-email-posture-api.p.rapidapi.com/v1/audit?domain=example.com&lang=en" \
  -H "X-RapidAPI-Key: ${RAPIDAPI_KEY}" \
  -H "X-RapidAPI-Host: domain-security-email-posture-api.p.rapidapi.com" | python3 -m json.tool

# 2. Brand Impersonation & Typosquatting Watcher
curl -s -X POST "https://brand-impersonation-typosquatting-watcher-api.p.rapidapi.com/v1/watch" \
  -H "Content-Type: application/json" \
  -H "X-RapidAPI-Key: ${RAPIDAPI_KEY}" \
  -H "X-RapidAPI-Host: brand-impersonation-typosquatting-watcher-api.p.rapidapi.com" \
  -d '{"domain":"example.com","max_candidates":10}' | python3 -m json.tool

# 3. Public Feed & Opportunity Monitor
curl -s -X POST "https://public-feed-opportunity-monitor-api.p.rapidapi.com/v1/monitor" \
  -H "Content-Type: application/json" \
  -H "X-RapidAPI-Key: ${RAPIDAPI_KEY}" \
  -H "X-RapidAPI-Host: public-feed-opportunity-monitor-api.p.rapidapi.com" \
  -d '{"source_url":"https://hnrss.org/frontpage","keywords":["AI","API"]}' | python3 -m json.tool
