import CropperJS, {
    CropperSelection,
} from "cropperjs";

export class CropperWrapper {
    private _cropperInstance: CropperJS;
    private cropperSelection: CropperSelection;

    constructor(cropper: CropperJS) {
        this._cropperInstance = cropper;
        if (!this._cropperInstance)
            throw new Error("CropperJS instance is required");

        const cropperSelection = this._cropperInstance.getCropperSelection();
        if (!cropperSelection)
            throw new Error("CropperSelection not available");
        this.cropperSelection = cropperSelection;
    }

    public async getCanvas(): Promise<HTMLCanvasElement> {
        const originalCanvas = await this.cropperSelection.$toCanvas();

        const wantedWidth = 320,
            wantedHeight = 240;

        const canvasResult = document.createElement("canvas");
        canvasResult.width = wantedWidth;
        canvasResult.height = wantedHeight;

        const resultCanvasContext = canvasResult.getContext("2d", {
            willReadFrequently: true,
        });

        if (!resultCanvasContext) {
            throw new Error("Failed to get canvas context");
        }

        resultCanvasContext.save();
        resultCanvasContext.imageSmoothingEnabled = false;
        resultCanvasContext.clearRect(0, 0, wantedWidth, wantedHeight);
        resultCanvasContext.fillStyle = "black";
        resultCanvasContext.fillRect(0, 0, wantedWidth, wantedHeight);

        const sourceX = 0,
            sourceY = 0;
        const sourceWidth = originalCanvas.width;
        const sourceHeight = originalCanvas.height;
        const scale = Math.min(
            wantedWidth / sourceWidth,
            wantedHeight / sourceHeight
        );

        const finalWidth = Math.round(sourceWidth * scale);
        const finalHeight = Math.round(sourceHeight * scale);
        const destX = Math.round((wantedWidth - finalWidth) / 2);
        const destY = Math.round((wantedHeight - finalHeight) / 2);

        resultCanvasContext.drawImage(
            originalCanvas,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            destX,
            destY,
            finalWidth,
            finalHeight
        );
        resultCanvasContext.restore();

        const imgData = resultCanvasContext.getImageData(
            0,
            0,
            wantedWidth,
            wantedHeight
        );
        this.convertTo256Colors(imgData);
        resultCanvasContext.putImageData(imgData, 0, 0);

        return canvasResult;
    }

    private convertTo256Colors(imageData: ImageData): void {
        const pixelData = imageData.data;

        for (let i = 0; i < pixelData.length; i += 4) {
            const r5 = pixelData[i]! >> 3; // 5 bits for red
            const g6 = pixelData[i + 1]! >> 2; // 6 bits for green
            const b5 = pixelData[i + 2]! >> 3; // 5 bits for blue

            // Expand back to 8 bits per channel
            pixelData[i] = (r5 << 3) | (r5 >> 2);
            pixelData[i + 1] = (g6 << 2) | (g6 >> 4);
            pixelData[i + 2] = (b5 << 3) | (b5 >> 2);
        }
    }
}
