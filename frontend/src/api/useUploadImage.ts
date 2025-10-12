import { useCallback, useRef, useState } from "preact/hooks";
import { sendOctetStreamWithProgress } from "../lib/api.utils";
import { invalidate } from "./validation-bus";
import { VALIDATION_KEY } from "./useGetImages";

export function useUploadImage() {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [progress, setProgress] = useState(0);
    const progressResetTimeoutRef = useRef<number | null>(null);

    const mutate = useCallback(async (buffer: ArrayBuffer) => {
        setIsPending(true);
        setError(null);
        setProgress(0);

        try {
            await sendOctetStreamWithProgress(
                buffer,
                "POST",
                "/api/upload",
                setProgress
            );
        } catch (e) {
            console.error("Error uploading image:", e);
            setError(e instanceof Error ? e : new Error("Unknown error"));
        } finally {
            setIsPending(false);
            setProgress(100);
            invalidate(VALIDATION_KEY);

            if (progressResetTimeoutRef.current !== null) {
                window.clearTimeout(progressResetTimeoutRef.current);
            }

            progressResetTimeoutRef.current = window.setTimeout(() => {
                setProgress(0);
                progressResetTimeoutRef.current = null;
            }, 500);
        }
    }, []);

    return { mutate, isPending, error, progress };
}
