import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class Buzz61LabsApi implements ICredentialType {
  name = 'buzz61LabsApi';
  displayName = 'Buzz61 Labs (RapidAPI) API';
  documentationUrl = 'https://rapidapi.com/buzz61labs/api/domain-security-email-posture-api';
  properties: INodeProperties[] = [
    {
      displayName: 'RapidAPI Key',
      name: 'rapidApiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Free API key from RapidAPI (subscribe to any Buzz61 Labs API).',
    },
  ];
}
