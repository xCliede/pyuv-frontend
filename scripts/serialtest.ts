import { SerialComms } from "./SerialComms";
import { logInfo, logError, logRx, logTx } from "./CommsLogUtils";
import { promiseTimeout, runAsyncTasksSequentially } from "./PromiseUtils";
import { resolve } from "path";
import { createReadStream, readFileSync, statSync } from "fs";
import { crc32 } from "@foxglove/crc";
import { readdirSync } from "fs";

const PORT = "COM3";
const BAUD = 115200;

let isBaudChangeInProgress = false;
let isReadyForUpload = false;
let isDeviceIdle = false;
let isDeviceReadyToReceive = false;

let expectedBaudRate: number = -1;

const filesToUpload: { source: string; destination: string }[] = [];

const DIST_DIR = resolve(process.cwd(), "frontend/dist");

try {
    const s = statSync(DIST_DIR);
    if (!s.isDirectory()) {
        logError(`${DIST_DIR} is not a directory`);
    } else {
        const walk = (dir: string) => {
            for (const name of readdirSync(dir)) {
                const full = resolve(dir, name);
                const st = statSync(full);
                if (st.isDirectory()) {
                    walk(full);
                } else if (st.isFile()) {
                    const relToDist = full.slice(DIST_DIR.length + 1).replace(/\\/g, "/");
                    const sourceRelative = `frontend/dist/${relToDist}`; // e.g. "dist/index.html"
                    const destination = `/www/${relToDist}`;    // e.g. "/www/index.html"
                    filesToUpload.push({ source: sourceRelative, destination });
                }
            }
        };
        walk(DIST_DIR);
        logInfo(`Queued ${filesToUpload.length} file(s) from ${DIST_DIR} for upload.`);
    }
} catch (err) {
    logError(`Failed to read dist directory ${DIST_DIR}`, err);
    process.exit(1);
}

let outString = "Will upload the following files:\n";
filesToUpload.forEach((f) => {
    outString += ` - ${f.source} -> ${f.destination}\n`;
});
outString = outString.substring(0, outString.length - 1);
logInfo(outString);

const serialComms = new SerialComms(PORT, BAUD);

async function closeComms(): Promise<void> {
    try {
        await serialComms.close();
    } catch (err) {
        logError(`Error closing serial communications`, err);
    }
}

process.on("SIGINT", closeComms);
process.on("SIGTERM", closeComms);

serialComms.events.on("data-recieved", (data) => {
    if (typeof data !== "string") {
        logError("Received non-string data:", data);
        return;
    }

    logRx(data);

    processCommandsAsync(data).catch((err) => {
        logError("Error processing command:", err);
    });
});

async function sendCommand(line: string): Promise<void> {
    logTx(line);
    return serialComms.writeLine(line);
}

async function sendBuffer(buffer: Buffer): Promise<void> {
    logTx(`<${buffer.length} bytes of binary data>`);
    return serialComms.writeBuffer(buffer);
}

async function processCommandsAsync(data: string) {
    if (typeof data !== "string") return;

    const line = data.trim();

    if (line.startsWith("BAUD")) {
        await onBaudCommandReceivedCallback(line);
        return;
    }

    if (line === "OK") {
        await onOKReceivedCallback(line);
        return;
    }

    if (line === "READY") {
        await onReadyRecievedCallback(line);
        return;
    }

    if (line.startsWith("STATUS")) {
        await onStatusRecievedCallback(line);
        return;
    }

    if (line.startsWith("ERROR")) {
        await onErrorReceivedCallback(line);
        return;
    }
}

async function onStatusRecievedCallback(line: string): Promise<void> {
    const statusTags = line.split(" ").slice(1);
    isReadyForUpload = statusTags.includes("READY_FOR_UPLOAD");
    isDeviceIdle = statusTags.includes("IDLE");

    return;
}

async function onOKReceivedCallback(line: string): Promise<void> {
    if (isBaudChangeInProgress) {
        await promiseTimeout(100);

        await serialComms.setBaudRate(expectedBaudRate);

        await promiseTimeout(500);

        await sendCommand("STATUS\n");

        isBaudChangeInProgress = false;
        expectedBaudRate = -1;
        return;
    }

    if (isDeviceReadyToReceive) {
        isDeviceReadyToReceive = false;

        logInfo("File upload complete.");
        return;
    }
}

async function onReadyRecievedCallback(line: string): Promise<void> {
    logInfo("Device is ready to receive data.");
    isDeviceReadyToReceive = true;
}

async function onBaudCommandReceivedCallback(line: string): Promise<void> {
    if (line.length <= 5) {
        logError(`Invalid baud rate received: ${line}`);
        return;
    }

    const newBaud = parseInt(line.slice(5).trim(), 10);
    if (isNaN(newBaud) || newBaud <= 0) {
        logError(`Invalid baud rate received: ${line}`);
        return;
    }

    if (newBaud === serialComms.baudRate) {
        logInfo(`Baud rate already at ${newBaud}, no change needed`);
        return;
    }

    await sendCommand(`BAUD ${newBaud}\n`);

    isBaudChangeInProgress = true;
    expectedBaudRate = newBaud;
}

async function onErrorReceivedCallback(line: string): Promise<void> {
    const message = line.slice(5).trim();

    if (message) {
        logError(`Device reported error: ${message}`);
    } else {
        logError(`Device reported an unspecified error`);
    }
}

async function taskInitComms(): Promise<void> {
    const pollIntervalMs = 200;

    await serialComms.open();

    await sendCommand("STATUS\n");

    while (!isDeviceIdle) {
        await promiseTimeout(pollIntervalMs);
    }
}

async function taskUploadData(): Promise<void> {
    const pollIntervalMs = 200;

    await sendCommand("UPLOAD_START\n");

    logInfo("Waiting for device to be ready for upload...");

    while (!isReadyForUpload) {
        await promiseTimeout(pollIntervalMs);
    }

    logInfo("Starting upload...");

    for await (const fileEntry of filesToUpload) {
        logInfo(`Uploading file ${fileEntry.source} to ${fileEntry.destination}...`);
        const sourceFilePath = resolve(fileEntry.source);
        const destFilePath = fileEntry.destination;

        await putFile(sourceFilePath, destFilePath);
    }
    logInfo("Upload finished.");

    await sendCommand("UPLOAD_STOP\n");
}

async function putFile(source: string, destination: string): Promise<void> {
    const waitIntervalMs = 200;

    const fileSize = statSync(source).size;
    const fileContent = readFileSync(source);
    const crc = crc32(fileContent);
    const crcHex = crc.toString(16).toUpperCase().padStart(8, "0");

    await sendCommand(`PUT ${destination} ${fileSize} ${crcHex}\n`);

    // Wait for device to be ready to receive data
    while (!isDeviceReadyToReceive) {
        await promiseTimeout(waitIntervalMs);
    }

    logInfo(
        `Uploading ${fileSize} bytes to ${destination} (CRC32: ${crcHex})...`
    );

    const fileReadStream = createReadStream(source, {
        highWaterMark: 32 * 1024,
    });

    let sent = 0;
    for await (const chunk of fileReadStream) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        await sendBuffer(buffer);
        sent += buffer.length;

        if (sent !== 0 && sent % (256 * 1024) === 0) {
            logInfo(`Sent ${sent} / ${fileSize} bytes...`);
        }
    }

    logInfo(`Sent ${sent} / ${fileSize} bytes...`);   
    
    // Wait for device to process the final chunk
    while (isDeviceReadyToReceive) {
        await promiseTimeout(waitIntervalMs);
    }
}

async function taskWaitForSettle(): Promise<void> {
    const pollIntervalMs = 200;

    logInfo("Waiting for device to settle...");

    while (isBaudChangeInProgress) {
        await promiseTimeout(pollIntervalMs);
    }

    if (!isDeviceIdle) {
        await sendCommand("STATUS\n");

        while (!isDeviceIdle) {
            await promiseTimeout(pollIntervalMs * 3);
        }
    }


    logInfo("Device settled.");
}

runAsyncTasksSequentially([taskInitComms, taskUploadData, taskWaitForSettle])
    .catch((err) => {
        logError("Error during script stages", err);
    })
    .finally(async () => {
        await closeComms();
        process.exit(0);
    });
