import { FormEvent, useState } from "react";
import styles from "./RepositoryImportForm.module.css";

interface Props {
  onImport: (url: string) => Promise<void>;
}
export function RepositoryImportForm({ onImport }: Props) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onImport(url);
      setUrl("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <form onSubmit={submit} className={styles.form}>
      <input
        aria-label="Repository URL"
        type="url"
        placeholder="Repository URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
        autoFocus
      />
      <button disabled={loading}>{loading ? "Importing…" : "Import"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
