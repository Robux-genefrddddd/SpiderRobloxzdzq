import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Loader } from "@/components/ui/loader";
import { AlertCircle } from "lucide-react";

export default function RobloxCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get("code");
        const errorParam = searchParams.get("error");

        if (errorParam) {
          setError(`Roblox login error: ${errorParam}`);
          setIsProcessing(false);
          return;
        }

        if (!code) {
          setError("Missing authorization code from Roblox");
          setIsProcessing(false);
          return;
        }

        // Step 1: Exchange code for access token
        const tokenResponse = await fetch("/api/auth/roblox/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            redirectUri: `${window.location.origin}/auth/roblox/callback`,
          }),
        });

        if (!tokenResponse.ok) {
          throw new Error("Failed to exchange code for token");
        }

        const { accessToken } = await tokenResponse.json();

        // Step 2: Sign in with Roblox account
        const signInResponse = await fetch("/api/auth/roblox/signin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken }),
        });

        if (!signInResponse.ok) {
          throw new Error("Failed to sign in with Roblox account");
        }

        const { token: customToken, isNewUser } =
          await signInResponse.json();

        // Step 3: Sign in to Firebase with custom token
        await signInWithCustomToken(auth, customToken);

        // Redirect to dashboard (or onboarding if new user)
        setTimeout(() => {
          navigate(isNewUser ? "/dashboard" : "/dashboard");
        }, 500);
      } catch (err: any) {
        console.error("Roblox callback error:", err);
        setError(err.message || "Failed to complete Roblox login");
        setIsProcessing(false);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-sm w-full bg-secondary/15 border border-border/15 rounded-lg p-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle size={24} className="text-destructive flex-shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-destructive">
                Login Failed
              </h2>
              <p className="text-sm text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/login")}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return <Loader text="Connecting your Roblox account..." />;
}
