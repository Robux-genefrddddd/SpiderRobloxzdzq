import { RequestHandler } from "express";
import { adminAuth, adminDb } from "../firebase-admin";
import { Timestamp } from "firebase-admin/firestore";

const ROBLOX_API_BASE = "https://users.roblox.com";
const VERIFICATION_CODE_EXPIRY = 10 * 60 * 1000; // 10 minutes

interface RobloxUserResponse {
  id: number;
  name: string;
  displayName: string;
}

interface RobloxUserProfileResponse {
  id: number;
  description: string; // This is the bio
}

/**
 * Generate a verification code
 */
export const generateVerificationCode: RequestHandler = async (req, res) => {
  try {
    const { username } = req.body;

    if (!username || typeof username !== "string") {
      return res.status(400).json({ error: "Username is required" });
    }

    // Generate code format: RBX-XXXXXXXX
    const randomPart = Math.random()
      .toString(36)
      .substring(2, 10)
      .toUpperCase();
    const code = `RBX-${randomPart}`;
    const expiresAt = new Date(Date.now() + VERIFICATION_CODE_EXPIRY);

    // Store in temporary verification collection
    await adminDb.collection("verificationCodes").add({
      code,
      username: username.toLowerCase(),
      expiresAt: Timestamp.fromDate(expiresAt),
      verified: false,
      userId: null,
      createdAt: Timestamp.now(),
    });

    res.json({
      code,
      expiresIn: VERIFICATION_CODE_EXPIRY / 1000, // seconds
      instructions: `Paste "${code}" into your Roblox profile bio (About section)`,
    });
  } catch (error) {
    console.error("Verification code generation error:", error);
    res.status(500).json({ error: "Failed to generate verification code" });
  }
};

/**
 * Fetch Roblox user public profile via username
 */
export const getRobloxUserByUsername: RequestHandler = async (req, res) => {
  try {
    const { username } = req.query;

    if (!username || typeof username !== "string") {
      return res.status(400).json({ error: "Username is required" });
    }

    // Step 1: Get user ID from username using public API
    const userSearchUrl = `${ROBLOX_API_BASE}/v1/users/search?keyword=${encodeURIComponent(username)}&limit=1`;

    const searchResponse = await fetch(userSearchUrl);
    if (!searchResponse.ok) {
      throw new Error("Failed to search user");
    }

    const searchData = await searchResponse.json();
    if (!searchData.data || searchData.data.length === 0) {
      return res
        .status(404)
        .json({ error: `Roblox user "${username}" not found` });
    }

    const user = searchData.data[0];
    const userId = user.id;
    const foundUsername = user.name;

    // Step 2: Get user profile (including bio)
    const profileUrl = `https://users.roblox.com/v1/users/${userId}`;
    const profileResponse = await fetch(profileUrl);
    if (!profileResponse.ok) {
      throw new Error("Failed to fetch user profile");
    }

    const profileData: RobloxUserProfileResponse = await profileResponse.json();

    res.json({
      id: userId,
      username: foundUsername,
      displayName: user.displayName,
      bio: profileData.description || "", // Empty string if no bio
    });
  } catch (error) {
    console.error("Roblox user fetch error:", error);
    res.status(500).json({ error: "Failed to fetch Roblox user profile" });
  }
};

/**
 * Verify code in Roblox bio
 */
export const verifyBioCode: RequestHandler = async (req, res) => {
  try {
    const { code, username } = req.body;

    if (!code || !username) {
      return res.status(400).json({ error: "Code and username are required" });
    }

    // Step 1: Check if verification code exists and is valid
    const codesSnapshot = await adminDb
      .collection("verificationCodes")
      .where("code", "==", code)
      .where("username", "==", username.toLowerCase())
      .get();

    if (codesSnapshot.empty) {
      return res.status(404).json({ error: "Verification code not found" });
    }

    const codeDoc = codesSnapshot.docs[0];
    const codeData = codeDoc.data();

    // Check if code has already been used
    if (codeData.verified) {
      return res.status(400).json({ error: "Code has already been used" });
    }

    // Check if code has expired
    const now = new Date();
    const expiresAt = codeData.expiresAt.toDate();
    if (now > expiresAt) {
      return res.status(400).json({ error: "Verification code has expired" });
    }

    // Step 2: Fetch Roblox user profile to check bio
    const userSearchUrl = `${ROBLOX_API_BASE}/v1/users/search?keyword=${encodeURIComponent(username)}&limit=1`;
    const searchResponse = await fetch(userSearchUrl);
    if (!searchResponse.ok) {
      throw new Error("Failed to search user");
    }

    const searchData = await searchResponse.json();
    if (!searchData.data || searchData.data.length === 0) {
      return res.status(404).json({ error: "Roblox user not found" });
    }

    const robloxUser = searchData.data[0];
    const userId = robloxUser.id;

    // Step 3: Get user profile (bio)
    const profileUrl = `https://users.roblox.com/v1/users/${userId}`;
    const profileResponse = await fetch(profileUrl);
    if (!profileResponse.ok) {
      throw new Error("Failed to fetch user profile");
    }

    const profileData: RobloxUserProfileResponse = await profileResponse.json();
    const bio = profileData.description || "";

    // Step 4: Check if code is in bio
    if (!bio.includes(code)) {
      return res.status(400).json({
        error: "Verification code not found in profile bio",
        bio: bio.substring(0, 100), // Return first 100 chars for debugging
      });
    }

    // Step 5: Mark code as verified
    await codeDoc.ref.update({
      verified: true,
      verifiedAt: Timestamp.now(),
      robloxUserId: userId,
      robloxUsername: robloxUser.name,
      robloxDisplayName: robloxUser.displayName,
    });

    // Step 6: Create or update Firebase user
    let firebaseUser;

    // Try to find existing user by Roblox ID
    const existingUserQuery = await adminDb
      .collection("users")
      .where("robloxId", "==", userId.toString())
      .get();

    if (!existingUserQuery.empty) {
      // User already verified before
      firebaseUser = existingUserQuery.docs[0];
      await firebaseUser.ref.update({
        updatedAt: Timestamp.now(),
      });
    } else {
      // New user - create Firebase account
      firebaseUser = await adminAuth.createUser({
        email: `roblox_${userId}@rbxassets.local`,
        password: Math.random().toString(36).substring(2, 15),
        displayName: robloxUser.displayName,
      });

      // Create user document in Firestore
      await adminDb
        .collection("users")
        .doc(firebaseUser.uid)
        .set({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          username: robloxUser.name,
          displayName: robloxUser.displayName,
          robloxId: userId.toString(),
          robloxUsername: robloxUser.name,
          role: "member",
          profileImage: `https://www.roblox.com/thumbs/avatar.ashx?userid=${userId}&width=420&height=420&format=Png`,
          isBanned: false,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

      // Initialize wallet for new user
      await adminDb.collection("tokenWallets").doc(firebaseUser.uid).set({
        userId: firebaseUser.uid,
        balance: 100, // Starter tokens
        totalEarned: 100,
        totalSpent: 0,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    }

    // Step 7: Create custom Firebase token
    const customToken = await adminAuth.createCustomToken(
      firebaseUser.uid || existingUserQuery.docs[0].id,
    );

    res.json({
      success: true,
      token: customToken,
      userId: firebaseUser.uid || existingUserQuery.docs[0].id,
      isNewUser: !existingUserQuery.empty === false,
      robloxUser: {
        id: userId,
        username: robloxUser.name,
        displayName: robloxUser.displayName,
      },
    });
  } catch (error) {
    console.error("Verification error:", error);
    res
      .status(500)
      .json({ error: "Verification failed", details: String(error) });
  }
};
