/**
 * Roblox Bio Verification Service
 * Handles Roblox account verification through bio code
 */

export interface VerificationCodeResponse {
  code: string;
  expiresIn: number; // seconds
  instructions: string;
}

export interface RobloxUser {
  id: number;
  username: string;
  displayName: string;
  bio: string;
}

export interface VerificationResult {
  success: boolean;
  token: string;
  userId: string;
  isNewUser: boolean;
  robloxUser: {
    id: number;
    username: string;
    displayName: string;
  };
}

/**
 * Generate a verification code for a username
 */
export async function generateVerificationCode(
  username: string,
): Promise<VerificationCodeResponse> {
  const response = await fetch("/api/verify/generate-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate verification code");
  }

  return response.json();
}

/**
 * Fetch Roblox user profile (public data)
 */
export async function fetchRobloxUser(
  username: string,
): Promise<RobloxUser> {
  const response = await fetch(
    `/api/verify/roblox-user?username=${encodeURIComponent(username)}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch Roblox user");
  }

  return response.json();
}

/**
 * Verify code in Roblox bio
 */
export async function verifyBioCode(
  code: string,
  username: string,
): Promise<VerificationResult> {
  const response = await fetch("/api/verify/bio-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, username }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Verification failed");
  }

  return response.json();
}
