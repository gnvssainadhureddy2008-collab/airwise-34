import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signInWithProvider } from "@/lib/authMfaFlow";

function MicrosoftIcon({ className }) {
  return (
    <svg viewBox="0 0 23 23" className={className} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="10" height="10" fill="#f35325" />
      <rect x="12" y="1" width="10" height="10" fill="#81bc06" />
      <rect x="1" y="12" width="10" height="10" fill="#05a6f0" />
      <rect x="12" y="12" width="10" height="10" fill="#ffba08" />
    </svg>
  );
}

function AppleIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

function ProviderButton({ provider, label, Icon, returnTo, onError }) {
  const [busy, setBusy] = useState(false);

  const start = () => {
    setBusy(true);
    signInWithProvider(provider, returnTo).catch((err) => {
      onError(err?.message || `Unable to sign in with ${label}`);
      setBusy(false);
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="h-12 w-full text-sm font-medium"
      onClick={start}
      disabled={busy}
    >
      {busy ? (
        <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        <Icon className="mr-2 h-5 w-5" />
      )}
      Continue with {label}
    </Button>
  );
}

export function MicrosoftButton({ returnTo, onError }) {
  return (
    <ProviderButton provider="microsoft" label="Microsoft" Icon={MicrosoftIcon} returnTo={returnTo} onError={onError} />
  );
}

export function AppleButton({ returnTo, onError }) {
  return <ProviderButton provider="apple" label="Apple" Icon={AppleIcon} returnTo={returnTo} onError={onError} />;
}