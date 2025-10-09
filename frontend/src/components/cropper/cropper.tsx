import CropperJS from "cropperjs";
import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
} from "react";
import "./cropper.css";
import cropperTemplate from "./cropper.template.html?raw";
import { CropperWrapper } from "./cropper.wrapper";

export type CropperHandle = {
    getImageData(): Promise<Uint8Array>;
};

type Props = {
    imageSource: string | undefined | null;
    onImageReady?: (isReady: boolean) => void;
};

export default forwardRef<CropperHandle, Props>(function Cropper(
    { imageSource, onImageReady }: Props,
    ref,
) {
    const cropperContainerRef = useRef<HTMLDivElement | null>(null);
    const canvasContainerRef = useRef<HTMLDivElement | null>(null);
    const cropperRef = useRef<CropperJS | null>(null);
    const [cropperWrapper, setCropperWrapper] = useState<CropperWrapper | null>(
        null,
    );
    const [isEditing, setIsEditing] = useState(false);
    const [previewCanvas, setPreviewCanvas] =
        useState<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (!cropperContainerRef.current) return;

        // Clean up any previous instance
        cropperWrapper?.destroy();
        setCropperWrapper(null);
        cropperRef.current?.element.remove();
        cropperRef.current = null;
        cropperContainerRef.current.innerHTML = "";

        if (!imageSource) {
            return;
        }

        const handleLoad = () => {
            const cropperInstance = new CropperJS(image, {
                container: cropperContainerRef.current!,
                template: cropperTemplate,
            });

            // set the ref for direct access
            cropperRef.current = cropperInstance;
            setCropperWrapper(new CropperWrapper(cropperInstance));
            setIsEditing(true);
        };

        const image = new Image();

        image.src = imageSource;
        image.alt = "Picture";
        if (image.complete && image.naturalHeight !== 0) {
            handleLoad();
        } else {
            image.addEventListener("load", handleLoad, { once: true });
        }

        return () => {
            image.removeEventListener("load", handleLoad);
        };
    }, [imageSource]);

    const onApplyButtonClick = async () => {
        const canvas = await cropperWrapper?.getCanvas();
        if (canvas) {
            setPreviewCanvas(canvas);
            canvasContainerRef.current?.appendChild(canvas);
            canvas.className = "w-full h-full object-contain aspect-4/3";
        }

        setIsEditing(false);
    };

    const onEditButtonClick = async () => {
        if (previewCanvas) {
            canvasContainerRef.current?.removeChild(previewCanvas);
            previewCanvas.remove();
            setPreviewCanvas(null);
        }

        setIsEditing(true);
    };

    useEffect(() => {
        onImageReady?.(!isEditing);
    }, [isEditing, onImageReady]);

    const getImageData = useCallback<
        CropperHandle["getImageData"]
    >(async () => {
        if (isEditing) {
            throw new Error("Image is still being edited");
        }

        if (!cropperWrapper) {
            throw new Error("Cropper is not ready");
        }

        const canvas = await cropperWrapper.getCanvas();

        if (!canvas) {
            throw new Error("Failed to get canvas");
        }

        const canvasContext = canvas.getContext("2d");

        if (!canvasContext) {
            throw new Error("Failed to get canvas context");
        }

        const blob = await canvasToJpegBytes(canvas, 0.92);

        // const w = canvas.width;
        // const h = canvas.height;
        // const { data: imgData } = canvasContext.getImageData(0, 0, w, h);
        // const result = new Uint16Array(w * h);

        // for (let i = 0, j = 0; i < imgData.length; i += 4, j++) {
        //     const r5 = imgData[i]! >> 3; // 5 bits for red
        //     const g6 = imgData[i + 1]! >> 2; // 6 bits for green
        //     const b5 = imgData[i + 2]! >> 3; // 5 bits for blue
        //     result[j] = (r5 << 11) | (g6 << 5) | b5; // Set pixel in RGB565 format
        // }

        return blob;
    }, [isEditing, cropperWrapper]);

    useImperativeHandle(
        ref,
        () => ({
            getImageData,
            isReady: !isEditing,
        }),
        [getImageData, isEditing],
    );

    return (
        <div className="w-full h-full flex flex-col gap-3">
            <div
                ref={cropperContainerRef}
                className="cropper-container bg-black"
                style={{
                    visibility:
                        cropperWrapper && isEditing ? "visible" : "hidden",
                }}
            ></div>
            <div
                ref={canvasContainerRef}
                className="w-full h-full flex-1 bg-black/50 overflow-hidden absolute"
                style={{
                    display: previewCanvas && !isEditing ? "block" : "none",
                    height: cropperContainerRef.current?.clientHeight,
                    width: cropperContainerRef.current?.clientWidth,
                }}
            ></div>
            <div
                className="flex items-center gap-3"
                style={{
                    visibility: cropperWrapper ? "visible" : "hidden",
                }}
            >
                <button
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium"
                    style={{
                        display: isEditing ? "block" : "none",
                    }}
                    onClick={onApplyButtonClick}
                >
                    Apply
                </button>
                <button
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium"
                    style={{
                        display: !isEditing ? "block" : "none",
                    }}
                    onClick={onEditButtonClick}
                >
                    Edit
                </button>
            </div>
        </div>
    );
});

async function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.92) {
    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("JPEG export failed"))),
            "image/jpeg",
            quality,
        );
    });

    const buffer = await blob.arrayBuffer();
    return new Uint8Array(buffer);
}
