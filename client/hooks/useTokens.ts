import { useState, useEffect } from "react";
import {
  getTokenBalance,
  getUserWallet,
  getUserEarnings,
  type TokenWallet,
  subscribeToTokenBalance,
  subscribeToWallet,
  subscribeToEarnings,
} from "@/lib/tokenService";

export function useTokenBalance(userId: string | undefined) {
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    // Subscribe to real-time balance updates
    const unsubscribe = subscribeToTokenBalance(userId, (newBalance) => {
      setBalance(newBalance);
      setError(null);
      setLoading(false);
    });

    // Initial fetch fallback
    (async () => {
      try {
        const bal = await getTokenBalance(userId);
        setBalance(bal);
        setLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load balance",
        );
        setLoading(false);
      }
    })();

    return unsubscribe;
  }, [userId]);

  return { balance, loading, error };
}

export function useTokenWallet(userId: string | undefined) {
  const [wallet, setWallet] = useState<TokenWallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    // Subscribe to real-time wallet updates
    const unsubscribe = subscribeToWallet(userId, (newWallet) => {
      setWallet(newWallet);
      setError(null);
      setLoading(false);
    });

    // Initial fetch fallback
    (async () => {
      try {
        const w = await getUserWallet(userId);
        setWallet(w);
        setLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load wallet",
        );
        setLoading(false);
      }
    })();

    return unsubscribe;
  }, [userId]);

  return {
    wallet,
    loading,
    error,
  };
}

export function useTokenEarnings(userId: string | undefined) {
  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    completedSales: 0,
    earnings: [] as any[],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    // Subscribe to real-time earnings updates
    const unsubscribe = subscribeToEarnings(userId, (newEarnings) => {
      setEarnings(newEarnings);
      setError(null);
      setLoading(false);
    });

    // Initial fetch fallback
    (async () => {
      try {
        const data = await getUserEarnings(userId);
        setEarnings(data);
        setLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load earnings",
        );
        setLoading(false);
      }
    })();

    return unsubscribe;
  }, [userId]);

  return { ...earnings, loading, error };
}
