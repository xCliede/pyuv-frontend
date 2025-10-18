import fireworks from "fireworks";

const colorMap: string[][] = [
    ["#cc3333", "#4CAF50", "#81C784"], // Red color range
    ["#FFEB3B", "#FFC107", "#FF9800"], // Green color range
    ["#2196F3", "#03A9F4", "#00BCD4"], // Blue color range
    ["#FF5722", "#FF4081", "#E91E63"], // Yellow color range
    ["#FFEB3B", "#FFC107", "#FF9800", "#2196F3", "#03A9F4", "#00BCD4"], // Green and Blue mix
    ["#cc3333", "#4CAF50", "#81C784", "#FF5722", "#FF4081", "#E91E63"], // Red and Yellow mix
];

const falloffRangesMap: [number, number][] = [
    [1, 10], // Slow
    [10, 20], // Medium
    [20, 20], // Fast
];

type ShotConfig = {
    colorIndex: number;
    falloffIndex: number;
};

function fire({ colorIndex, falloffIndex }: ShotConfig) {
    const colors = colorMap[colorIndex % colorMap.length]!;
    const falloffRanges =
        falloffRangesMap[falloffIndex % falloffRangesMap.length]!;
    const [bubbleSpeedMinimum, bubbleSpeedMaximum] = falloffRanges;

    fireworks({
        x: (Math.random() * window.innerWidth) / 2 + window.innerWidth / 6,
        y: (Math.random() * window.innerHeight) / 2 + window.innerHeight / 6,
        colors,
        bubbleSizeMinimum: 10,
        bubbleSizeMaximum: 20,
        bubbleSpeedMinimum,
        bubbleSpeedMaximum,
        particleTimeout: 1500,
    });
}

export function fireMultipleFireworks(
    volleys: number,
    minAmount: number,
    maxAmount: number,
    withinTimeMs: number
) {
    if (maxAmount < minAmount) {
        throw new Error("maxAmount must be greater than or equal to minAmount");
    }

    if (minAmount < 1) {
        throw new Error("minAmount must be at least 1");
    }
    if (volleys < 1) {
        throw new Error("volleys must be at least 1");
    }

    const randomIntervals: number[] = new Array(volleys);
    randomIntervals[0] = 0;
    if (volleys > 1) {
        for (let i = 1; i < volleys - 1; i++) {
            randomIntervals[i] = Math.random() * withinTimeMs;
        }
    }

    randomIntervals.sort((a, b) => a - b);

    let randomAmount: number, colorIndex: number, falloffIndex: number;

    for (let v = 0; v < volleys; v++) {
        randomAmount =
            Math.floor(Math.random() * (maxAmount - minAmount + 1)) + minAmount;

        colorIndex = Math.floor(Math.random() * colorMap.length);
        falloffIndex = Math.floor(Math.random() * falloffRangesMap.length);

        const timeoutRef = setTimeout(() => {
            for (let i = 0; i < randomAmount; i++) {
                fire({ colorIndex, falloffIndex });
            }

            clearTimeout(timeoutRef);
        }, randomIntervals[v]);
    }
}
