# buzz61labs-mcp

Model Context Protocol (MCP) stdio server for **Buzz61 Labs** APIs (Domain Security, Brand Watcher, Feed Monitor) — plug directly into **Claude Desktop, Cursor, Antigravity, Smithery.ai, or Glama.ai**.

## Install & Run
```bash
pip install git+https://github.com/andregibranps/buzz61-labs-domain-security-action.git#subdirectory=mcp_server
```

## Claude Desktop / Cursor Config
```json
{
  "mcpServers": {
    "buzz61labs": {
      "command": "buzz61labs-mcp",
      "env": {
        "RAPIDAPI_KEY": "YOUR_RAPIDAPI_KEY"
      }
    }
  }
}
```

Get a free RapidAPI key on:
- [Domain Security & Email Posture API](https://rapidapi.com/buzz61labs/api/domain-security-email-posture-api)
- [Brand Impersonation & Typosquatting Watcher API](https://rapidapi.com/buzz61labs/api/brand-impersonation-typosquatting-watcher-api)
- [Public Feed & Opportunity Monitor API](https://rapidapi.com/buzz61labs/api/public-feed-opportunity-monitor-api)
