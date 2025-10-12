import { useApi } from "../hooks/useApi";
import { VALIDATION_KEY } from "./useGetImages";
import { invalidate } from "./validation-bus";

export function useDeleteImage(imageName: string) {
    const opts = {
        enabled: false,
    };

    const { reinvoke, isInProgress, error } = useApi(
        [imageName],
        (signal) =>
            fetch(`/api/images/delete?name=${imageName}`, {
                method: "DELETE",
                signal,
            }).then((res) => {
                opts.enabled = false;
                if (res.ok) {
                    invalidate(VALIDATION_KEY);
                }

            }),
        opts
    );

    const activate = () => {
        opts.enabled = true;
        reinvoke();
    };

    return { activate, isInProgress, error };
}
