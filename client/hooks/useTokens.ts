import { useState, useEffect } from "react";
import {
  getTokenBalance,
  getUserWallet,
  getUserEarnings,
  type TokenWallet,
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

    const fetchBalance = async () => {
      try {
        setLoading(true);
        const bal = await getTokenBalance(userId);
        setBalance(bal);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load balance");
        setBalance(0);
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();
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

    const fetchWallet = async () => {
      try {
        setLoading(true);
        const w = await getUserWallet(userId);
        setWallet(w);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load wallet");
        setWallet(null);
      } finally {
        setLoading(false);
      }
    };

    fetchWallet();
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

    const fetchEarnings = async () => {
      try {
        setLoading(true);
        const data = await getUserEarnings(userId);
        setEarnings(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load earnings",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEarnings();
  }, [userId]);

  return { ...earnings, loading, error };
}
