import { useApi } from "../hooks/useApi";

type ImageRecordResponse = { name: string; url: string; lastModified: string };

export function useGetImages() {
    return useApi<ImageRecordResponse[]>(["images"], (signal) =>
        fetch("/api/images", { signal }).then((r) =>
            r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)),
        ),
    );
}
