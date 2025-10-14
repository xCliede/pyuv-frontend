import express from "express";
import morgan from "morgan";
import path from "path";
import { promises as fs } from "fs";

const SIMULATE_SLOW_UPLOAD = true;
const SIMULATE_SLOW_UPLOAD_DELAY = 2000;

const app = express();

const imagesDir = path.join(__dirname, "..", "public", "images");

app.use(morgan("dev"));
app.use(express.json());

// Serve the public directory at /public so returned URLs can be used directly in the browser
app.use("/", express.static(path.join(__dirname, "..", "public")));

app.get("/", (_req, res) => {
    res.json({ message: "yuv2_be_sim running" });
});

app.get("/api/images", async (_req, res) => {
    try {
        const dirents = await fs.readdir(imagesDir, { withFileTypes: true });
        const names = dirents
            .filter((d) => d.isFile())
            .map((d) => d.name)
            .filter((n) => /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(n));

        const payload = await Promise.all(
            names.map(async (name) => {
                const full = path.join(imagesDir, name);
                const stat = await fs.stat(full);
                return {
                    name,
                    url: `/images/${encodeURIComponent(name)}`,
                    lastModified: stat.mtime,
                };
            })
        );

        res.json(payload);
    } catch (err) {
        console.error("Error reading images folder:", err);
        res.status(500).json({ error: "failed to read images" });
    }
});

app.post("/api/upload", async (req, res) => {
    const name = req.headers["x-filename"];
    if (!name || typeof name !== "string") {
        return res.status(400).json({ error: "Invalid image name" });
    }

    // Check headers for content-type octet-stream
    if (req.headers["content-type"] !== "application/octet-stream") {
        return res.status(400).json({ error: "Invalid content-type" });
    }

    const imagePath = path.join(imagesDir, name);
    // Check if file already exists
    try {
        await fs.access(imagePath);
        return res.status(409).json({ error: "file already exists" });
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
            console.error("Error checking file existence:", error);
            return res.status(500).json({ error: "internal server error" });
        }
        // File does not exist, continue
    }

    const chunks: Buffer[] = [];
    req.on("data", (chunk) => {
        console.log("Received chunk of size:", chunk.length);

        if (SIMULATE_SLOW_UPLOAD) {
            const start = Date.now();
            while (Date.now() - start < SIMULATE_SLOW_UPLOAD_DELAY) {
                // Busy wait
            }
        }

        chunks.push(chunk);
    });

    req.on("end", async () => {
        if (SIMULATE_SLOW_UPLOAD) {
            const start = Date.now();
            while (Date.now() - start < SIMULATE_SLOW_UPLOAD_DELAY) {
                // Busy wait
            }
        }

        console.log("File upload complete");
        const buffer = Buffer.concat(chunks);
        await fs.writeFile(imagePath, buffer, { flag: "a+" });
        res.status(201).json({ message: "File uploaded successfully" });
    });

    req.on("error", (err) => {
        console.error("Error receiving file:", err);
        res.status(500).json({ error: "file upload failed" });
    });
});

app.delete("/api/images/delete", async (req, res) => {
    const { name } = req.query;
    if (!name || typeof name !== "string") {
        return res.status(400).json({ error: "Invalid image name" });
    }

    const filePath = path.join(imagesDir, name);
    try {
        await fs.unlink(filePath);
        res.status(204).send();
    } catch (err) {
        console.error("Error deleting image:", err);
        res.status(500).json({ error: "failed to delete image" });
    }
});

app.get("/health", (_req, res) => {
    res.status(200).send("ok");
});

const port = Number(process.env.PORT) || 3000;

export const server = app.listen(port, () => {
    console.log(
        `Server listening on http://localhost:${port} (env: ${
            process.env.NODE_ENV || "development"
        })`
    );
});

function shutdown() {
    console.log("Shutting down...");
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

export default app;
