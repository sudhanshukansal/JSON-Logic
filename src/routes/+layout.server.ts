import type { LayoutServerLoad } from './$types';

/**
 * List of known bot user agent strings
 */
const KNOWN_BOTS = new Set([
  'googlebot', 'bingbot', 'duckduckbot', 'yahoo! slurp', 'yandexbot', 'baiduspider', 'sogou', 'exabot', 'facebot',
  'ahrefsbot', 'semrushbot', 'mj12bot', 'majesticbot', 'moz', 'seomoz', 'semrush', 'serpstatbot',
  'screaming frog', 'serankingbot', 'linkody', 'seobility', 'sitebulb',
  'lighthouse', 'chrome-lighthouse', 'gtmetrix', 'pagespeed insights', 'pagespeed.web.dev', 'google pagespeed',
  'w3c_validator', 'webpagetest', 'pingdom', 'uptimerobot', 'newrelicpinger',
  'twitterbot', 'facebookexternalhit', 'linkedinbot', 'pinterestbot', 'slackbot', 'telegrambot', 'discordbot',
  'archive.org_bot', 'petalbot', 'coccocbot', 'turnitinbot', 'qwantify', 'ccbot'
]);

/**
 * Checks if the user agent string belongs to a known bot
 * @param userAgent - The user agent string to check
 * @returns True if the user agent belongs to a known bot
 */
function isKnownBot(userAgent: string): boolean {
  const lowerCaseAgent = userAgent.toLowerCase();
  return Array.from(KNOWN_BOTS).some(bot => lowerCaseAgent.includes(bot));
}

/**
 * Safely serializes an object to avoid MongoDB-specific object issues
 * @param data - The data to serialize
 * @returns Serialized plain JavaScript object
 */
function safeSerialize<T>(data: T): T {
  try {
    return JSON.parse(JSON.stringify(data));
  } catch (error) {
    console.error('Serialization error:', error);
    return null as unknown as T;
  }
}

export const load: LayoutServerLoad = async ({ cookies, request, locals }) => {
  // Get consent cookie - use nullish coalescing for cleaner default
  const consentCookie = cookies.get('consent') ?? '';
  let consentGiven = consentCookie === 'true';

  // Get user-agent header with destructuring and optional chaining
  const userAgent = request.headers.get('user-agent')?.toLowerCase() ?? '';

  // Check if the request is from a bot
  if (isKnownBot(userAgent)) {
    consentGiven = true;
  }

  // Safely serialize data from locals
  const serializedCounterData = locals.counterData ? safeSerialize(locals.counterData) : null;
  const user = locals.user ? safeSerialize(locals.user) : null;

  // Return data for the layout
  return {
    user,
    counterData: serializedCounterData,
    consentGiven,
    // Add device type detection for responsive design
    deviceInfo: {
      isMobile: /mobile|android|iphone|ipod|blackberry|opera mini/i.test(userAgent),
      isTablet: /tablet|ipad|playbook|silk/i.test(userAgent),
      isBot: isKnownBot(userAgent)
    }
  };
};
