import { SerialComms } from "./SerialComms";
import chalk from "chalk";

const PORT = "COM3";
const BAUD = 115200;

let isBaudChangeInProgress = false;
let isReadyForUpload = false;
let isDeviceIdle = false;

let expectedBaudRate: number = -1;

function promiseTimeout(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

const serialComms = new SerialComms(PORT, BAUD);

function onScriptInterruptCalled() {
    serialComms.close().catch((err) => {
        console.error("Error during port close:", err);
    });
}

function coutMonitor(message: string) {
    const tag =
        chalk.rgb(80, 80, 80)("[ monitor ") +
        chalk.rgb(80, 80, 250)("<=") +
        chalk.rgb(80, 80, 80)(" ]");
    console.log(tag + " " + chalk.rgb(180, 180, 180)(message.replace(/\r?\n$/, "")));
}

function coutSend(message: string) {
    const tag =
        chalk.rgb(80, 80, 80)(`[ ${"send".padEnd(7,' ')} `) +
        chalk.rgb(80, 250, 80)("=>") +
        chalk.rgb(80, 80, 80)(" ]");
    console.log(tag + " " + chalk.rgb(180, 180, 180)(message.replace(/\r?\n$/, "")));
}

function coutError(message: string, err?: unknown) {
    let fullMessage = message;
    
    if (err) {
        if (typeof err === "string") {
            fullMessage += ": " + err;
        } else if (err instanceof Error) {
            fullMessage += ": " + err.message;
        }
    }

    console.log(chalk.red("[ error ] ") + chalk.rgb(255, 100, 100)(fullMessage));
}

function coutInfo(message: string) {
    console.log(chalk.cyan("[ info ] ") + chalk.rgb(100, 255, 255)(message));
}

process.on("SIGINT", onScriptInterruptCalled);
process.on("SIGTERM", onScriptInterruptCalled);

serialComms.events.on("data-recieved", (data) => {
    if (typeof data !== "string") {
        console.log("Received non-string data:", data);
        return;
    }

    coutMonitor(data);

    processCommandsAsync(data).catch((err) => {
        console.error("Error processing command:", err);
    });
});

async function writeLine(line: string): Promise<void> {
    coutSend(line);
    return serialComms.writeLine(line);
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

    if (line.startsWith("STATUS")) {
        await onStatusRecievedCallback(line);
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
        isBaudChangeInProgress = false;
        expectedBaudRate = -1;

        await promiseTimeout(500);

        await writeLine("STATUS\n");
        return;
    }
}

async function onBaudCommandReceivedCallback(line: string): Promise<void> {
    if (line.length <= 5) {
        coutError(`Invalid baud rate received: ${line}`);
        return;
    }

    const newBaud = parseInt(line.slice(5).trim(), 10);
    if (isNaN(newBaud) || newBaud <= 0) {
        coutError(`Invalid baud rate received: ${line}`);
        return;
    }

    if (newBaud === serialComms.baudRate) {
        coutInfo(`Baud rate already at ${newBaud}, no change needed`);
        return;
    }

    await writeLine(`BAUD ${newBaud}\n`);

    isBaudChangeInProgress = true;
    expectedBaudRate = newBaud;
}

async function initializeSerialComms(): Promise<void> {
    const pollIntervalMs = 200;

    await serialComms.open();

    await writeLine("STATUS\n");

    while (!isDeviceIdle) {
        await promiseTimeout(pollIntervalMs);
    }
}

async function uploadDataToDevice(): Promise<void> {
    const pollIntervalMs = 200;

    await writeLine("UPLOAD_START\n");

    coutInfo("Waiting for device to be ready for upload...");

    while (!isReadyForUpload) {
        await promiseTimeout(pollIntervalMs);
    }

    coutInfo("Upload started...");

    coutInfo("Upload finished.");

    await writeLine("UPLOAD_STOP\n");
}

async function waitForDeviceToSettle(): Promise<void> {
    const pollIntervalMs = 200;

    coutInfo("Waiting for device to settle...");

    while (isBaudChangeInProgress) {
        await promiseTimeout(pollIntervalMs);
    }

    while (!isDeviceIdle) {
        await promiseTimeout(pollIntervalMs * 3);
        writeLine("STATUS\n");
    }

    coutInfo("Device settled.");
}

const scriptStages = [
    initializeSerialComms,
    uploadDataToDevice,
    waitForDeviceToSettle,
];

async function runScriptStagesSequentially() {
    for (const stage of scriptStages) {
        try {
            await stage();
        } catch (err) {
            coutError("Error during process:", err);
            break;
        }
    }
}

runScriptStagesSequentially()
    .catch((err) => {
        coutError("Error during script stages", err);
    })
    .finally(() => {
        serialComms
            .close()
            .catch((err) => {
                coutError("Error during serial communication close", err);
            })
            .finally(() => {
                process.exit(0);
            });
    });
