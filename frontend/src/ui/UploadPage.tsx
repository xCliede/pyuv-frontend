import { useState, useRef, useEffect } from "react";
import { truncateMiddle } from "../lib/string";
import Cropper, { type CropperHandle } from "./Cropper/Cropper";
import { useImages } from "../api/useImages";

export default function UploadPage() {
    const cropperRef = useRef<CropperHandle>(null);
    const { data, isLoading, error, refetch } = useImages();
    const [fileName, setFileName] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isCropperReady, setIsCropperReady] = useState(false);

    const [uploadedImage, setUploadedImage] = useState<string | undefined>(
        undefined,
    );
    const currentObjectUrlRef = useRef<string | null>(null);

    useEffect(() => {
        return () => {
            if (currentObjectUrlRef.current) {
                URL.revokeObjectURL(currentObjectUrlRef.current);
                currentObjectUrlRef.current = null;
            }
        };
    }, []);

    const fileOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.currentTarget.files?.[0];
        // revoke previous object url
        if (currentObjectUrlRef.current) {
            URL.revokeObjectURL(currentObjectUrlRef.current);
            currentObjectUrlRef.current = null;
        }
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            currentObjectUrlRef.current = objectUrl;
            setUploadedImage(objectUrl);
            setFileName(file.name);
        } else {
            setUploadedImage(undefined);
            setFileName(null);
        }
    };

    const isFileNameExist = (name: string) => {
        return data?.some((item) => item.name === name);
    };

    const getUniqueFileName = (name: string) => {
        if (isFileNameExist(name) == false) {
            return name;
        }

        let i = 1;
        while (isFileNameExist(`${name}_${i}`)) {
            i++;
        }

        return `${name}_${i}`;
    };

    const uploadedFileName = isLoading
        ? "loading..."
        : error
          ? "error"
          : getUniqueFileName(fileName ?? "untitled.png");

    const onUploadClick = async () => {
        if (!cropperRef.current || !isCropperReady) {
            console.warn("Cropper not ready");
            return;
        }

        const buffer = await cropperRef.current.getImageData();
        console.log("Uploading", {
            fileName: uploadedFileName,
            size: buffer.byteLength,
        });

        const exactArrayBuffer = buffer.buffer.slice(
            buffer.byteOffset,
            buffer.byteOffset + buffer.byteLength,
        );

        // Send octet-stream request to /api/images/upload
        setUploading(true);
        setProgress(0);

        try {
            if (exactArrayBuffer instanceof ArrayBuffer === false) {
                console.warn("Expected ArrayBuffer might cause issue");
            }
            await uploadWithProgress(
                exactArrayBuffer as ArrayBuffer,
                setProgress,
            );

            console.log("Upload successful");
        } catch (error) {
            console.error("Error uploading image:", error);
        } finally {
            setUploading(false);
            setProgress(100);
            setTimeout(() => setProgress(0), 500);
            refetch();
        }
    };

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
                        onChange={fileOnChange}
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
                                title={uploadedFileName ?? undefined}
                            >
                                {truncateMiddle(uploadedFileName) ?? "—"}
                            </strong>
                        </p>

                        <div className="mt-4 flex items-center gap-3">
                            <button
                                disabled={!isCropperReady || uploading}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={onUploadClick}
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

function uploadWithProgress(
    arrayBuffer: ArrayBuffer,
    onProgress: (p: number) => void,
): Promise<Response> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/upload", true);
        xhr.setRequestHeader("Content-Type", "application/octet-stream");

        xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
                onProgress(Math.round((ev.loaded / ev.total) * 100));
            }
        };

        xhr.onload = () => {
            // construct a minimal response-like object or resolve with status
            if (xhr.status >= 200 && xhr.status < 300)
                resolve(new Response(xhr.response));
            else reject(new Error(`Upload failed: ${xhr.status}`));
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(arrayBuffer);
    });
}
