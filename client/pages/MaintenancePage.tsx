import { useEffect, useState } from "react";
import { AlertTriangle, Wrench } from "lucide-react";
import { subscribeToMaintenanceStatus } from "@/lib/maintenanceService";

export default function MaintenancePage() {
  const [message, setMessage] = useState<string>(
    "We're performing maintenance. We'll be back soon!",
  );
  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    // Subscribe to real-time maintenance status updates
    const unsubscribe = subscribeToMaintenanceStatus((status) => {
      if (status.message) {
        setMessage(status.message);
      }
    });

    // Update remaining time every second
    const interval = setInterval(() => {
      setRemainingTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const formatTime = (seconds: number) => {
    if (seconds === 0) return "Coming back soon...";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/20 px-4">
      {/* Background animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="absolute -bottom-1/2 -right-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-20 animate-pulse" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-md">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="p-4 rounded-full bg-yellow-500/20 border border-yellow-500/30 animate-bounce">
            <Wrench size={48} className="text-yellow-500" />
          </div>
        </div>

        {/* Main heading */}
        <h1 className="text-4xl font-bold mb-2 text-foreground">
          Maintenance Mode
        </h1>

        {/* Subtitle */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <AlertTriangle size={16} className="text-yellow-500" />
          <p className="text-lg text-muted-foreground">
            {message || "We'll be back soon!"}
          </p>
        </div>

        {/* Message details */}
        <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-8">
          <p className="text-sm text-foreground/70 leading-relaxed">
            We're currently performing scheduled maintenance to improve our
            services and ensure everything runs smoothly for you.
          </p>
        </div>

        {/* Status indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
          <span className="text-xs text-muted-foreground">
            Status: Maintenance Active
          </span>
        </div>

        {/* Footer message */}
        <p className="text-xs text-muted-foreground">
          Thank you for your patience. If you have any questions, please contact
          support.
        </p>

        {/* Contact link */}
        <a
          href="mailto:support@rbxassets.com"
          className="inline-block mt-6 text-sm text-primary hover:text-primary/80 transition-colors underline"
        >
          Contact Support
        </a>
      </div>
    </div>
  );
}
