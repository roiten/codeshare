import { useEffect, useState } from "react";
import { repositoriesApi } from "@/entities/repository";

function usePatchFileContent(repositoryId: number | null, selectedFile: string) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!repositoryId) {
      return;
    }
    if (selectedFile.trim() === '') {
      return;
    }
    let cancelled = false;

    setIsLoading(true);
    setError("");
    setContent("");

    repositoriesApi
      .getFile(repositoryId, selectedFile)
      .then((data) => {
        if (!cancelled) {
          setContent(data || "");
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          const message = reason instanceof Error 
            ? reason.message 
            : "Could not load file";
          setError(message);
          console.error("Failed to load file:", selectedFile, reason);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId, selectedFile]);

  return { content, error, isLoading };
}

export { usePatchFileContent };
