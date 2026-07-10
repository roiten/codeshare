import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { repositoriesApi, RepositoryImportForm, RepositoryList, type Patch, type Repository } from "../../features/repositories";
import { tokenStorage } from "../../shared/utils/tokenStorage";
import styles from "./RepositoriesPage.module.css";

function normalizeRepositories(data: Repository[] | Repository): Repository[] { return Array.isArray(data) ? data : [data]; }
export function RepositoriesPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]); const [selected, setSelected] = useState<Repository | null>(null); const [patches, setPatches] = useState<Patch[] | null>(null); const [isImportOpen, setIsImportOpen] = useState(false); const [listError, setListError] = useState(""); const [patchesError, setPatchesError] = useState(""); const navigate = useNavigate();
  const loadRepositories = useCallback(async () => { setListError(""); try { setRepositories(normalizeRepositories(await repositoriesApi.getAll())); } catch (reason) { setListError(reason instanceof Error ? reason.message : "Could not load repositories"); } }, []);
  useEffect(() => { void loadRepositories(); }, [loadRepositories]);
  useEffect(() => { if (!selected) { setPatches(null); return; } let cancelled = false; setPatches(null); setPatchesError(""); repositoriesApi.getPatches(selected.id).then((data) => { if (!cancelled) setPatches(data); }).catch((reason) => { if (!cancelled) setPatchesError(reason instanceof Error ? reason.message : "Could not load patches"); }); return () => { cancelled = true; }; }, [selected]);
  async function importRepository(url: string) { await repositoriesApi.import(url); setIsImportOpen(false); await loadRepositories(); }
  function logout() { tokenStorage.clear(); navigate("/login", { replace: true }); }
  return <main className={styles.page}><aside className={styles.sidebar}><header className={styles.sidebarHeader}><h1>Repositories</h1><button aria-label="Import repository" className={styles.addButton} onClick={() => setIsImportOpen((open) => !open)}>{isImportOpen ? "−" : "+"}</button></header>{isImportOpen && <RepositoryImportForm onImport={importRepository} />}{listError && <p className={styles.error}>{listError}</p>}<RepositoryList repositories={repositories} selectedId={selected?.id ?? null} onSelect={setSelected} /><button className={styles.logout} onClick={logout}>Log out</button></aside><section className={styles.content}>{!selected ? <p className={styles.placeholder}>Select repository</p> : <><header className={styles.contentHeader}><h2>{selected.name}</h2><span>Patches</span></header>{patchesError ? <p className={styles.error}>{patchesError}</p> : patches === null ? <p className={styles.placeholder}>Loading patches…</p> : <pre className={styles.json}>{JSON.stringify(patches, null, 2)}</pre>}</>}</section></main>;
}
