import { RequestHandler } from "express";
import { adminAuth, adminDb } from "../firebase-admin";

const ROBLOX_OAUTH_CLIENT_ID = process.env.VITE_ROBLOX_OAUTH_CLIENT_ID || "";
const ROBLOX_OAUTH_CLIENT_SECRET = process.env.ROBLOX_OAUTH_CLIENT_SECRET || "";
const ROBLOX_OAUTH_ENDPOINT = "https://apis.roblox.com/oauth/v1";

interface RobloxTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  id_token?: string;
}

interface RobloxUserInfo {
  sub: string;
  preferred_username: string;
  name: string;
}

/**
 * Exchange authorization code for access token
 */
export const handleTokenExchange: RequestHandler = async (req, res) => {
  try {
    const { code, redirectUri } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Missing authorization code" });
    }

    // Exchange code for token with Roblox
    const tokenResponse = await fetch(`${ROBLOX_OAUTH_ENDPOINT}/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: ROBLOX_OAUTH_CLIENT_ID,
        client_secret: ROBLOX_OAUTH_CLIENT_SECRET,
        redirect_uri: redirectUri,
      }).toString(),
    });

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange code for token");
    }

    const tokenData: RobloxTokenResponse = await tokenResponse.json();

    res.json({
      accessToken: tokenData.access_token,
      expiresIn: tokenData.expires_in,
    });
  } catch (error) {
    console.error("Token exchange error:", error);
    res.status(500).json({ error: "Token exchange failed" });
  }
};

/**
 * Sign in with Roblox account
 */
export const handleRobloxSignIn: RequestHandler = async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: "Missing access token" });
    }

    // Fetch user info from Roblox
    const userInfoResponse = await fetch(`${ROBLOX_OAUTH_ENDPOINT}/userinfo`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userInfoResponse.ok) {
      throw new Error("Failed to fetch Roblox user info");
    }

    const userInfo: RobloxUserInfo = await userInfoResponse.json();
    const robloxId = userInfo.sub;
    const robloxUsername = userInfo.preferred_username;
    const robloxDisplayName = userInfo.name;

    // Check if user exists in Firestore
    const usersRef = adminDb.collection("users");
    const query = usersRef.where("robloxId", "==", robloxId);
    const snapshot = await query.get();

    let firebaseUser;
    let isNewUser = false;

    if (snapshot.empty) {
      // Create new user with Roblox account
      isNewUser = true;

      // Create Firebase auth user
      firebaseUser = await adminAuth.createUser({
        email: `roblox_${robloxId}@rbxassets.local`,
        password: Math.random().toString(36).substring(2, 15), // Random password - not used
        displayName: robloxDisplayName,
      });

      // Add to Firestore
      await adminDb.collection("users").doc(firebaseUser.uid).set({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        username: robloxUsername,
        displayName: robloxDisplayName,
        robloxId: robloxId,
        robloxUsername: robloxUsername,
        role: "member",
        profileImage: `https://www.roblox.com/thumbs/avatar.ashx?userid=${robloxId}&width=420&height=420&format=Png`,
        isBanned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Initialize wallet for new user
      await adminDb
        .collection("tokenWallets")
        .doc(firebaseUser.uid)
        .set({
          userId: firebaseUser.uid,
          balance: 100, // Starter tokens
          totalEarned: 100,
          totalSpent: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
    } else {
      // Existing user - get Firebase UID
      firebaseUser = {
        uid: snapshot.docs[0].id,
      };

      // Update last login
      await adminDb
        .collection("users")
        .doc(firebaseUser.uid)
        .update({
          updatedAt: new Date(),
        });
    }

    // Create custom Firebase token for client
    const customToken = await adminAuth.createCustomToken(firebaseUser.uid);

    res.json({
      success: true,
      token: customToken,
      isNewUser,
      userId: firebaseUser.uid,
    });
  } catch (error) {
    console.error("Roblox sign in error:", error);
    res
      .status(500)
      .json({ error: "Failed to sign in with Roblox", details: String(error) });
  }
};
