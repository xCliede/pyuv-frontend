import { render } from "react-dom";
import App from "./app/App";
import ExitCaptivePage from "@pages/ExitCaptivePage";
import "./styles.css";
import { NavigationProvider } from "./app/navigation-provider";

const root = document.getElementById("root")!;

function Loading() {
    return (
        <div className="p-4 max-w-2xl mx-auto text-white">
            Checking network…
        </div>
    );
}

function testCaptiveUserAgent(): boolean {
    const { userAgent } = navigator;

    if (!userAgent) return false;

    // Android captive assistant (varies by version; unreliable on some builds)
    const androidCPL = /\bCaptivePortalLogin\b/i.test(userAgent);

    // Apple Captive Network Assistant (iOS/macOS)
    // Shows up as "CaptiveNetworkSupport" / "CaptiveNetworkAssistant" on many versions
    const appleCNA = /\bCaptiveNetwork(Support|Assistant)\b/i.test(userAgent);

    return androidCPL || appleCNA;
}

render(<Loading />, root);
(async () => {
    const captive = testCaptiveUserAgent();
    if (captive) render(<ExitCaptivePage />, root);
    else
        render(
            <NavigationProvider>
                <App />
            </NavigationProvider>,
            root
        );
})();
