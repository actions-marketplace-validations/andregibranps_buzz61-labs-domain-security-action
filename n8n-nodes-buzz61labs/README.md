# n8n-nodes-buzz61labs

Official **n8n Community Node** package wrapping all 3 **Buzz61 Labs** APIs (Domain Security, Brand Watcher, Feed Monitor) via RapidAPI.

## Operations Included
- **Audit Domain Security** (`GET /v1/audit`)
- **Compare vs Competitor** (`GET /v1/compare`)
- **Watch Brand Lookalikes** (`POST /v1/watch`)
- **Discover Feeds** (`POST /v1/discover`)
- **Monitor Feed** (`POST /v1/monitor`)

## Publish to npm (1 command)
```bash
npm install && npm run build && npm publish --access public
```
Once published, any n8n user can install `n8n-nodes-buzz61labs` directly under **Settings → Community Nodes**.
