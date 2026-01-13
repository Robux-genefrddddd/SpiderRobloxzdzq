// Roblox OAuth configuration
const ROBLOX_OAUTH_CLIENT_ID =
  import.meta.env.VITE_ROBLOX_OAUTH_CLIENT_ID || "YOUR_CLIENT_ID";
const ROBLOX_OAUTH_REDIRECT_URI = `${window.location.origin}/auth/roblox/callback`;
const ROBLOX_OAUTH_ENDPOINT = "https://apis.roblox.com/oauth/v1";

export interface RobloxUser {
  id: number;
  username: string;
  displayName: string;
}

/**
 * Get Roblox OAuth authorization URL
 */
export function getRobloxAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: ROBLOX_OAUTH_CLIENT_ID,
    response_type: "code",
    scope: "openid profile",
    redirect_uri: ROBLOX_OAUTH_REDIRECT_URI,
    state: generateState(),
  });

  return `${ROBLOX_OAUTH_ENDPOINT}/authorize?${params.toString()}`;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(code: string): Promise<string> {
  const response = await fetch(`/api/auth/roblox/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code, redirectUri: ROBLOX_OAUTH_REDIRECT_URI }),
  });

  if (!response.ok) {
    throw new Error("Failed to exchange code for token");
  }

  const data = await response.json();
  return data.accessToken;
}

/**
 * Get Roblox user info from access token
 */
export async function getRobloxUserInfo(
  accessToken: string,
): Promise<RobloxUser> {
  const response = await fetch(`${ROBLOX_OAUTH_ENDPOINT}/userinfo`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch user info");
  }

  const data = await response.json();
  return {
    id: data.sub, // subject claim contains the user ID
    username: data.preferred_username,
    displayName: data.name,
  };
}

/**
 * Generate random state for OAuth security
 */
function generateState(): string {
  return Math.random().toString(36).substring(2, 15);
}

/**
 * Redirect to Roblox login
 */
export function redirectToRobloxLogin(): void {
  window.location.href = getRobloxAuthUrl();
}
