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
import { testUserAgentForCaptivePortal } from "@lib/captive-portal.utils";
import { useNavigation } from "@hooks/useNavigation";

export default function UploadPage() {
    const cropperRef = useRef<CropperHandle>(null);
    const pickerRef = useRef<HTMLInputElement>(null);
    const {
        data: images,
        isInProgress: isLoadingImages,
        error: isErrorImages,
        reinvoke: refetchImages,
    } = useGetImages();
    const {
        mutate: uploadImage,
        resetState: resetUploadState,
        isPending: isUploading,
        error: isErrorUpload,
        progress: uploadProgress,
    } = useUploadImage();
    const [fileName, setFileName] = useState<string | null>(null);
    const [isDisabledUntilEdit, setIsDisabledUntilEdit] = useState(false);
    const [isCropperReady, setIsCropperReady] = useState(false);
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [cropperMode, setCropperMode] = useState<CropperMode>("edit");
    const [clicksSinceSelection, setClicksSinceSelection] = useState(0);
    const [hasPickerFailed, setHasPickerFailed] = useState(false);
    const { navigate } = useNavigation();

    useEffect(() => {
        if (!uploadedImage) {
            return undefined;
        }

        return () => {
            URL.revokeObjectURL(uploadedImage);
        };
    }, [uploadedImage]);

    const isCaptive = useMemo(
        () => testUserAgentForCaptivePortal(navigator.userAgent),
        [navigator.userAgent]
    );

    const handleFileChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            setCropperMode("edit");
            setIsCropperReady(false);
            setIsDisabledUntilEdit(false);

            const file = event.currentTarget.files?.[0];
            if (file) {
                const objectUrl = URL.createObjectURL(file);
                setUploadedImage(objectUrl);
                setFileName(file.name);
                setClicksSinceSelection(0);
                setHasPickerFailed(false);
            } else {
                setUploadedImage(null);
                setFileName(null);
            }
        },
        []
    );

    const uniqueFileName = useMemo(() => {
        if (!fileName) {
            return null;
        }

        const fileNameNoExt = fileName.replace(/\.[^/.]+$/, "");
        const jpgFileName = fileNameNoExt + ".jpg";

        if (!images || images.length === 0) {
            return jpgFileName;
        }

        const isNameExist = (name: string) =>
            images.some((item) => item.name === name);

        if (!isNameExist(jpgFileName)) {
            return jpgFileName;
        }

        let suffix = 0;
        let candidate = `${fileNameNoExt}_${suffix}.jpg`;

        do {
            candidate = `${fileNameNoExt}_${++suffix}.jpg`;
        } while (isNameExist(candidate));

        return candidate;
    }, [fileName, images]);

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
        resetUploadState();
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

        uploadImage(buffer, uniqueFileName);
        setIsDisabledUntilEdit(true);
    }, [isCropperReady, refetchImages, uniqueFileName]);

    const onChooseFileClicked = useCallback(() => {
        if (!pickerRef.current) {
            console.error("File input not found");
            return;
        }

        try {
            pickerRef.current.showPicker();
        } catch (err) {
            setHasPickerFailed(true);
            console.error("File picker failed to open:", err);
        }

        setClicksSinceSelection(clicksSinceSelection + 1);
    }, [clicksSinceSelection]);

    const showPickerFailedMessage = useMemo(() => {
        return hasPickerFailed || clicksSinceSelection > 4;
    }, [hasPickerFailed, clicksSinceSelection]);

    return (
        <div className="max-w-2xl mx-auto p-4">
            <h2 className="text-2xl font-semibold mb-4">Upload Image</h2>
            {isCaptive && (
                <div className="bg-gray-800 border border-white rounded-lg p-4">
                    <p className="text-sm text-yellow-400 mb-2">
                        Note: It seems you are using a captive portal browser.
                        For the best experience, please open this page in your
                        regular web browser.
                    </p>
                    {showPickerFailedMessage && (
                        <p className="text-sm text-red-400 mb-2">
                            Warning: The file picker may not work correctly in
                            captive portal mode. If "Choose File" does nothing, please try again in your main
                            browser.
                        </p>
                    )}
                    <Button
                        className="bg-white/10 hover:bg-white/20 rounded-full text-white font-semibold backdrop-blur-sm"
                        onClick={() => navigate("exit-captive")}
                    >
                        Learn More
                    </Button>
                </div>
            )}

            <div className="bg-white/5 rounded-lg p-4 space-y-4">
                <input
                    ref={pickerRef}
                    type="file"
                    accept="image/*"
                    className="mt-2 w-full text-sm text-white bg-white/3 rounded-md file:bg-white/10 file:py-2 file:px-3 file:rounded-md file:border-0"
                    onChange={handleFileChange}
                    hidden="hidden"
                />

                <div className="grid grid-cols-1 gap-4 items-start">
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={onChooseFileClicked}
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
