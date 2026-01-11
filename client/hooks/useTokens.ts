import { useState, useEffect } from "react";
import {
  getTokenBalance,
  getUserWallet,
  updateCurrencyLogo,
  getUserEarnings,
  type TokenWallet,
  CURRENCY_LOGOS,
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

  const updateLogo = async (logoId: string) => {
    if (!userId) return;
    try {
      await updateCurrencyLogo(userId, logoId);
      // Update local state
      if (wallet) {
        setWallet({ ...wallet, currencyLogo: logoId });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update logo");
      throw err;
    }
  };

  const getCurrencyEmoji = () => {
    const logo = CURRENCY_LOGOS.find((l) => l.id === wallet?.currencyLogo);
    return logo?.emoji || "🪙";
  };

  const getCurrencyName = () => {
    const logo = CURRENCY_LOGOS.find((l) => l.id === wallet?.currencyLogo);
    return logo?.name || "Coins";
  };

  return {
    wallet,
    loading,
    error,
    updateLogo,
    getCurrencyEmoji,
    getCurrencyName,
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
