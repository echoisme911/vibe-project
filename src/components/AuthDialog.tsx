import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Mail, LockKeyhole, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AuthDialog() {
  const { dialogOpen, dialogMode, closeAuthDialog, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(dialogMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dialogOpen) return;
    setMode(dialogMode);
    setError(null);
  }, [dialogMode, dialogOpen]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || password.length < 6 || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      if (mode === "login") {
        await signIn(cleanEmail, password);
        toast.success("Signed in");
      } else {
        const result = await signUp(cleanEmail, password);
        if (result.needsEmailConfirmation) {
          toast.success("Check your email to confirm your account");
        } else {
          toast.success("Account created");
        }
      }
      setPassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={(open) => !open && closeAuthDialog()}>
      <DialogContent className="max-w-[420px] overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-background p-0 shadow-2xl">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-28 opacity-70"
          style={{
            background:
              "radial-gradient(420px circle at 50% -30%, color-mix(in oklab, var(--accent-orange) 35%, transparent), transparent 68%)",
          }}
        />

        <div className="relative p-6 pb-5">
          <DialogHeader className="space-y-3 text-left">
            <span className="size-10 rounded-xl bg-foreground text-background grid place-items-center shadow-sm">
              <Sparkles className="size-4" strokeWidth={1.75} />
            </span>
            <div>
              <DialogTitle className="font-display text-2xl tracking-[-0.03em]">
                Sign in to create music
              </DialogTitle>
              <DialogDescription className="mt-2 text-[13px] leading-relaxed">
                Save your sessions, keep your songs, and continue every idea from any device.
              </DialogDescription>
            </div>
          </DialogHeader>
        </div>

        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as "login" | "signup")}
          className="relative px-6 pb-6"
        >
          <TabsList className="grid w-full grid-cols-2 rounded-lg bg-[var(--chip-bg)]">
            <TabsTrigger value="login">Log in</TabsTrigger>
            <TabsTrigger value="signup">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-5">
            <AuthForm
              email={email}
              password={password}
              setEmail={setEmail}
              setPassword={setPassword}
              submitting={submitting}
              error={error}
              submitLabel="Log in"
              onSubmit={submit}
            />
          </TabsContent>

          <TabsContent value="signup" className="mt-5">
            <AuthForm
              email={email}
              password={password}
              setEmail={setEmail}
              setPassword={setPassword}
              submitting={submitting}
              error={error}
              submitLabel="Create account"
              onSubmit={submit}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function AuthForm({
  email,
  password,
  setEmail,
  setPassword,
  submitting,
  error,
  submitLabel,
  onSubmit,
}: {
  email: string;
  password: string;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  submitting: boolean;
  error: string | null;
  submitLabel: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const disabled = submitting || !email.trim() || password.length < 6;

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Email</span>
        <span className="flex h-11 items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-background px-3 focus-within:ring-2 focus-within:ring-foreground/10">
          <Mail className="size-4 text-muted-foreground" strokeWidth={1.75} />
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            placeholder="you@example.com"
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Password</span>
        <span className="flex h-11 items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-background px-3 focus-within:ring-2 focus-within:ring-foreground/10">
          <LockKeyhole className="size-4 text-muted-foreground" strokeWidth={1.75} />
          <input
            type="password"
            autoComplete={submitLabel === "Log in" ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            placeholder="Minimum 6 characters"
          />
        </span>
      </label>

      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-orange)] text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {submitting && <Loader2 className="size-4 animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
