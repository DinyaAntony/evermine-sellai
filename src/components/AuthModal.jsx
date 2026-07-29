import React from 'react';
import GlassPanel from './GlassPanel';

/**
 * AuthModal — simple sign-in/sign-up modal for the demo app.
 *
 * Props:
 *   - onAuth: called with { token, user } on successful auth
 *   - onClose: called when user dismisses modal (only if already authed)
 */
export default function AuthModal({ onAuth }) {
  const [mode, setMode] = React.useState('login'); // 'login' | 'signup'
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      // Store token
      localStorage.setItem('evermine_token', data.token);
      localStorage.setItem('evermine_user', JSON.stringify(data.user));

      onAuth({ token: data.token, user: data.user });
    } catch (err) {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{
        background: 'rgba(6, 11, 20, 0.7)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          animation: 'fade-up 250ms var(--ease-out) forwards',
        }}
      >
        <GlassPanel elevated className="w-full max-w-[400px]">
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="text-4xl mb-3" style={{ color: 'var(--accent-primary)' }}>◇</div>
            <h2 className="text-xl font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
              Evermine SellAI
            </h2>
            <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
              {mode === 'login'
                ? 'Sign in to save your intelligence reports'
                : 'Create an account to get started'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email */}
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full rounded-[10px] px-4 py-3 text-[0.938rem] transition-colors duration-200 outline-none"
                style={{
                  background: 'rgba(15, 23, 42, 0.45)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.10)',
                  color: 'var(--text-primary)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(0, 212, 170, 0.45)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(0, 212, 170, 0.10)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.10)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Password */}
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                minLength={6}
                className="w-full rounded-[10px] px-4 py-3 text-[0.938rem] transition-colors duration-200 outline-none"
                style={{
                  background: 'rgba(15, 23, 42, 0.45)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.10)',
                  color: 'var(--text-primary)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(0, 212, 170, 0.45)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(0, 212, 170, 0.10)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.10)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-sm m-0" style={{ color: 'var(--semantic-error)' }}>
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary btn-md w-full"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Toggle mode */}
          <p className="text-sm text-center mt-4" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
              className="bg-transparent border-none cursor-pointer text-sm font-medium p-0"
              style={{ color: 'var(--text-accent)' }}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </GlassPanel>
      </div>
    </div>
  );
}
