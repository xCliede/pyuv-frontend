export async function sendOctetStreamWithProgress(
    arrayBuffer: ArrayBuffer,
    method: string,
    api: string,
    additionalHeaders: Record<string, string> = {},
    onProgress: (p: number) => void
): Promise<Response> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, api, true);
        xhr.setRequestHeader("Content-Type", "application/octet-stream");

        if (additionalHeaders) {
            for (const [key, value] of Object.entries(additionalHeaders)) {
                xhr.setRequestHeader(key, value);
            }
        }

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
