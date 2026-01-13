import { redirectToRobloxLogin } from "@/lib/robloxOAuth";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export default function Register() {
  const benefits = [
    "Upload and sell digital assets",
    "Earn tokens from sales",
    "Connect with creators",
    "Full marketplace access",
    "24/7 real-time earnings",
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-8">
      <div className="w-full max-w-sm">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Roblox_Logo.svg/2048px-Roblox_Logo.svg.png"
              alt="Roblox"
              className="h-8 object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold mb-1">RbxAssets</h1>
          <p className="text-sm text-muted-foreground">
            Asset marketplace for creators
          </p>
        </div>

        {/* Register Card */}
        <div className="bg-secondary/15 border border-border/15 rounded-lg p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-2">Get Started</h2>
            <p className="text-sm text-muted-foreground">
              Create your account in seconds with Roblox
            </p>
          </div>

          {/* Benefits List */}
          <div className="space-y-3 bg-white/5 rounded-lg p-4">
            {benefits.map((benefit, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <CheckCircle2
                  size={18}
                  className="text-green-500 flex-shrink-0"
                />
                <span className="text-sm text-foreground">{benefit}</span>
              </div>
            ))}
          </div>

          {/* Roblox Register Button */}
          <Button
            onClick={redirectToRobloxLogin}
            className="w-full h-12 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold flex items-center justify-center gap-3 rounded-lg transition-all"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Roblox_Logo.svg/2048px-Roblox_Logo.svg.png"
              alt="Roblox"
              className="h-5 object-contain brightness-0 invert"
            />
            Sign Up with Roblox
          </Button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-secondary/15 text-muted-foreground">
                Already have an account?
              </span>
            </div>
          </div>

          {/* Sign In Link */}
          <Link to="/login">
            <Button variant="outline" className="w-full">
              Sign In
            </Button>
          </Link>

          {/* Info Box */}
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 space-y-2">
            <p className="text-xs text-green-400/90 font-semibold">
              ✨ Fast & Secure Setup
            </p>
            <p className="text-xs text-green-400/80 leading-relaxed">
              One-click registration with your Roblox account. No complex forms,
              no passwords to remember.
            </p>
          </div>

          {/* Terms */}
          <p className="text-xs text-muted-foreground text-center">
            By signing up, you agree to our{" "}
            <Link
              to="/terms"
              className="text-primary hover:text-primary/80 underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              className="text-primary hover:text-primary/80 underline"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
