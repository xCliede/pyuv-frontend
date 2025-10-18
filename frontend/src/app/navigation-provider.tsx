import { createContext, type ComponentChildren } from "preact";
import { useCallback, useMemo, useState } from "preact/hooks";

export type Page = "welcome" | "upload" | "content" | "exit-captive";

export type NavigationContextModel = {
    page: Page;
    navigate: (to: Page) => void;
};

export const NavigationContext = createContext<NavigationContextModel | null>(null);

export function NavigationProvider({
    initial = "welcome",
    children,
}: {
    initial?: Page;
    children: ComponentChildren;
}) {
    const [page, setPage] = useState<Page>(initial);
    const navigate = useCallback((to: Page) => setPage(to), []);
    const value = useMemo(() => ({ page, navigate }), [page]);
    return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}
