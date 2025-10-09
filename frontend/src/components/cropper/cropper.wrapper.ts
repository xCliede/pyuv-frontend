import CropperJS, {
    CropperCanvas,
    CropperImage,
    CropperSelection,
} from "cropperjs";

type Selection = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export class CropperWrapper {
    private _cropperInstance: CropperJS;
    private cropperSelection: CropperSelection;
    private cropperCanvas: CropperCanvas;
    private cropperImage: CropperImage;

    // bound callbacks
    private onCropperSelectionChangeBound: EventListener = (event) =>
        this.onCropperSelectionChange(event as CustomEvent<Selection>);
    private onCropperImageTransformBound: EventListener = (event) =>
        this.onCropperImageTransform(event as CustomEvent<unknown>);

    constructor(cropper: CropperJS) {
        this._cropperInstance = cropper;
        if (!this._cropperInstance)
            throw new Error("CropperJS instance is required");

        const cropperSelection = this._cropperInstance.getCropperSelection();
        if (!cropperSelection)
            throw new Error("CropperSelection not available");
        this.cropperSelection = cropperSelection;

        const cropperCanvas = this._cropperInstance.getCropperCanvas();
        if (!cropperCanvas) throw new Error("CropperCanvas not available");
        this.cropperCanvas = cropperCanvas;

        const cropperImage = this._cropperInstance.getCropperImage();
        if (!cropperImage) throw new Error("CropperImage not available");
        this.cropperImage = cropperImage;

        this.init();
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
            wantedHeight / sourceHeight,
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
            finalHeight,
        );
        resultCanvasContext.restore();

        const imgData = resultCanvasContext.getImageData(
            0,
            0,
            wantedWidth,
            wantedHeight,
        );
        const pixelData = imgData.data;

        for (let i = 0; i < pixelData.length; i += 4) {
            const r5 = pixelData[i]! >> 3; // 5 bits for red
            const g6 = pixelData[i + 1]! >> 2; // 6 bits for green
            const b5 = pixelData[i + 2]! >> 3; // 5 bits for blue

            // Expand back to 8 bits per channel
            pixelData[i] = (r5 << 3) | (r5 >> 2);
            pixelData[i + 1] = (g6 << 2) | (g6 >> 4);
            pixelData[i + 2] = (b5 << 3) | (b5 >> 2);
        }

        resultCanvasContext.putImageData(imgData, 0, 0);

        return canvasResult;
    }

    public destroy() {
        this.cropperSelection.removeEventListener(
            "change",
            this.onCropperSelectionChangeBound,
        );
        this.cropperImage.removeEventListener(
            "transform",
            this.onCropperImageTransformBound,
        );
    }

    private init() {
        this.cropperSelection.addEventListener(
            "change",
            this.onCropperSelectionChangeBound,
        );
        this.cropperImage.addEventListener(
            "transform",
            this.onCropperImageTransformBound,
        );
    }

    private onCropperSelectionChange(event: CustomEvent<Selection>) {
        if (!this.cropperCanvas || !this.cropperImage) return;

        const selection = event.detail;

        // if (selection.width < 320 || selection.height < 240) {
        //     // Enforce minimum size of 320x240
        //     event.preventDefault();

        //     this.setCropperSelection({
        //         x: selection.x,
        //         y: selection.y,
        //         width: Math.max(320, selection.width),
        //         height: Math.max(240, selection.height),
        //     });
        // }

        const cropperCanvasRect = this.cropperCanvas.getBoundingClientRect();
        const cropperImageRect = this.cropperImage.getBoundingClientRect();

        const maxSelection: Selection = {
            x: cropperImageRect.left - cropperCanvasRect.left,
            y: cropperImageRect.top - cropperCanvasRect.top,
            width: cropperImageRect.width,
            height: cropperImageRect.height,
        };

        if (!this.inSelection(selection, maxSelection)) {
            event.preventDefault();
        }

        const cropperSelectionRect =
            this.cropperSelection.getBoundingClientRect();
        const aspectRatio = selection.width / selection.height;
        const expectedAspectRatio = 4 / 3;

        let targetSelection: Selection | null = null;
        if (selection.width != Math.round(cropperSelectionRect.width)) {
            if (Math.abs(aspectRatio - expectedAspectRatio) > 0.01) {
                const targetHeight = Math.round(
                    selection.width / expectedAspectRatio,
                );
                targetSelection = {
                    x: selection.x,
                    y: selection.y,
                    width: selection.width,
                    height: targetHeight,
                };
            }
        }

        if (selection.height != Math.round(cropperSelectionRect.height)) {
            if (Math.abs(aspectRatio - expectedAspectRatio) > 0.01) {
                const targetWidth = Math.round(
                    selection.height * expectedAspectRatio,
                );
                targetSelection = {
                    x: selection.x,
                    y: selection.y,
                    width: targetWidth,
                    height: selection.height,
                };
            }
        }

        // if (targetSelection) {
        //     event.preventDefault();
        //     this.setCropperSelection(targetSelection);
        // }
    }

    private setCropperSelection(selection: Selection) {
        setTimeout(() => {
            this.cropperSelection.$change(
                selection.x,
                selection.y,
                selection.width,
                selection.height,
            );
        }, 0);
    }

    private onCropperImageTransform(event: CustomEvent) {
        const cropperCanvasRect = this.cropperCanvas.getBoundingClientRect();

        // 1. Clone the cropper image.
        const cropperImageClone = this.cropperImage.cloneNode() as CropperImage;

        // 2. Apply the new matrix to the cropper image clone.
        cropperImageClone.style.transform = `matrix(${event.detail.matrix.join(
            ", ",
        )})`;

        // 3. Make the cropper image clone invisible.
        cropperImageClone.style.opacity = "0";

        // 4. Append the cropper image clone to the cropper canvas.
        this.cropperCanvas.appendChild(cropperImageClone);

        // 5. Compute the boundaries of the cropper image clone.
        const cropperImageRect = cropperImageClone.getBoundingClientRect();

        // 6. Remove the cropper image clone.
        this.cropperCanvas.removeChild(cropperImageClone);

        const selection: Selection = {
            x: this.cropperSelection.x,
            y: this.cropperSelection.y,
            width: this.cropperSelection.width,
            height: this.cropperSelection.height,
        };
        const maxSelection: Selection = {
            x: cropperImageRect.left - cropperCanvasRect.left,
            y: cropperImageRect.top - cropperCanvasRect.top,
            width: cropperImageRect.width,
            height: cropperImageRect.height,
        };

        // // Ensure the selection is within the image boundaries
        // if (!this.inSelection(selection, maxSelection)) {
        //     event.preventDefault();
        //     return;
        // }
    }

    private inSelection(a: Selection, b: Selection) {
        return (
            a.x >= b.x &&
            a.y >= b.y &&
            a.x + a.width <= b.x + b.width &&
            a.y + a.height <= b.y + b.height
        );
    }
}
