import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CURRENCY_LOGOS } from "@/lib/tokenService";
import { Check } from "lucide-react";

interface TokenLogoSelectorProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentLogoId: string;
  balance: number;
  onLogoChange: (logoId: string) => Promise<void>;
}

export function TokenLogoSelector({
  isOpen,
  onOpenChange,
  currentLogoId,
  balance,
  onLogoChange,
}: TokenLogoSelectorProps) {
  const [loading, setLoading] = useState(false);
  const [selectedLogoId, setSelectedLogoId] = useState(currentLogoId);

  const handleLogoSelect = async (logoId: string) => {
    if (logoId === currentLogoId) {
      onOpenChange(false);
      return;
    }

    try {
      setLoading(true);
      setSelectedLogoId(logoId);
      await onLogoChange(logoId);
      onOpenChange(false);
    } catch (error) {
      console.error("Error changing logo:", error);
      setSelectedLogoId(currentLogoId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose Your Currency Logo</DialogTitle>
          <DialogDescription>
            Select a symbol to represent your tokens (Balance: {balance})
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 py-4">
          <AnimatePresence>
            {CURRENCY_LOGOS.map((logo) => (
              <motion.button
                key={logo.id}
                onClick={() => handleLogoSelect(logo.id)}
                disabled={loading}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative p-4 rounded-lg border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                  selectedLogoId === logo.id
                    ? "border-primary bg-primary/10"
                    : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <span className="text-4xl">{logo.emoji}</span>
                <span className="text-xs font-medium text-muted-foreground">
                  {logo.name}
                </span>

                {selectedLogoId === logo.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 bg-primary rounded-full p-1"
                  >
                    <Check size={12} className="text-primary-foreground" />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex gap-2 justify-end pt-4 border-t border-white/5">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedLogoId(currentLogoId);
              onOpenChange(false);
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={() => handleLogoSelect(selectedLogoId)}
            disabled={loading || selectedLogoId === currentLogoId}
          >
            {loading ? "Saving..." : "Apply"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
