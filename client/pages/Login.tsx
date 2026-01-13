import { redirectToRobloxLogin } from "@/lib/robloxOAuth";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { LogIn } from "lucide-react";

export default function Login() {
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

        {/* Login Card */}
        <div className="bg-secondary/15 border border-border/15 rounded-lg p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-2">Sign In</h2>
            <p className="text-sm text-muted-foreground">
              Connect with your Roblox account to get started
            </p>
          </div>

          {/* Roblox Login Button */}
          <Button
            onClick={redirectToRobloxLogin}
            className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold flex items-center justify-center gap-3 rounded-lg transition-all"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Roblox_Logo.svg/2048px-Roblox_Logo.svg.png"
              alt="Roblox"
              className="h-5 object-contain brightness-0 invert"
            />
            Sign In with Roblox
          </Button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-secondary/15 text-muted-foreground">
                New to RbxAssets?
              </span>
            </div>
          </div>

          {/* Sign Up Link */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Create your account and start sharing assets
            </p>
            <Link to="/register">
              <Button variant="outline" className="w-full">
                Create Account
              </Button>
            </Link>
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <p className="text-xs text-blue-400/90 leading-relaxed">
              🔐 We only accept Roblox accounts for security. Sign in with your
              Roblox credentials to access the platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
