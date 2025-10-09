import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { truncateMiddle } from "../lib/string";
import Cropper, { type CropperHandle } from "../components/cropper/Cropper";
import { useImages } from "../api/useImages";
import { getCropperArrayBuffer } from "./UploadPage.utils";
import { sendOctetStreamWithProgress } from "../lib/api.utils";

export default function UploadPage() {
    const cropperRef = useRef<CropperHandle>(null);
    const progressResetTimeoutRef = useRef<number | null>(null);
    const { data, isLoading, error, refetch } = useImages();
    const [fileName, setFileName] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isCropperReady, setIsCropperReady] = useState(false);

    const [uploadedImage, setUploadedImage] = useState<string | null>(null);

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
        (name: string) => data?.some((item) => item.name === name) ?? false,
        [data]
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
        if (isLoading) {
            return "Loading...";
        }

        if (error) {
            return "Unable to load filenames";
        }

        if (!uniqueFileName) {
            return "-";
        }

        return truncateMiddle(uniqueFileName);
    }, [error, isLoading, uniqueFileName]);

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

        // Send octet-stream request to /api/images/upload
        setUploading(true);
        setProgress(0);

        try {
            await sendOctetStreamWithProgress(
                buffer,
                "POST",
                "/api/upload",
                setProgress
            );

            console.log("Upload successful");
        } catch (error) {
            console.error("Error uploading image:", error);
        } finally {
            setUploading(false);
            setProgress(100);

            if (progressResetTimeoutRef.current !== null) {
                window.clearTimeout(progressResetTimeoutRef.current);
            }

            progressResetTimeoutRef.current = window.setTimeout(() => {
                setProgress(0);
                progressResetTimeoutRef.current = null;
            }, 500);

            refetch();
        }
    }, [isCropperReady, refetch, uniqueFileName]);

    return (
        <div className="max-w-2xl mx-auto p-4">
            <h2 className="text-2xl font-semibold mb-4">Upload Image</h2>

            <div className="bg-white/5 rounded-lg p-4 space-y-4">
                <label className="block">
                    <span className="text-sm text-white/80">Select image</span>
                    <input
                        type="file"
                        accept="image/*"
                        className="mt-2 block w-full text-sm text-white bg-white/3 rounded-md file:bg-white/10 file:py-2 file:px-3 file:rounded-md file:border-0"
                        onChange={handleFileChange}
                    />
                </label>

                <div className="grid grid-cols-1 gap-4 items-start">
                    <div className="w-full aspect-[4/3] flex items-center justify-center rounded-md overflow-hidden">
                        <Cropper
                            ref={cropperRef}
                            imageSource={uploadedImage}
                            onImageReady={setIsCropperReady}
                        />
                    </div>

                    <div className="flex-1">
                        <p className="text-sm text-white/80">
                            Filename:{" "}
                            <strong
                                className="text-white"
                                title={uniqueFileName ?? undefined}
                            >
                                {fileNameLabel}
                            </strong>
                        </p>

                        <div className="mt-4 flex items-center gap-3">
                            <button
                                disabled={
                                    !isCropperReady ||
                                    uploading ||
                                    !uniqueFileName
                                }
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={handleUploadClick}
                            >
                                Upload
                            </button>
                        </div>

                        {uploading && (
                            <div className="mt-4">
                                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                                    <div
                                        className="h-3 bg-green-500"
                                        style={{
                                            width: `${progress}%`,
                                            transition: "width 200ms linear",
                                        }}
                                    />
                                </div>
                                <p className="text-xs text-white/70 mt-1">
                                    Uploading… {progress}%
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
