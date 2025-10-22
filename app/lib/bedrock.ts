import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';

// Lazy initialization - only create client when actually needed (not during build)
let bedrockInstance: ReturnType<typeof createAmazonBedrock> | null = null;

function getBedrock() {
  if (!bedrockInstance) {
    bedrockInstance = createAmazonBedrock({
      region: process.env.AWS_REGION || 'us-east-1',
    });
  }
  return bedrockInstance;
}

// Using Claude 3.5 Haiku for fast, cost-effective predictions
export function getModel() {
  return getBedrock()('us.anthropic.claude-3-5-haiku-20241022-v1:0');
}
