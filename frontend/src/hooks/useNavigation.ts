import { NavigationContext, type NavigationContextModel } from "@app/app/navigation-provider";
import { useContext } from "preact/hooks";

export function useNavigation(): NavigationContextModel {
    const ctx = useContext(NavigationContext);
    if (!ctx) throw new Error("useNavigation must be used inside <NavProvider>");
    return ctx;
}
