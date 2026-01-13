import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Gift } from "lucide-react";
import { useTokenBalance } from "@/hooks/useTokens";
import { useDailyBonus } from "@/hooks/useDailyBonus";

interface TokenBalanceProps {
  userId: string | undefined;
  robuxLogoUrl?: string;
}

export function TokenBalance({ userId, robuxLogoUrl }: TokenBalanceProps) {
  const { balance } = useTokenBalance(userId);
  const { claimed } = useDailyBonus(userId);
  const [showBonusNotification, setShowBonusNotification] = useState(false);

  // Show bonus notification when bonus is claimed
  useEffect(() => {
    if (claimed) {
      setShowBonusNotification(true);
      const timer = setTimeout(() => setShowBonusNotification(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [claimed]);

  // Robux logo
  const logoUrl =
    robuxLogoUrl ||
    "https://cdn.builder.io/api/v1/image/assets%2F124c1b7d36b645398376bd1c9880bf9d%2Fc182cefb8c5240d29b60057e1f270a99?format=webp&width=800";

  return (
    <div className="relative">
      <div className="flex items-center gap-2 px-3 py-1.5 border border-white/10 rounded-lg bg-white/5 group">
        <img
          src={logoUrl}
          alt="Robux"
          className="w-5 h-5 object-contain flex-shrink-0"
        />
        <span className="font-medium text-sm text-foreground hidden sm:inline">
          {Math.floor(balance)}
        </span>
      </div>

      {/* Daily Bonus Notification */}
      {showBonusNotification && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.9 }}
          className="absolute top-full mt-2 right-0 bg-green-500/20 border border-green-500/40 text-green-300 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-2 z-50"
        >
          <Gift size={14} />
          +5 Daily Bonus!
        </motion.div>
      )}
    </div>
  );
}
