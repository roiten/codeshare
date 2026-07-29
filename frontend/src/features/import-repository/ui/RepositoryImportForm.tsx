import { SyntheticEvent, useState } from 'react';
import styles from './RepositoryImportForm.module.css';

type Props = {
  onImport: (url: string) => Promise<void>;
};

function RepositoryImportForm({ onImport }: Props) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: SyntheticEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onImport(url);
      setUrl('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Import failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className={styles.form}>
      <input
        placeholder="Repository URL"
        type="url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        required
        autoFocus
      />
      <button disabled={loading}>{loading ? 'Please, wait. Importing...' : 'Import'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export { RepositoryImportForm };
