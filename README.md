# Buzz61 Labs — Domain Security, Brand Watcher & Feed Monitor (GitHub Action + n8n)

Lightweight, passive, developer-first security & monitoring APIs and Apify Actors — built for **agencies, MSPs, SaaS onboarding flows, CI/CD pipelines, and AI agents (MCP / n8n)**.

> This public repository contains **only** the GitHub Action wrapper, n8n workflow template, and curl examples. No private backend source code or credentials are included.

---

## Live APIs & Actors

| Product | RapidAPI (REST + OpenAPI) | Apify Store (Serverless Actor) |
| :--- | :--- | :--- |
| **Domain Security & Email Posture** | [Try on RapidAPI →](https://rapidapi.com/buzz61labs/api/domain-security-email-posture-api) | [Run on Apify →](https://apify.com/buzz61labs/domain-security-email-posture) |
| **Brand Impersonation & Typosquatting Watcher** | [Try on RapidAPI →](https://rapidapi.com/buzz61labs/api/brand-impersonation-typosquatting-watcher-api) | [Run on Apify →](https://apify.com/buzz61labs/brand-impersonation-typosquat-watcher) |
| **Public Feed & Opportunity Monitor** | [Try on RapidAPI →](https://rapidapi.com/buzz61labs/api/public-feed-opportunity-monitor-api) | [Run on Apify →](https://apify.com/buzz61labs/public-feed-opportunity-monitor) |

---

## Quick Start — GitHub Action

Add this step to any workflow to block deploys when your domain's Trust Score drops below `80/100`:

```yaml
- name: Audit Domain Security & Email Posture
  uses: andregibranps/buzz61-labs-domain-security-action@main
  with:
    domain: example.com
    rapidapi_key: ${{ secrets.RAPIDAPI_KEY }}
    min_score: "80"
```

---

## Quick Start — n8n Workflow Template

Import [`n8n_template_domain_audit.json`](./n8n_template_domain_audit.json) directly into **n8n**, replace `YOUR_RAPIDAPI_KEY` with your free RapidAPI key (`50 req/mo` free tier), and run weekly automated audits with threshold alerts (`trust_score < 80`).

---

## Quick Start — cURL

See [`examples/curl_examples.sh`](./examples/curl_examples.sh) for copy-paste examples covering all 3 APIs.

Built by **Buzz61 Labs** · Contact: `andre@buzz61.com`
