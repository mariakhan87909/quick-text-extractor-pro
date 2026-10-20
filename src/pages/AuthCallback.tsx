import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Landing route for social OAuth redirects. Supabase parses the session from the
 * URL automatically; we just wait for it and then return the user where they were.
 */
const AuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      let target = '/';
      try {
        target = sessionStorage.getItem('post_auth_redirect') || '/';
        sessionStorage.removeItem('post_auth_redirect');
      } catch {
        /* ignore */
      }
      if (target.startsWith('/auth/callback')) target = '/';
      navigate(target, { replace: true });
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) finish();
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) finish();
    });

    const timeout = setTimeout(finish, 6000);
    return () => {
      clearTimeout(timeout);
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <Helmet>
        <title>Signing You In | Advance ImageToText</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Signing you in…</p>
    </div>
  );
};

export default AuthCallback;
