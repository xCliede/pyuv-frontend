import EventEmitter, { on, once } from "events";
import { ReadlineParser, SerialPort } from "serialport";

export type SerialCommsEvents = {
    "data-recieved": [unknown];
    "port-closed": [];
};

export class SerialCommsError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "SerialCommsError";
    }
}

export class SerialComms {
    private port: SerialPort;
    private parser: ReadlineParser;

    private readonly boundOnParserDataReceived = this.onParserDataReceived.bind(this);

    private _eventEmitter: EventEmitter<SerialCommsEvents> =
        new EventEmitter<SerialCommsEvents>();

    public get events(): EventEmitter<SerialCommsEvents> {
        return this._eventEmitter;
    }

    public get baudRate(): number {
        return this.port.baudRate;
    }

    constructor(portPath: string, baudRate: number = 115200) {
        this.port = new SerialPort({
            path: portPath,
            baudRate: baudRate,
            autoOpen: false,
        });

        this.parser = this.port.pipe(new ReadlineParser({ delimiter: "\n" }));
    }

    public async open(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.port.open((err) => {
                if (err) {
                    console.error("Error opening port:", err.message);
                    reject(
                        new SerialCommsError(
                            `Error opening port: ${err.message}`
                        )
                    );
                }

                this.parser.on("data", this.boundOnParserDataReceived);
                resolve();
            });
        });
    }

    public async close(): Promise<void> {
        if (!this.port?.isOpen) return;

        this.parser.off("data", this.boundOnParserDataReceived);

        const closePromise = new Promise<void>(async (resolve, reject) => {
            try {
                this.port.close((err) => {
                    if (err) {
                        reject(
                            new SerialCommsError(
                                `Error closing port: ${err.message}`
                            )
                        );
                    } else {
                        resolve();
                    }
                });
            } catch (err) {
                reject(new SerialCommsError(`Error during port close: ${err}`));
            }
        });


        await closePromise;

        try {
            this._eventEmitter.emit("port-closed");
        } catch (err) {
            throw new SerialCommsError(
                `Error during port closing callback: ${err}`
            );
        }
    }

    public async writeLine(s: string): Promise<void> {
        await new Promise<void>((resolve, reject) =>
            this.port.write(s, (err) => {
                if (err) {
                    reject(
                        new SerialCommsError(`Error writing to port: ${err}`)
                    );
                }

                resolve();
            })
        );

        // Avoid interleaving with device prints
        if (this.port.writableNeedDrain) await once(this.port, "drain");
    }

    public async writeBuffer(buffer: Buffer): Promise<void> {
        await new Promise<void>((resolve, reject) => {
            this.port.write(buffer, (err) => {
                if (err) {
                    reject(new SerialCommsError(`Error writing to port: ${err}`));
                } else {
                    resolve();
                }
            });
        });

        // Avoid interleaving with device prints
        if (this.port.writableNeedDrain) await once(this.port, "drain");
    }

    public async setBaudRate(baudRate: number): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            this.port.update({ baudRate: baudRate }, (err) => {
                if (err) {
                    reject(new SerialCommsError(`Error setting baud rate: ${err.message}`));
                } else {
                    resolve();
                }
            });
        });
    }

    private onParserDataReceived(chunk: unknown): void {
        if (!chunk) {
            return;
        }

        this._eventEmitter.emit("data-recieved", chunk);
    }
}
