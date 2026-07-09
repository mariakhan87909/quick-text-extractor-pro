import React from "react";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function AdminLogin() {
  const { user, loading } = useAuth();
  const [busy, setBusy] = React.useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (user) return <Navigate to="/admin" replace />;

  const signIn = async () => {
    setBusy(true);
    const res = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/admin",
    });
    if (res.error) {
      alert("Sign-in failed: " + res.error.message);
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-sm w-full border rounded-lg p-6 text-center space-y-4">
        <h1 className="text-2xl font-bold">Admin Login</h1>
        <p className="text-sm text-muted-foreground">
          Sign in with Google. Access is granted only to whitelisted admin accounts.
        </p>
        <Button className="w-full" onClick={signIn} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue with Google"}
        </Button>
      </div>
    </div>
  );
}
