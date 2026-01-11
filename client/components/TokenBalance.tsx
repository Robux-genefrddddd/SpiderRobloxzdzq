import { useState, useEffect } from "react";
import { useTokenWallet } from "@/hooks/useTokens";
import { TokenLogoSelector } from "@/components/TokenLogoSelector";

interface TokenBalanceProps {
  userId: string | undefined;
  robuxLogoUrl?: string;
}

export function TokenBalance({ userId, robuxLogoUrl }: TokenBalanceProps) {
  const [tokenSelectorOpen, setTokenSelectorOpen] = useState(false);
  const { wallet, updateLogo, getCurrencyEmoji } = useTokenWallet(userId);

  if (!wallet) {
    return null;
  }

  // Default Robux logo if not provided
  const logoUrl =
    robuxLogoUrl ||
    "https://www.roblox.com/favicon.ico";

  return (
    <>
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
