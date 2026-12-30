import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';

const DP_HOST = 'domain-security-email-posture-api.p.rapidapi.com';
const BW_HOST = 'brand-impersonation-typosquatting-watcher-api.p.rapidapi.com';
const FM_HOST = 'public-feed-opportunity-monitor-api.p.rapidapi.com';

export class Buzz61Labs implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Buzz61 Labs',
    name: 'buzz61Labs',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Audit domain security, detect brand typosquatting, and monitor public feeds.',
    defaults: { name: 'Buzz61 Labs' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'buzz61LabsApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        default: 'auditDomain',
        options: [
          { name: 'Audit Domain Security', value: 'auditDomain', description: 'SPF x/10, DKIM, DMARC, TLS, headers & DNS fixes' },
          { name: 'Compare vs Competitor', value: 'compareDomains', description: 'Compare client domain posture vs competitor' },
          { name: 'Watch Brand Lookalikes', value: 'watchBrand', description: 'Detect typosquatting, combosquatting & crt.sh phishing' },
          { name: 'Discover Feeds', value: 'discoverFeeds', description: 'Auto-discover RSS/Atom/JSON feeds on a website' },
          { name: 'Monitor Feed', value: 'monitorFeed', description: 'Monitor RSS/Atom/Sitemap/JSON with SHA-256 diff' },
        ],
      },
      {
        displayName: 'Domain',
        name: 'domain',
        type: 'string',
        default: 'example.com',
        required: true,
        displayOptions: { show: { operation: ['auditDomain', 'compareDomains', 'watchBrand'] } },
      },
      {
        displayName: 'Competitor Domain',
        name: 'competitor',
        type: 'string',
        default: 'cloudflare.com',
        required: true,
        displayOptions: { show: { operation: ['compareDomains'] } },
      },
      {
        displayName: 'Language',
        name: 'lang',
        type: 'options',
        default: 'en',
        options: [
          { name: 'English', value: 'en' },
          { name: 'Portuguese', value: 'pt' },
        ],
        displayOptions: { show: { operation: ['auditDomain', 'compareDomains'] } },
      },
      {
        displayName: 'Max Candidates',
        name: 'maxCandidates',
        type: 'number',
        default: 10,
        displayOptions: { show: { operation: ['watchBrand'] } },
      },
      {
        displayName: 'URL (Website or Feed)',
        name: 'url',
        type: 'string',
        default: 'https://hnrss.org/frontpage',
        required: true,
        displayOptions: { show: { operation: ['discoverFeeds', 'monitorFeed'] } },
      },
      {
        displayName: 'Keywords (Comma-Separated)',
        name: 'keywords',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['monitorFeed'] } },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const creds = await this.getCredentials('buzz61LabsApi');
    const apiKey = String(creds.rapidApiKey || '');
    const items = this.getInputData();
    const out: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      const op = this.getNodeParameter('operation', i) as string;
      let host = DP_HOST;
      let method: 'GET' | 'POST' = 'GET';
      let url = '';
      let body: Record<string, unknown> | undefined;

      if (op === 'auditDomain') {
        const domain = encodeURIComponent(this.getNodeParameter('domain', i) as string);
        const lang = encodeURIComponent(this.getNodeParameter('lang', i) as string);
        url = `https://${DP_HOST}/v1/audit?domain=${domain}&lang=${lang}`;
      } else if (op === 'compareDomains') {
        const domain = encodeURIComponent(this.getNodeParameter('domain', i) as string);
        const competitor = encodeURIComponent(this.getNodeParameter('competitor', i) as string);
        const lang = encodeURIComponent(this.getNodeParameter('lang', i) as string);
        url = `https://${DP_HOST}/v1/compare?domain=${domain}&competitor=${competitor}&lang=${lang}`;
      } else if (op === 'watchBrand') {
        host = BW_HOST;
        method = 'POST';
        url = `https://${BW_HOST}/v1/watch`;
        body = {
          domain: this.getNodeParameter('domain', i) as string,
          max_candidates: this.getNodeParameter('maxCandidates', i) as number,
        };
      } else if (op === 'discoverFeeds') {
        host = FM_HOST;
        method = 'POST';
        url = `https://${FM_HOST}/v1/discover`;
        body = { page_url: this.getNodeParameter('url', i) as string };
      } else {
        host = FM_HOST;
        method = 'POST';
        url = `https://${FM_HOST}/v1/monitor`;
        const kwRaw = (this.getNodeParameter('keywords', i) as string).trim();
        body = {
          source_url: this.getNodeParameter('url', i) as string,
          keywords: kwRaw ? kwRaw.split(',').map((k) => k.trim()).filter(Boolean) : [],
          webhook_channel: 'n8n',
        };
      }

      const data = await this.helpers.httpRequest({
        method,
        url,
        headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': host },
        body,
        json: true,
      });
      out.push({ json: data as INodeExecutionData['json'] });
    }

    return [out];
  }
}
