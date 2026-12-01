import { useState, type FormEvent } from 'react';
import { loginSchema } from '@app/contracts';
import { useSignIn } from './queries';

const MESSAGES: Record<string, string> = {
  invalid_email: 'Enter a valid email address.',
  email_too_long: 'That email address is too long.',
  password_required: 'Enter your password.',
};

export function SignIn() {
  const signIn = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const credentials = loginSchema.safeParse({ email, password });
    if (!credentials.success) {
      const issue = credentials.error.issues[0];
      setError(MESSAGES[issue.message] ?? issue.message);
      return;
    }
    setError(null);
    signIn.mutate(credentials.data, { onSuccess: () => setPassword('') });
  }

  const message =
    error ??
    signIn.error?.message ??
    (signIn.data?.mfaRequired
      ? 'This account uses a second factor; finish sign-in in the client app.'
      : null);

  return (
    <div className="admin-gate">
      <h1>Lot Platform · admin</h1>
      <form className="admin-signin" onSubmit={submit} noValidate>
        <label className="admin-field">
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="admin-field">
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {message && (
          <p className="admin-error" role="alert">
            {message}
          </p>
        )}
        <button
          type="submit"
          className="admin-button admin-button--approve"
          disabled={signIn.isPending}
        >
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
