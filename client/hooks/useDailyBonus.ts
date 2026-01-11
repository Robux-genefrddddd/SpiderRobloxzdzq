import { useEffect, useState } from "react";
import { claimDailyBonus, formatTimeUntilBonus } from "@/lib/dailyBonusService";
import { toast } from "sonner";

export function useDailyBonus(userId: string | undefined) {
  const [claimed, setClaimed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextBonusTime, setNextBonusTime] = useState<Date | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>("");

  // Claim bonus on component mount (when user logs in)
  useEffect(() => {
    if (!userId) return;

    const claimBonus = async () => {
      try {
        setLoading(true);
        const result = await claimDailyBonus(userId);

        if (result.claimed) {
          setClaimed(true);
          toast.success(result.message, {
            description: `You earned ${result.amount} tokens!`,
          });
        } else {
          setClaimed(false);
          setNextBonusTime(result.nextBonusTime || null);
          // Don't show error toast, just silently track that they already claimed
        }

        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to claim bonus");
        console.error("Error claiming bonus:", err);
      } finally {
        setLoading(false);
      }
    };

    claimBonus();
  }, [userId]);

  // Update time remaining every minute
  useEffect(() => {
    if (!claimed) {
      setTimeRemaining(formatTimeUntilBonus());
      const interval = setInterval(() => {
        setTimeRemaining(formatTimeUntilBonus());
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [claimed]);

  return {
    claimed,
    loading,
    error,
    nextBonusTime,
    timeRemaining,
  };
}
