import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Gift } from "lucide-react";
import { useTokenWallet } from "@/hooks/useTokens";
import { useDailyBonus } from "@/hooks/useDailyBonus";
import { TokenLogoSelector } from "@/components/TokenLogoSelector";

interface TokenBalanceProps {
  userId: string | undefined;
  robuxLogoUrl?: string;
}

export function TokenBalance({ userId, robuxLogoUrl }: TokenBalanceProps) {
  const [tokenSelectorOpen, setTokenSelectorOpen] = useState(false);
  const { wallet, updateLogo } = useTokenWallet(userId);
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

  if (!wallet) {
    return null;
  }

  // Default Robux logo if not provided
  const logoUrl =
    robuxLogoUrl ||
    "https://www.roblox.com/favicon.ico";

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setTokenSelectorOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 border border-white/10 rounded-lg hover:bg-white/5 transition-all cursor-pointer group"
          title="Click to change currency"
        >
          <img
            src={logoUrl}
            alt="Tokens"
            className="w-5 h-5 rounded object-cover flex-shrink-0"
          />
          <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors hidden sm:inline">
            {Math.floor(wallet.balance)}
          </span>
        </button>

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

      <TokenLogoSelector
        isOpen={tokenSelectorOpen}
        onOpenChange={setTokenSelectorOpen}
        currentLogoId={wallet.currencyLogo}
        balance={wallet.balance}
        onLogoChange={updateLogo}
      />
    </>
  );
}
