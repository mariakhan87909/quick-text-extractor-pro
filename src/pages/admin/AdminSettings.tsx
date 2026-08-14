import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Mail, KeyRound, Lock } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

function Inner() {
  const nav = useNavigate();
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [bulkPaywall, setBulkPaywall] = useState(false);
  const [savingPaywall, setSavingPaywall] = useState(false);
  const [freeLimitEnabled, setFreeLimitEnabled] = useState(true);
  const [freeLimit, setFreeLimit] = useState(5);
  const [savingLimit, setSavingLimit] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const email = data.user?.email ?? "";
      setCurrentEmail(email);
      setNewEmail(email);
    });
    supabase
      .from("admin_settings")
      .select("bulk_requires_payment, free_limit_enabled, free_image_limit")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        setBulkPaywall(!!data?.bulk_requires_payment);
        setFreeLimitEnabled(data?.free_limit_enabled ?? true);
        setFreeLimit(data?.free_image_limit ?? 5);
      });
  }, []);

  const saveFreeLimit = async (patch: { free_limit_enabled?: boolean; free_image_limit?: number }) => {
    setSavingLimit(true);
    const { error } = await supabase.from("admin_settings").update(patch).eq("id", 1);
    setSavingLimit(false);
    if (error) return toast.error(error.message);
    toast.success("Free user limit updated");
  };


  const updateBulkPaywall = async (value: boolean) => {
    setSavingPaywall(true);
    const prev = bulkPaywall;
    setBulkPaywall(value);
    const { error } = await supabase
      .from("admin_settings")
      .update({ bulk_requires_payment: value })
      .eq("id", 1);
    setSavingPaywall(false);
    if (error) {
      setBulkPaywall(prev);
      return toast.error(error.message);
    }
    toast.success(value ? "Bulk tool now requires payment" : "Bulk tool is free for everyone");
  };

  const updateEmail = async () => {
    const clean = newEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return toast.error("Please enter a valid email address");
    }
    if (clean === currentEmail.toLowerCase()) {
      return toast.error("This is already your current email");
    }
    setSavingEmail(true);
    const { error } = await supabase.auth.updateUser(
      { email: clean },
      { emailRedirectTo: `${window.location.origin}/admin` },
    );
    setSavingEmail(false);
    if (error) return toast.error(error.message);
    toast.success("Confirmation link sent to the new email. Click it to finish the change.");
  };

  const updatePassword = async () => {
    if (newPassword.length < 6) return toast.error("Password must be at least 6 characters");
    if (newPassword !== confirmPassword) return toast.error("Passwords don't match");
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (error) return toast.error(error.message);
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password updated");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2">
            <Link to="/admin"><Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-1" />Back</Button></Link>
            <h1 className="text-lg font-bold">Admin · Settings</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-2xl space-y-6">
        {/* Change email */}
        <section className="border rounded-lg p-4 bg-muted/20">
          <div className="flex items-center gap-2 mb-1">
            <Mail className="h-4 w-4" />
            <h2 className="font-semibold">Change email</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            A confirmation link is sent to the new address. The change activates after you click it.
          </p>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Current email</Label>
              <Input value={currentEmail} disabled />
            </div>
            <div>
              <Label className="text-xs">New email</Label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <Button onClick={updateEmail} disabled={savingEmail}>
              {savingEmail ? "Sending…" : "Send confirmation"}
            </Button>
          </div>
        </section>

        {/* Change password */}
        <section className="border rounded-lg p-4 bg-muted/20">
          <div className="flex items-center gap-2 mb-1">
            <KeyRound className="h-4 w-4" />
            <h2 className="font-semibold">Change password</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Use at least 6 characters. You'll stay signed in on this device.
          </p>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">New password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <div>
              <Label className="text-xs">Confirm new password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <Button onClick={updatePassword} disabled={savingPassword}>
              {savingPassword ? "Updating…" : "Update password"}
            </Button>
          </div>
        </section>

        {/* Bulk paywall */}
        <section className="border rounded-lg p-4 bg-muted/20">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="h-4 w-4" />
            <h2 className="font-semibold">Bulk tool paywall</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            When enabled, visitors on the free plan cannot upload or convert on the Bulk Image to Text
            page — the pricing plans open instantly instead.
          </p>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="bulk-paywall" className="text-sm">
              Require payment for bulk conversion
            </Label>
            <Switch
              id="bulk-paywall"
              checked={bulkPaywall}
              disabled={savingPaywall}
              onCheckedChange={updateBulkPaywall}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

export default function AdminSettings() {
  return <AdminGuard><Inner /></AdminGuard>;
}
