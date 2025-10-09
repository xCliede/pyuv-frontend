import { useMemo } from "preact/hooks";

export function ProgressBar({ progress }: { progress: number }) {
    const progressPercent = useMemo(
        () => Math.min(100, Math.max(0, progress * 100)),
        [progress]
    );

    return (
        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
            <div
                className="h-3 bg-green-500"
                style={{
                    width: `${progressPercent}%`,
                    transition: "width 200ms linear",
                }}
            />
        </div>
    );
}
