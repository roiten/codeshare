import { useRef, useCallback, useEffect } from 'react';

const useDebounceSearch = (
    onSearch?: (query: string) => void,
    debounceDelay = 300,
    minSearchLength = 2
) => {
    const timerRef = useRef<number | null>(null);

    const handleSearch = useCallback(
        (query: string) => {
            if (!onSearch) return;

            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            if (query.trim().length >= minSearchLength) {
                timerRef.current = window.setTimeout(() => {
                    onSearch(query.trim());
                }, debounceDelay);
            } else if (query.trim().length === 0) {
                onSearch('');
            }
        },
        [onSearch, debounceDelay, minSearchLength]
    );

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    return { handleSearch };
};

export { useDebounceSearch };