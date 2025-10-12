// hooks/useApi.ts
import { subscribeInvalidation } from "@app/api/validation-bus";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";

export type ApiState<T> = {
    data: T | undefined;
    isInProgress: boolean;
    error: Error | undefined;
    reinvoke: () => void;
};

export function useApi<T>(
    deps: unknown[], // like ['items', categoryId]
    fetcher: (signal: AbortSignal) => Promise<T>,
    opts: { enabled?: boolean } = {}
): ApiState<T> {
    const enabled = opts.enabled ?? true;
    const [data, setData] = useState<T>();
    const [error, setError] = useState<Error>();
    const [isInProgress, setIsInProgress] = useState(false);
    const bump = useRef(0); // cancels stale responses

    // stringify deps only if they are serializable; otherwise pass a stable key yourself
    const key = useMemo(() => JSON.stringify(deps), deps);

    const reinvoke = () => {
        bump.current++;
        const current = bump.current;
        const ac = new AbortController();
        setIsInProgress(true);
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
                if (current === bump.current) setIsInProgress(false);
            });

        return () => ac.abort();
    };

    useEffect(() => {
        if (!enabled) return;
        const cancel = reinvoke();

        const unsubscribe = subscribeInvalidation(key, () => {
            // trigger a reload on invalidate
            reinvoke();
        });

        return () => {
            cancel();
            unsubscribe();
        };
    }, [key, enabled]);

    return { data, isInProgress, error, reinvoke };
}
