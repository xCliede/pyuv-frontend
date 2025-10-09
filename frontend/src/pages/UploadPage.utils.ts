import type { CropperHandle } from "../components/Cropper/Cropper";

export async function getCropperArrayBuffer(
    cropper: CropperHandle
): Promise<ArrayBuffer> {
    if (!cropper) {
        throw new Error("Invalid parameter, cropper is null");
    }

    const imageData = await cropper.getImageData();

    const arrayBuffer = imageData.buffer.slice(
        imageData.byteOffset,
        imageData.byteOffset + imageData.byteLength
    );

    if (arrayBuffer instanceof ArrayBuffer === false) {
        throw new Error("Failed to get ArrayBuffer from cropper");
    }

    return arrayBuffer;
}