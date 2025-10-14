import { useDeleteImage } from "@api/useDeleteImage";
import { useTruncatedText } from "@hooks/useTruncatedText";
import { dateToString } from "@lib/date.utils";
import { Button } from "@ui/button";
import ImageCard from "@ui/image-card";
import { useCallback, useMemo, useRef, useState } from "preact/hooks";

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
    const titleRef = useRef<HTMLHeadingElement>(null);

    const [deleteCalled, setDeleteCalled] = useState(false);

    const deleteContentString = useMemo(() => {
        if (isDeleteInProgress) return "Deleting...";
        if (error) return `Error deleting image: ${error.message}`;
        return "Deleted";
    }, [isDeleteInProgress, error]);

    const displayTitle = useTruncatedText(titleRef, title, 30);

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
                <div className="flex flex-row w-full gap-2">
                    <div className="flex flex-grow flex-col">
                        <h3
                            className="text-sm font-medium text-white w-full"
                            title={title}
                            ref={titleRef}
                        >
                            {displayTitle}
                        </h3>
                        <p className="text-xs text-white/60">
                            {lastModifiedString}
                        </p>
                    </div>
                    <Button
                        className="bg-red-600 hover:bg-red-700 text-sm"
                        onClick={deleteCallback}
                    >
                        Delete
                    </Button>
                </div>
            )}
        </ImageCard>
    );
}
