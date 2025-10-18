import { useNavigation } from "@hooks/useNavigation";
import { Layout } from "./layout";
import { useMemo } from "preact/hooks";
import WelcomePage from "@pages/WelcomePage";
import ContentPage from "@pages/ContentPage";
import UploadPage from "@pages/UploadPage";
import ExitCaptivePage from "@pages/ExitCaptivePage";

export default function App() {
    const { page, navigate } = useNavigation();

    const renderedPage = useMemo(() => {
        switch (page) {
            case "welcome":
                return <WelcomePage />;
            case "upload":
                return <UploadPage />;
            case "content":
                return <ContentPage />;
            case "exit-captive":
                return <ExitCaptivePage />;
            default:
                return null;
        }
    }, [page]);

    return <Layout>{renderedPage}</Layout>;
}
