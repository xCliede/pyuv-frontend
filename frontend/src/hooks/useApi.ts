// hooks/useApi.ts
import { useEffect, useMemo, useRef, useState } from "preact/hooks";

export type ApiState<T> = {
    data: T | undefined;
    isLoading: boolean;
    error: Error | undefined;
    refetch: () => void;
};

export function useApi<T>(
    deps: unknown[], // like ['items', categoryId]
    fetcher: (signal: AbortSignal) => Promise<T>,
    opts: { enabled?: boolean } = {},
): ApiState<T> {
    const enabled = opts.enabled ?? true;
    const [data, setData] = useState<T>();
    const [error, setError] = useState<Error>();
    const [isLoading, setLoading] = useState(false);
    const bump = useRef(0); // cancels stale responses

    // stringify deps only if they are serializable; otherwise pass a stable key yourself
    const key = useMemo(() => JSON.stringify(deps), deps);

    const refetch = () => {
        bump.current++;
        const current = bump.current;
        const ac = new AbortController();
        setLoading(true);
        setError(undefined);

        fetcher(ac.signal)
            .then((res) => {
                if (current === bump.current) setData(res);
            })
            .catch((e: any) => {
                if (current === bump.current && e?.name !== "AbortError")
                    setError(e);
            })
            .finally(() => {
                if (current === bump.current) setLoading(false);
            });

        return () => ac.abort();
    };

    useEffect(() => {
        if (!enabled) return;
        const cancel = refetch();
        return cancel;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, enabled]);

    return { data, isLoading, error, refetch };
}
