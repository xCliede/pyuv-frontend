import { useNavigation } from "@hooks/useNavigation";
import { Button } from "@ui/button";

type Props = {
    onNavigate?: () => void;
};

export default function WelcomePage({ onNavigate }: Props) {
    const { navigate } = useNavigation();

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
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
                        onClick={() => navigate("content")}
                    >
                        Celebrate
                    </Button>
                </div>
            </div>
        </div>
    );
}
