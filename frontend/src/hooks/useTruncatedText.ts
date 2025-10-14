import { useLayoutEffect, useState } from "preact/hooks";

export function useTruncatedText(
    ref: React.RefObject<HTMLElement>,
    text: string,
    padding: number = 1
) {
    const [output, setOutput] = useState(text);
    const [contentWidth, setContentWidth] = useState<number | null>(null);

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;

        let frame: number | null = null;

        const measureWidth = () => {
            const target = ref.current;
            if (!target) return;

            const style = window.getComputedStyle(target);
            const paddingLeft = parseFloat(style.paddingLeft) || 0;
            const paddingRight = parseFloat(style.paddingRight) || 0;
            const width = Math.max(
                0,
                target.clientWidth - paddingLeft - paddingRight
            );

            setContentWidth((prev) => {
                if (prev !== null && Math.abs(prev - width) < 0.5) {
                    return prev;
                }
                return width;
            });

            frame = null;
        };

        const scheduleMeasure = () => {
            if (frame !== null) {
                cancelAnimationFrame(frame);
            }
            frame = requestAnimationFrame(measureWidth);
        };

        measureWidth();

        if (typeof ResizeObserver !== "undefined") {
            const observer = new ResizeObserver(() => scheduleMeasure());
            observer.observe(element);

            return () => {
                if (frame !== null) {
                    cancelAnimationFrame(frame);
                }
                observer.disconnect();
            };
        }

        const handleResize = () => scheduleMeasure();
        window.addEventListener("resize", handleResize);

        return () => {
            if (frame !== null) {
                cancelAnimationFrame(frame);
            }
            window.removeEventListener("resize", handleResize);
        };
    }, [ref]);

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element || contentWidth == null) {
            return;
        }

        if (contentWidth <= 0) {
            setOutput(text);
            return;
        }

        const style = window.getComputedStyle(element);

        const canvasContext = createCanvasContext();
        canvasContext.font = style.font;

        if (canvasContext.measureText(text).width <= contentWidth) {
            // Text fits without truncation
            setOutput(text);
            return;
        }

        let lowest = 0;
        let highest = text.length;

        while (lowest < highest) {
            const candidateLength = Math.floor((lowest + highest) / 2);

            if (candidateLength == lowest) break;

            const candidateText = truncateTextMiddle(text, candidateLength - 2);
            const candidateWidth =
                canvasContext.measureText(candidateText).width;

            if (candidateWidth <= contentWidth - padding) {
                lowest = candidateLength;
            } else {
                highest = candidateLength - 1;
            }
        }

        setOutput(truncateTextMiddle(text, lowest));
    }, [ref, text, contentWidth]);

    return output;
}

function createCanvasContext() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Failed to create canvas context");
    return context;
}

function truncateTextMiddle(s: string, edgeLength: number) {
    const head = s.slice(0, edgeLength);
    const tail = s.slice(s.length - edgeLength);
    return `${head}[..]${tail}`;
}
