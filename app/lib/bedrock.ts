import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';

// Initialize AWS Bedrock client
// AWS credentials (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY) should be available in the environment
export const bedrock = createAmazonBedrock({
  region: process.env.AWS_REGION || 'us-east-1',
});

// Using Claude 3.5 Haiku for fast, cost-effective predictions
export const model = bedrock('us.anthropic.claude-3-5-haiku-20241022-v1:0');
