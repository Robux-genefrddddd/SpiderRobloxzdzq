import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";
import { initializeWallet } from "./tokenService";

const INITIAL_TOKEN_AMOUNT = 100; // New users start with 100 tokens
const WALLETS_COLLECTION = "tokenWallets";

/**
 * Initialize wallet for new user if they don't have one
 * Call this function when a user signs up or logs in for the first time
 */
export async function ensureUserWallet(userId: string): Promise<void> {
  try {
    const walletRef = doc(db, WALLETS_COLLECTION, userId);
    const walletSnap = await getDoc(walletRef);

    // If wallet doesn't exist, create one with initial tokens
    if (!walletSnap.exists()) {
      await initializeWallet(userId, INITIAL_TOKEN_AMOUNT);
      console.log(
        `✓ New user wallet created with ${INITIAL_TOKEN_AMOUNT} starter tokens`,
      );
    }
  } catch (error) {
    console.error("Error ensuring user wallet:", error);
  }
}
