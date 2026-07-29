import { FormEvent, useState } from 'react';
import type { Credentials } from '@/entities/user';
import styles from './AuthForm.module.css';

interface AuthFormProps {
  mode: 'login' | 'register';
  onSubmit: (credentials: Credentials) => Promise<void>;
}

function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isLogin = mode === 'login';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit({ email, password });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label}>
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
        />
      </label>
      <label className={styles.label}>
        Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={3}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
        />
      </label>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <button className={styles.submit} disabled={isSubmitting}>
        {isSubmitting ? 'Please wait...' : isLogin ? 'Login' : 'Register'}
      </button>
    </form>
  );
}

export { AuthForm };
