import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { truncateMiddle } from "@lib/string";
import {
    Cropper,
    type CropperHandle,
    type CropperMode,
} from "../components/cropper/cropper";
import { useGetImages } from "../api/useGetImages";
import { getCropperArrayBuffer } from "./UploadPage.utils";
import { ProgressBar } from "../ui/progress-bar";
import { Button } from "../ui/button";
import { useUploadImage } from "../api/useUploadImage";

export default function UploadPage() {
    const cropperRef = useRef<CropperHandle>(null);
    const progressResetTimeoutRef = useRef<number | null>(null);
    const {
        data: images,
        isInProgress: isLoadingImages,
        error: isErrorImages,
        reinvoke: refetchImages,
    } = useGetImages();
    const {
        mutate: uploadImage,
        isPending: isUploading,
        error: isErrorUpload,
        progress: uploadProgress,
    } = useUploadImage();
    const [fileName, setFileName] = useState<string | null>(null);
    const [isDisabledUntilEdit, setIsDisabledUntilEdit] = useState(false);
    const [isCropperReady, setIsCropperReady] = useState(false);
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [cropperMode, setCropperMode] = useState<CropperMode>("edit");

    useEffect(() => {
        if (!uploadedImage) {
            return undefined;
        }

        return () => {
            URL.revokeObjectURL(uploadedImage);
        };
    }, [uploadedImage]);

    useEffect(() => {
        return () => {
            if (progressResetTimeoutRef.current !== null) {
                window.clearTimeout(progressResetTimeoutRef.current);
            }
        };
    }, []);

    const handleFileChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.currentTarget.files?.[0];
            if (file) {
                const objectUrl = URL.createObjectURL(file);
                setUploadedImage(objectUrl);
                setFileName(file.name);
            } else {
                setUploadedImage(null);
                setFileName(null);
            }
        },
        []
    );

    const doesFileNameExist = useCallback(
        (name: string) => images?.some((item) => item.name === name) ?? false,
        [images]
    );

    const getUniqueFileName = useCallback(
        (name: string) => {
            if (!doesFileNameExist(name)) {
                return name;
            }

            let suffix = 1;
            let candidate = `${name}_${suffix}`;

            while (doesFileNameExist(candidate)) {
                suffix += 1;
                candidate = `${name}_${suffix}`;
            }

            return candidate;
        },
        [doesFileNameExist]
    );

    const uniqueFileName = useMemo(() => {
        if (!fileName) {
            return null;
        }

        return getUniqueFileName(fileName);
    }, [fileName, getUniqueFileName]);

    const fileNameLabel = useMemo(() => {
        if (isLoadingImages) {
            return "Loading...";
        }

        if (isErrorImages) {
            return "Unable to load filenames";
        }

        if (!uniqueFileName) {
            return "-";
        }

        return truncateMiddle(uniqueFileName);
    }, [isErrorImages, isLoadingImages, uniqueFileName]);

    const isUploadButtonDisabled = useMemo(() => {
        return (
            !isCropperReady ||
            isUploading ||
            !uniqueFileName ||
            isDisabledUntilEdit
        );
    }, [isCropperReady, isUploading, uniqueFileName, isDisabledUntilEdit]);

    const onEditButtonClick = useCallback(() => {
        setCropperMode("edit");
        setIsDisabledUntilEdit(false);
    }, []);

    const onApplyButtonClick = useCallback(() => {
        setCropperMode("preview");
    }, []);

    const handleUploadClick = useCallback(async () => {
        if (!cropperRef.current || !isCropperReady) {
            console.warn("Cropper not ready");
            return;
        }

        if (!uniqueFileName) {
            console.warn("A file must be selected before uploading");
            return;
        }

        const buffer = await getCropperArrayBuffer(cropperRef.current);
        console.log("Uploading", {
            fileName: uniqueFileName,
            size: buffer.byteLength,
        });

        uploadImage(buffer);
        setIsDisabledUntilEdit(true);
    }, [isCropperReady, refetchImages, uniqueFileName]);

    return (
        <div className="max-w-2xl mx-auto p-4">
            <h2 className="text-2xl font-semibold mb-4">Upload Image</h2>

            <div className="bg-white/5 rounded-lg p-4 space-y-4">
                <input
                    id="fileInput"
                    type="file"
                    accept="image/*"
                    className="mt-2 w-full text-sm text-white bg-white/3 rounded-md file:bg-white/10 file:py-2 file:px-3 file:rounded-md file:border-0"
                    onChange={handleFileChange}
                    hidden="hidden"
                />

                <div className="grid grid-cols-1 gap-4 items-start">
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={() => {
                                document.getElementById("fileInput")?.click();
                            }}
                            disabled={isUploading}
                        >
                            Choose File
                        </Button>
                        {uploadedImage && (
                            <>
                                <Button
                                    onClick={onApplyButtonClick}
                                    style={{
                                        display:
                                            cropperMode === "edit"
                                                ? "block"
                                                : "none",
                                    }}
                                    disabled={isUploading}
                                >
                                    Apply
                                </Button>
                                <Button
                                    onClick={onEditButtonClick}
                                    style={{
                                        display:
                                            cropperMode === "preview"
                                                ? "block"
                                                : "none",
                                    }}
                                    disabled={isUploading}
                                >
                                    Edit
                                </Button>
                                <Button
                                    onClick={handleUploadClick}
                                    disabled={isUploadButtonDisabled}
                                    className="bg-green-600 hover:bg-green-700"
                                >
                                    Upload
                                </Button>
                            </>
                        )}
                    </div>
                    <p
                        className={`text-sm text-white/80 ${
                            uploadedImage ? "block" : "hidden"
                        }`}
                    >
                        Filename:{" "}
                        <strong
                            className="text-white"
                            title={uniqueFileName ?? undefined}
                        >
                            {fileNameLabel}
                        </strong>
                    </p>
                    <div className="w-full aspect-[4/3] flex items-center justify-center rounded-md overflow-hidden">
                        <Cropper
                            ref={cropperRef}
                            imageSource={uploadedImage}
                            onImageReady={setIsCropperReady}
                            disabled={isUploading}
                            mode={cropperMode}
                        />
                        {isUploading && (
                            <div className="mt-4 w-full max-w-md absolute bg-black/70 p-4 rounded-md flex flex-col items-center">
                                <ProgressBar progress={uploadProgress / 100} />
                                <p className="text-xs text-white/70 mt-1">
                                    Uploading… {uploadProgress}%
                                </p>
                            </div>
                        )}
                        {isErrorUpload && (
                            <div className="mt-4 w-full max-w-md absolute bg-red-700/90 p-4 rounded-md flex flex-col items-center">
                                <p className="text-sm text-white">
                                    Error: {isErrorUpload.message}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
