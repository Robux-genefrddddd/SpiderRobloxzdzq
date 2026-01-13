import { db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  Timestamp,
  increment,
  onSnapshot,
} from "firebase/firestore";

export interface TokenTransaction {
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  type: "purchase" | "transfer" | "reward" | "refund" | "admin";
  productId?: string;
  productName?: string;
  description: string;
  status: "completed" | "pending" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

export interface TokenWallet {
  userId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TokenAsset {
  id: string;
  productId: string;
  name: string;
  price: number; // in tokens
  creatorId: string;
  creatorName: string;
  creatorEmail: string;
  status: "published" | "draft";
  totalSales: number;
  totalRevenue: number; // in tokens
  createdAt: Date;
  updatedAt: Date;
}

const WALLETS_COLLECTION = "tokenWallets";
const TRANSACTIONS_COLLECTION = "tokenTransactions";
const TOKEN_ASSETS_COLLECTION = "tokenAssets";

// Robux is the only currency logo
export const ROBUX_LOGO = "robux";

/**
 * Initialize wallet for new user
 */
export async function initializeWallet(
  userId: string,
  initialBalance: number = 0,
): Promise<TokenWallet> {
  try {
    const walletRef = doc(db, WALLETS_COLLECTION, userId);

    const wallet: TokenWallet = {
      userId,
      balance: initialBalance,
      totalEarned: initialBalance,
      totalSpent: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(walletRef, wallet);
    return wallet;
  } catch (error) {
    console.error("Error initializing wallet:", error);
    throw error;
  }
}

/**
 * Get user's wallet
 */
export async function getUserWallet(
  userId: string,
): Promise<TokenWallet | null> {
  try {
    const docRef = doc(db, WALLETS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      } as TokenWallet;
    }
    return null;
  } catch (error) {
    console.error("Error fetching wallet:", error);
    return null;
  }
}

/**
 * Subscribe to real-time wallet updates
 */
export function subscribeToWallet(
  userId: string,
  callback: (wallet: TokenWallet | null) => void,
): () => void {
  const docRef = doc(db, WALLETS_COLLECTION, userId);

  const unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      callback({
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      } as TokenWallet);
    } else {
      callback(null);
    }
  });

  return unsubscribe;
}

/**
 * Get user's token balance
 */
export async function getTokenBalance(userId: string): Promise<number> {
  try {
    const wallet = await getUserWallet(userId);
    return wallet?.balance || 0;
  } catch (error) {
    console.error("Error getting token balance:", error);
    return 0;
  }
}

/**
 * Subscribe to real-time token balance updates
 */
export function subscribeToTokenBalance(
  userId: string,
  callback: (balance: number) => void,
): () => void {
  const docRef = doc(db, WALLETS_COLLECTION, userId);

  const unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      callback(data.balance || 0);
    } else {
      callback(0);
    }
  });

  return unsubscribe;
}


/**
 * Process a token purchase/transfer (NO PLATFORM FEES - 100% to creator)
 */
export async function purchaseAsset(
  buyerId: string,
  creatorId: string,
  productId: string,
  productName: string,
  tokenAmount: number,
  creatorName: string,
  creatorEmail: string,
): Promise<TokenTransaction> {
  try {
    // Check buyer has enough tokens
    const buyerBalance = await getTokenBalance(buyerId);
    if (buyerBalance < tokenAmount) {
      throw new Error("Insufficient token balance");
    }

    const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();

    // Create transaction record
    const transactionRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);

    const transaction: TokenTransaction = {
      id: transactionId,
      fromUserId: buyerId,
      toUserId: creatorId,
      amount: tokenAmount,
      type: "purchase",
      productId,
      productName,
      description: `Purchased "${productName}"`,
      status: "completed",
      createdAt: now,
      updatedAt: now,
    };

    await setDoc(transactionRef, transaction);

    // Update buyer's wallet (deduct tokens)
    const buyerRef = doc(db, WALLETS_COLLECTION, buyerId);
    await updateDoc(buyerRef, {
      balance: increment(-tokenAmount),
      totalSpent: increment(tokenAmount),
      updatedAt: Timestamp.now(),
    });

    // Update creator's wallet (add 100% of tokens - NO PLATFORM FEES)
    const creatorRef = doc(db, WALLETS_COLLECTION, creatorId);
    const creatorWallet = await getUserWallet(creatorId);

    if (creatorWallet) {
      await updateDoc(creatorRef, {
        balance: increment(tokenAmount),
        totalEarned: increment(tokenAmount),
        updatedAt: Timestamp.now(),
      });
    } else {
      // Create wallet for creator if doesn't exist
      await initializeWallet(creatorId, tokenAmount);
    }

    // Update asset sales count (if token asset exists)
    try {
      const tokenAssetRef = doc(db, TOKEN_ASSETS_COLLECTION, productId);
      const assetSnap = await getDoc(tokenAssetRef);
      if (assetSnap.exists()) {
        await updateDoc(tokenAssetRef, {
          totalSales: increment(1),
          totalRevenue: increment(tokenAmount),
          updatedAt: Timestamp.now(),
        });
      }
    } catch {
      // Token asset might not exist, that's okay
    }

    return transaction;
  } catch (error) {
    console.error("Error processing purchase:", error);
    throw error;
  }
}

/**
 * Get user's transaction history
 */
export async function getUserTransactions(
  userId: string,
  limit: number = 50,
): Promise<TokenTransaction[]> {
  try {
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("fromUserId", "==", userId),
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as TokenTransaction;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return [];
  }
}

/**
 * Get user's earnings (incoming transactions)
 */
export async function getUserEarnings(userId: string): Promise<{
  totalEarnings: number;
  completedSales: number;
  earnings: TokenTransaction[];
}> {
  try {
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("toUserId", "==", userId),
      where("status", "==", "completed"),
    );
    const querySnapshot = await getDocs(q);

    const earnings = querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as TokenTransaction;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const totalEarnings = earnings.reduce((sum, t) => sum + t.amount, 0);

    return {
      totalEarnings,
      completedSales: earnings.length,
      earnings,
    };
  } catch (error) {
    console.error("Error fetching earnings:", error);
    return {
      totalEarnings: 0,
      completedSales: 0,
      earnings: [],
    };
  }
}

/**
 * Subscribe to real-time earnings updates
 */
export function subscribeToEarnings(
  userId: string,
  callback: (earnings: {
    totalEarnings: number;
    completedSales: number;
    earnings: TokenTransaction[];
  }) => void,
): () => void {
  const q = query(
    collection(db, TRANSACTIONS_COLLECTION),
    where("toUserId", "==", userId),
    where("status", "==", "completed"),
  );

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const earnings = querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as TokenTransaction;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const totalEarnings = earnings.reduce((sum, t) => sum + t.amount, 0);

    callback({
      totalEarnings,
      completedSales: earnings.length,
      earnings,
    });
  });

  return unsubscribe;
}

/**
 * Add tokens to user's wallet (admin/reward)
 */
export async function addTokens(
  userId: string,
  amount: number,
  description: string = "Admin reward",
): Promise<void> {
  try {
    const walletRef = doc(db, WALLETS_COLLECTION, userId);
    const wallet = await getUserWallet(userId);

    if (!wallet) {
      await initializeWallet(userId, amount);
      return;
    }

    await updateDoc(walletRef, {
      balance: increment(amount),
      totalEarned: increment(amount),
      updatedAt: Timestamp.now(),
    });

    // Record transaction
    const transactionRef = doc(
      db,
      TRANSACTIONS_COLLECTION,
      `txn_admin_${Date.now()}`,
    );
    await setDoc(transactionRef, {
      fromUserId: "admin",
      toUserId: userId,
      amount,
      type: "admin",
      description,
      status: "completed",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error("Error adding tokens:", error);
    throw error;
  }
}

/**
 * Check if user already purchased a product with tokens
 */
export async function hasUserPurchasedWithTokens(
  userId: string,
  productId: string,
): Promise<boolean> {
  try {
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("fromUserId", "==", userId),
      where("productId", "==", productId),
      where("status", "==", "completed"),
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking purchase:", error);
    return false;
  }
}

/**
 * Get total platform token statistics
 */
export async function getTokenStatistics(): Promise<{
  totalTokensInCirculation: number;
  totalTokensCreated: number;
  totalTransactions: number;
  totalUsers: number;
}> {
  try {
    const walletsSnap = await getDocs(collection(db, WALLETS_COLLECTION));
    const transactionsSnap = await getDocs(
      collection(db, TRANSACTIONS_COLLECTION),
    );

    let totalTokensInCirculation = 0;
    let totalTokensCreated = 0;

    walletsSnap.docs.forEach((doc) => {
      const data = doc.data();
      totalTokensInCirculation += data.balance || 0;
      totalTokensCreated += data.totalEarned || 0;
    });

    return {
      totalTokensInCirculation,
      totalTokensCreated,
      totalTransactions: transactionsSnap.size,
      totalUsers: walletsSnap.size,
    };
  } catch (error) {
    console.error("Error getting token statistics:", error);
    return {
      totalTokensInCirculation: 0,
      totalTokensCreated: 0,
      totalTransactions: 0,
      totalUsers: 0,
    };
  }
}
