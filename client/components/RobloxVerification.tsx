import { useState } from "react";
import { AlertCircle, CheckCircle2, Copy, Loader2, User } from "lucide-react";
import {
  generateVerificationCode,
  fetchRobloxUser,
  verifyBioCode,
} from "@/lib/robloxVerification";
import { Button } from "@/components/ui/button";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface RobloxVerificationProps {
  onSuccess?: (userId: string) => void;
}

type Step = "username" | "code" | "verify" | "success";

export function RobloxVerification({ onSuccess }: RobloxVerificationProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("username");
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [codeCopied, setCodeCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expiresIn, setExpiresIn] = useState<number | null>(null);
  const [robloxUser, setRobloxUser] = useState<any>(null);

  // Step 1: Generate code
  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!username.trim()) {
        setError("Please enter your Roblox username");
        setLoading(false);
        return;
      }

      // Generate code
      const response = await generateVerificationCode(username);
      setCode(response.code);
      setExpiresIn(response.expiresIn);

      // Fetch Roblox user to show profile
      const user = await fetchRobloxUser(username);
      setRobloxUser(user);

      setStep("code");
      toast.success("Verification code generated!");
    } catch (err: any) {
      setError(err.message || "Failed to generate code");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify code
  const handleVerify = async () => {
    setError(null);
    setLoading(true);

    try {
      if (!code || !username) {
        setError("Missing code or username");
        setLoading(false);
        return;
      }

      const result = await verifyBioCode(code, username);

      // Sign in with Firebase
      await signInWithCustomToken(auth, result.token);

      setStep("success");
      toast.success(`Welcome, ${result.robloxUser.displayName}!`);

      // Redirect after delay
      setTimeout(() => {
        onSuccess?.(result.userId);
        navigate("/dashboard");
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  // Step 1: Username Input
  if (step === "username") {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Verify Your Roblox Account</h2>
          <p className="text-sm text-muted-foreground">
            Enter your Roblox username to get started
          </p>
        </div>

        <form onSubmit={handleGenerateCode} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium">Roblox Username</label>
            <div className="relative">
              <User
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your Roblox username"
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-white/20 focus:bg-white/[0.08] transition-all"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 bg-destructive/15 border border-destructive/30 rounded-lg">
              <AlertCircle
                size={18}
                className="text-destructive flex-shrink-0 mt-0.5"
              />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !username.trim()}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" />
                Generating Code...
              </>
            ) : (
              "Generate Verification Code"
            )}
          </Button>
        </form>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <p className="text-xs text-blue-400/90 leading-relaxed">
            📝 After generating a code, you'll paste it into your Roblox profile
            bio. This helps us verify you own the account.
          </p>
        </div>
      </div>
    );
  }

  // Step 2: Code Display & Instructions
  if (step === "code") {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Paste Code in Your Bio</h2>
          <p className="text-sm text-muted-foreground">
            Copy the code below and add it to your Roblox profile
          </p>
        </div>

        {/* Code Display */}
        <div className="bg-secondary/30 border border-border/30 rounded-lg p-6 space-y-4">
          <div className="bg-black/30 rounded-lg p-4 font-mono text-center">
            <div className="text-2xl font-bold text-primary">{code}</div>
          </div>

          <Button
            onClick={copyCode}
            variant="outline"
            className="w-full"
            disabled={codeCopied}
          >
            {codeCopied ? (
              <>
                <CheckCircle2 size={16} className="mr-2 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy size={16} className="mr-2" />
                Copy Code
              </>
            )}
          </Button>

          {expiresIn && (
            <p className="text-xs text-muted-foreground text-center">
              Code expires in {Math.ceil(expiresIn / 60)} minutes
            </p>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 space-y-3">
          <p className="text-sm font-semibold text-amber-400/90">
            📌 How to add the code to your Roblox bio:
          </p>
          <ol className="text-xs text-amber-400/80 space-y-2 list-decimal list-inside">
            <li>Go to your Roblox profile (roblox.com/users/[your-id])</li>
            <li>Click "Edit" on your profile</li>
            <li>Find the "About" section</li>
            <li>Paste the code above into the bio field</li>
            <li>Click "Save" to update your profile</li>
            <li>Come back here and click "Verify"</li>
          </ol>
        </div>

        {/* User Info */}
        {robloxUser && (
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/10">
            <img
              src={`https://www.roblox.com/thumbs/avatar.ashx?userid=${robloxUser.id}&width=100&height=100&format=Png`}
              alt={robloxUser.username}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <p className="text-sm font-semibold">{robloxUser.displayName}</p>
              <p className="text-xs text-muted-foreground">
                @{robloxUser.username}
              </p>
            </div>
          </div>
        )}

        {/* Verify Button */}
        <Button
          onClick={handleVerify}
          className="w-full bg-green-600 hover:bg-green-700"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 size={16} className="mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            "I've Added the Code to My Bio"
          )}
        </Button>

        {error && (
          <div className="flex items-start gap-3 p-4 bg-destructive/15 border border-destructive/30 rounded-lg">
            <AlertCircle
              size={18}
              className="text-destructive flex-shrink-0 mt-0.5"
            />
            <div>
              <p className="text-sm text-destructive font-medium">{error}</p>
              <p className="text-xs text-destructive/70 mt-1">
                Make sure the code is in your Roblox profile bio (About section)
              </p>
            </div>
          </div>
        )}

        {/* Back Button */}
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            setStep("username");
            setUsername("");
            setCode("");
            setError(null);
          }}
        >
          Back
        </Button>
      </div>
    );
  }

  // Step 3: Success
  if (step === "success") {
    return (
      <div className="space-y-6 text-center">
        <div className="flex justify-center">
          <div className="p-4 rounded-full bg-green-500/20 border border-green-500/30">
            <CheckCircle2 size={48} className="text-green-500" />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-2">Verification Successful!</h2>
          <p className="text-sm text-muted-foreground">
            Your Roblox account has been verified and linked.
          </p>
        </div>

        {robloxUser && (
          <div className="flex items-center gap-3 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
            <img
              src={`https://www.roblox.com/thumbs/avatar.ashx?userid=${robloxUser.id}&width=100&height=100&format=Png`}
              alt={robloxUser.username}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="text-left">
              <p className="text-sm font-semibold">{robloxUser.displayName}</p>
              <p className="text-xs text-muted-foreground">
                @{robloxUser.username}
              </p>
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Redirecting to your dashboard...
        </p>
      </div>
    );
  }

  return null;
}
