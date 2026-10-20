import React, { useEffect, useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { User, Shield, BarChart3, CreditCard, HelpCircle, LogOut, ArrowUpRight, Loader2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import AuthModal from '@/components/AuthModal';
import PricingModal from '@/components/PricingModal';

type Tab = 'profile' | 'security' | 'usage' | 'subscriptions' | 'help';

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  plan: string;
  api_plan: string;
}

const NAV: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'User Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'usage', label: 'Usage Details', icon: BarChart3 },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
];

const Account: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [tab, setTab] = useState<Tab>('profile');
  const [authOpen, setAuthOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (data) {
      setProfile(data as Profile);
      setName((data as Profile).full_name || '');
    }
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) {
        setEmailVerified(!!(s.user as any).email_confirmed_at);
        setTimeout(() => loadProfile(s.user.id), 0);
      } else {
        setProfile(null);
      }
    });

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setSession({ user: data.user });
        setEmailVerified(!!(data.user as any).email_confirmed_at);
        loadProfile(data.user.id);
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const saveName = async () => {
    if (!session?.user) return;
    setSavingName(true);
    const { error } = await supabase.from('profiles').update({ full_name: name }).eq('id', session.user.id);
    setSavingName(false);
    if (error) toast.error(error.message);
    else {
      toast.success('Profile updated');
      setProfile((p) => (p ? { ...p, full_name: name } : p));
    }
  };

  const changePassword = async () => {
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast.error(error.message);
    else {
      toast.success('Password changed');
      setNewPassword('');
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    toast.success('Signed out');
    navigate('/');
  };

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2 sm:gap-6 items-center py-4">
      <div className="font-semibold text-foreground">{label}</div>
      <div>{children}</div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-3">Your account</h1>
          <p className="text-muted-foreground mb-6">Sign in or create a free account to manage your profile and plan.</p>
          <Button onClick={() => setAuthOpen(true)} className="bg-[#7D1AE8] hover:bg-[#7D1AE8]/90 text-white">Sign in / Sign up</Button>
        </main>
        <Footer />
        <AuthModal open={authOpen} onOpenChange={setAuthOpen} onSuccess={() => window.location.reload()} />
      </div>
    );
  }

  const email = profile?.email || session.user.email;
  const username = profile?.full_name || (email ? email.split('@')[0] : 'User');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>My Account | Advance ImageToText</title>
        <meta name="description" content="Manage your Advance ImageToText account details, security settings, usage and subscription plan." />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6">
          {/* Sidebar */}
          <aside className="md:border-r md:pr-6">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground mb-3">ACCOUNT INFORMATION</p>
            <nav className="flex md:flex-col gap-1 overflow-x-auto">
              {NAV.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                    tab === id ? 'bg-muted font-medium text-foreground border border-border' : 'text-muted-foreground hover:bg-muted/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
              <div className="md:mt-10 flex md:flex-col gap-1">
                <button onClick={() => setTab('help')} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted/60">
                  <HelpCircle className="h-4 w-4" /> Help
                </button>
                <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted/60">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </nav>
          </aside>

          {/* Content */}
          <section>
            {tab === 'profile' && (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold">User Profile</h1>
                <p className="text-muted-foreground mt-1">Manage your account details and change your plan</p>

                <div className="mt-8 flex items-center justify-between rounded-lg bg-muted/50 border border-border px-4 py-3">
                  <span className={emailVerified ? 'text-green-600' : 'text-amber-600'}>
                    {emailVerified ? 'Your Email is verified' : 'Your Email is not verified yet'}
                  </span>
                  <span className={`rounded-md border px-3 py-1.5 text-sm ${emailVerified ? 'border-green-600 text-green-700' : 'border-amber-500 text-amber-700'}`}>
                    {emailVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>

                <div className="mt-4 divide-y divide-border">
                  <Row label="Username:">
                    <div className="flex gap-2 max-w-md">
                      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                      <Button variant="outline" onClick={saveName} disabled={savingName}>
                        {savingName ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                      </Button>
                    </div>
                  </Row>
                  <Row label="Email:"><span className="text-foreground">{email}</span></Row>
                  <Row label="Tool Plan:">
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 border border-border px-4 py-3">
                      <span className="text-muted-foreground capitalize">{profile?.plan === 'premium' ? 'Premium User' : 'Free User'}</span>
                      <Button onClick={() => setPricingOpen(true)} className="bg-[#7D1AE8] hover:bg-[#7D1AE8]/90 text-white">
                        Get Premium <ArrowUpRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </Row>
                  <Row label="API Plan:">
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 border border-border px-4 py-3">
                      <span className="text-muted-foreground">{profile?.api_plan === 'none' ? 'Not a Member' : profile?.api_plan}</span>
                      <Button onClick={() => setPricingOpen(true)} className="bg-[#7D1AE8] hover:bg-[#7D1AE8]/90 text-white">
                        Get API <ArrowUpRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </Row>
                </div>
              </>
            )}

            {tab === 'security' && (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold">Security</h1>
                <p className="text-muted-foreground mt-1">Change your password</p>
                <div className="mt-6 max-w-md space-y-3">
                  <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" />
                  <Button onClick={changePassword} className="bg-[#7D1AE8] hover:bg-[#7D1AE8]/90 text-white">Update password</Button>
                </div>
              </>
            )}

            {tab === 'usage' && (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold">Usage Details</h1>
                <p className="text-muted-foreground mt-1">Your current usage on this account</p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-border p-5">
                    <p className="text-sm text-muted-foreground">Plan</p>
                    <p className="text-xl font-semibold capitalize">{profile?.plan || 'free'}</p>
                  </div>
                  <div className="rounded-lg border border-border p-5">
                    <p className="text-sm text-muted-foreground">Member since</p>
                    <p className="text-xl font-semibold">
                      {new Date(session.user.created_at || Date.now()).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </>
            )}

            {tab === 'subscriptions' && (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold">Subscriptions</h1>
                <p className="text-muted-foreground mt-1">Manage your subscription plan</p>
                <div className="mt-6 rounded-lg border border-border p-5 flex items-center justify-between">
                  <div>
                    <p className="font-medium capitalize">{profile?.plan === 'premium' ? 'Premium' : 'Free plan'}</p>
                    <p className="text-sm text-muted-foreground">Upgrade for bulk processing and priority speed.</p>
                  </div>
                  <Button onClick={() => setPricingOpen(true)} className="bg-[#7D1AE8] hover:bg-[#7D1AE8]/90 text-white">View plans</Button>
                </div>
              </>
            )}

            {tab === 'help' && (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold">Help</h1>
                <p className="text-muted-foreground mt-1">
                  Need a hand? Reach out via our <a href="/contact" className="text-violet-600 no-underline">contact page</a>.
                </p>
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />
      <PricingModal
        placement="home"
        open={pricingOpen}
        onOpenChange={setPricingOpen}
        onSubscribe={() => {
          setPricingOpen(false);
          toast.info('Checkout coming soon — your account is already active.');
        }}
      />
    </div>
  );
};

export default Account;
