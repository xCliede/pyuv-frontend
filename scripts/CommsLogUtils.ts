import chalk from "chalk";

// Output color definitions
const TX_COLOR_CHALK = chalk.rgb(80, 250, 80);
const RX_COLOR_CHALK = chalk.rgb(80, 80, 250);
const COMM_TXRX_TAG_COLOR_CHALK = chalk.rgb(80, 80, 80);
const COMM_TXRX_MSG_COLOR_CHALK = chalk.rgb(180, 180, 180);

// Default configuration
const TX_TAG = "send";
const RX_TAG = "recv";
const COMM_TXRX_TAG_MAX_LENGTH = [TX_TAG.length, RX_TAG.length].reduce((a, b) => Math.max(a, b), 0);

function getTxLogTag(tag: string): string {
    const tagText = tag.trim().padEnd(COMM_TXRX_TAG_MAX_LENGTH, ' ');

    return COMM_TXRX_TAG_COLOR_CHALK(`[ ${tagText} `) +
        TX_COLOR_CHALK("=>") +
        COMM_TXRX_TAG_COLOR_CHALK(" ]");
}

function getRxLogTag(tag: string): string {
    const tagText = tag.trim().padEnd(COMM_TXRX_TAG_MAX_LENGTH, ' ');

    return COMM_TXRX_TAG_COLOR_CHALK(`[ ${tagText} `) +
        RX_COLOR_CHALK("<=") +
        COMM_TXRX_TAG_COLOR_CHALK(" ]");
}

export function logTx(message: string) {
    console.log(getTxLogTag(TX_TAG) + " " + COMM_TXRX_MSG_COLOR_CHALK(message.replace(/\r?\n$/, "")));
}

export function logRx(message: string) {
    console.log(getRxLogTag(RX_TAG) + " " + COMM_TXRX_MSG_COLOR_CHALK(message.replace(/\r?\n$/, "")));
}

export function logError(message: string, err?: unknown) {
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

export function logInfo(message: string) {
    console.log(chalk.cyan("[ info ] ") + chalk.rgb(100, 255, 255)(message));
}