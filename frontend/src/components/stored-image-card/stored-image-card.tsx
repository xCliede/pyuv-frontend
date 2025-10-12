import { useDeleteImage } from "@app/api/useDeleteImage";
import { dateToString } from "@app/lib/date.utils";
import { truncateMiddle } from "@app/lib/string";
import ImageCard from "@app/ui/image-card";
import { useCallback, useMemo, useState } from "preact/hooks";

type Props = {
    imgSrc: string;
    title: string;
    lastModified?: Date | undefined;
};

export default function StoredImageCard({
    imgSrc,
    title,
    lastModified,
}: Props) {
    const {
        activate: deleteImage,
        isInProgress: isDeleteInProgress,
        error,
    } = useDeleteImage(title);

    const [deleteCalled, setDeleteCalled] = useState(false);

    const deleteContentString = useMemo(() => {
        if (isDeleteInProgress) return "Deleting...";
        if (error) return `Error deleting image: ${error.message}`;
        return "Deleted";
    }, [isDeleteInProgress, error]);

    const displayTitle = useMemo(
        () => truncateMiddle(title, 14) ?? title,
        [title]
    );

    const lastModifiedString = useMemo(() => {
        return lastModified ? dateToString(lastModified) : "Unknown";
    }, [lastModified]);

    const deleteCallback = useCallback(() => {
        setDeleteCalled(true);
        console.log("delete", title);
        deleteImage();
    }, [title]);

    return (
        <ImageCard imageProps={{ src: imgSrc, alt: title }}>
            {deleteCalled ? (
                <div className="m-auto flex items-center justify-center text-white text-sm font-medium">
                    {deleteContentString}
                </div>
            ) : (
                <>
                    <div className="flex-1">
                        <h3
                            className="text-sm font-medium text-white truncate"
                            title={title}
                        >
                            {displayTitle}
                        </h3>
                        <p className="text-xs text-white/60">
                            {lastModifiedString}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label={`Delete ${title}`}
                        onClick={deleteCallback}
                        className="ml-3 inline-flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-sm rounded-md shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                    >
                        Delete
                    </button>
                </>
            )}
        </ImageCard>
    );
}
