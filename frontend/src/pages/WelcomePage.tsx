import { fireMultipleFireworks } from "@lib/firework.utils";
import { Button } from "@ui/button";
import { useCallback, useState } from "preact/hooks";

export default function WelcomePage() {
    const [lastFireTime, setLastFireTime] = useState(0);

    const fireFireworks = useCallback(() => {
        const currentTime = Date.now();
        if (currentTime - lastFireTime < 2000) {
            // If less than 2 seconds have passed since the last fire, do nothing
            return;
        }
        setLastFireTime(currentTime);
        fireMultipleFireworks(7, 5, 10, 2000);
    }, [lastFireTime]);

    return (
        <div className="min-h-96 flex items-center justify-center px-4">
            <div className="max-w-md w-full text-center p-6">
                <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">
                    Happy Birthday Yuval
                </h1>
                <p className="text-lg sm:text-xl opacity-90 mb-6">
                    Wishing you a day full of joy 🎉
                </p>
                <div className="flex justify-center">
                    <Button
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full text-white font-semibold backdrop-blur-sm"
                        onClick={() => fireFireworks()}
                    >
                        Celebrate
                    </Button>
                </div>
            </div>
        </div>
    );
}
