import { useState, useEffect } from "react";
import { X, ShoppingCart, Lock, Check, AlertCircle, Zap } from "lucide-react";
import { toast } from "sonner";
import type { Asset } from "@/lib/assetService";
import { useAuth } from "@/contexts/AuthContext";
import { useTokenWallet } from "@/hooks/useTokens";
import { purchaseAsset } from "@/lib/tokenService";
import { Button } from "@/components/ui/button";

interface TokenCheckoutModalProps {
  asset: Asset;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
}

export function TokenCheckoutModal({
  asset,
  isOpen,
  onClose,
  onSuccess,
}: TokenCheckoutModalProps) {
  const { user, userProfile } = useAuth();
  const { wallet } = useTokenWallet(user?.uid);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
    }
  }, [isOpen]);

  const handlePurchase = async () => {
    if (!user || !wallet) {
      setError("Please sign in to make a purchase");
      return;
    }

    // Check if user has enough tokens
    const tokenPrice = Math.ceil((asset.price || 0) * 100); // Convert USD to tokens (1 USD = 100 tokens)

    if (wallet.balance < tokenPrice) {
      setError(
        `Insufficient tokens. You need ${tokenPrice} Robux, but you only have ${Math.floor(wallet.balance)}.`,
      );
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const transaction = await purchaseAsset(
        user.uid,
        asset.authorId,
        asset.id,
        asset.name,
        tokenPrice,
        asset.authorName,
        userProfile?.email || user.email || "",
      );

      toast.success(
        `Purchase successful! You spent ${tokenPrice} Robux`,
      );

      onSuccess(transaction.id);
      onClose();

      // Redirect to asset page after a short delay
      setTimeout(() => {
        window.location.href = `/asset/${asset.id}`;
      }, 1000);
    } catch (err: any) {
      console.error("Purchase error:", err);
      const errorMsg = err?.message || "Failed to process purchase";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div className="bg-background border border-border rounded-lg max-w-md w-full shadow-lg overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-border/50 bg-secondary/20">
            <h2 className="text-lg font-semibold text-foreground">
              Sign In Required
            </h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-secondary rounded-lg transition-colors"
            >
              <X size={20} className="text-muted-foreground" />
            </button>
          </div>
          <div className="p-6">
            <p className="text-sm text-muted-foreground mb-4">
              Please sign in to purchase this asset.
            </p>
            <Button className="w-full" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const tokenPrice = Math.ceil((asset.price || 0) * 100);
  const hasEnoughTokens = wallet && wallet.balance >= tokenPrice;
  const robuxLogoUrl =
    "https://cdn.builder.io/api/v1/image/assets%2F124c1b7d36b645398376bd1c9880bf9d%2Fc182cefb8c5240d29b60057e1f270a99?format=webp&width=800";

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-background border border-border rounded-lg max-w-md w-full shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-secondary/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20">
              <ShoppingCart size={20} className="text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              Complete Your Purchase
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1 hover:bg-secondary rounded-lg transition-colors disabled:opacity-50"
          >
            <X size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Error State */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3">
              <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-400">Error</p>
                <p className="text-xs text-red-400/80 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Asset Summary */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              You are purchasing
            </p>

            <div className="flex gap-4 p-4 bg-secondary/30 rounded-lg border border-border/30">
              <img
                src={asset.imageUrl}
                alt={asset.name}
                className="w-20 h-20 rounded object-cover"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-sm line-clamp-2">
                  {asset.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {asset.category}
                </p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-lg font-bold text-primary">
                    {tokenPrice}
                  </span>
                  <img
                    src={robuxLogoUrl}
                    alt="Robux"
                    className="w-5 h-5 object-contain"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Token Balance Info */}
          <div
            className={`p-4 rounded-lg border ${
              hasEnoughTokens
                ? "bg-green-500/10 border-green-500/20"
                : "bg-red-500/10 border-red-500/20"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap
                size={16}
                className={hasEnoughTokens ? "text-green-400" : "text-red-400"}
              />
              <span className="text-sm font-semibold">
                {hasEnoughTokens
                  ? "Balance sufficient"
                  : "Insufficient balance"}
              </span>
            </div>
            <p className="text-xs text-foreground/80">
              Your balance:{" "}
              <span className="font-bold">
                {Math.floor(wallet?.balance || 0)} Robux
              </span>
            </p>
            <p className="text-xs text-foreground/80 mt-1">
              Cost:{" "}
              <span className="font-bold">
                {tokenPrice} Robux
              </span>
            </p>
            {wallet && wallet.balance < tokenPrice && (
              <p className="text-xs text-red-400 mt-2">
                You need {tokenPrice - Math.floor(wallet.balance)} more Robux
              </p>
            )}
          </div>

          {/* Creator Earnings Info */}
          <div className="p-4 rounded-lg border border-green-500/20 bg-green-500/5">
            <p className="text-xs text-green-400 font-semibold mb-1">
              ✓ 100% goes to creator
            </p>
            <p className="text-xs text-foreground/70">
              The creator receives all {tokenPrice} Robux from this
              purchase with no fees.
            </p>
          </div>

          {/* Features/Benefits */}
          <div className="space-y-2 py-2 border-y border-border/20">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              What you'll get
            </p>
            <ul className="space-y-2">
              {[
                "Immediate access to all files",
                "Download files anytime",
                "Lifetime access to updates",
              ].map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 text-xs text-foreground/80"
                >
                  <Check size={14} className="text-primary flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Security Notice */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock size={14} className="flex-shrink-0" />
            <span>Secure transaction with Firebase</span>
          </div>

          {/* Purchase Button */}
          <Button
            onClick={handlePurchase}
            disabled={loading || !hasEnoughTokens}
            className="w-full"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Processing...
              </div>
            ) : (
              `Buy for ${tokenPrice} Robux`
            )}
          </Button>

          {/* Terms */}
          <p className="text-xs text-muted-foreground text-center">
            By proceeding, you agree to our terms and conditions
          </p>
        </div>
      </div>
    </div>
  );
}
