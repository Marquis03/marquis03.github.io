const fs = require("node:fs");

function readPngSize(buffer) {
    if (buffer.length < 24 || buffer.toString("ascii", 12, 16) !== "IHDR") {
        return null;
    }
    return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
    };
}

function readJpegSize(buffer) {
    if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
        return null;
    }
    let offset = 2;
    while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
            offset += 1;
            continue;
        }
        while (offset < buffer.length && buffer[offset] === 0xff) offset += 1;
        if (offset >= buffer.length) break;
        const marker = buffer[offset];
        offset += 1;
        if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
            continue;
        }
        if (offset + 2 > buffer.length) break;
        const length = buffer.readUInt16BE(offset);
        if (length < 2 || offset + length > buffer.length) break;
        const isSof =
            (marker >= 0xc0 && marker <= 0xc3) ||
            (marker >= 0xc5 && marker <= 0xc7) ||
            (marker >= 0xc9 && marker <= 0xcb) ||
            (marker >= 0xcd && marker <= 0xcf);
        if (isSof && offset + 7 < buffer.length) {
            return {
                height: buffer.readUInt16BE(offset + 3),
                width: buffer.readUInt16BE(offset + 5),
            };
        }
        offset += length;
    }
    return null;
}

function readWebpSize(buffer) {
    if (
        buffer.length < 30 ||
        buffer.toString("ascii", 0, 4) !== "RIFF" ||
        buffer.toString("ascii", 8, 12) !== "WEBP"
    ) {
        return null;
    }
    const chunk = buffer.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
        const width = 1 + buffer.readUIntLE(24, 3);
        const height = 1 + buffer.readUIntLE(27, 3);
        return { width, height };
    }
    if (chunk === "VP8 ") {
        if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) {
            return null;
        }
        return {
            width: buffer.readUInt16LE(26) & 0x3fff,
            height: buffer.readUInt16LE(28) & 0x3fff,
        };
    }
    if (chunk === "VP8L") {
        if (buffer[20] !== 0x2f) return null;
        const bits = buffer.readUInt32LE(21);
        return {
            width: (bits & 0x3fff) + 1,
            height: ((bits >> 14) & 0x3fff) + 1,
        };
    }
    return null;
}

function readSvgSize(buffer) {
    const text = buffer.toString("utf8", 0, Math.min(buffer.length, 4096));
    const svgMatch = text.match(/<svg\b[^>]*>/i);
    if (!svgMatch) return null;
    const tag = svgMatch[0];

    const viewBoxMatch = tag.match(/\bviewBox\s*=\s*["']\s*[-+]?[\d.]+[\s,]+[-+]?[\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i);
    if (viewBoxMatch) {
        const width = Math.round(Number.parseFloat(viewBoxMatch[1]));
        const height = Math.round(Number.parseFloat(viewBoxMatch[2]));
        if (width > 0 && height > 0) return { width, height };
    }

    const widthMatch = tag.match(/\bwidth\s*=\s*["']\s*([\d.]+)/i);
    const heightMatch = tag.match(/\bheight\s*=\s*["']\s*([\d.]+)/i);
    if (widthMatch && heightMatch) {
        const width = Math.round(Number.parseFloat(widthMatch[1]));
        const height = Math.round(Number.parseFloat(heightMatch[1]));
        if (width > 0 && height > 0) return { width, height };
    }
    return null;
}

function readImageSize(filePath) {
    const buffer = fs.readFileSync(filePath);
    if (filePath.toLowerCase().endsWith(".svg")) {
        return readSvgSize(buffer);
    }
    if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50) {
        return readPngSize(buffer);
    }
    if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xd8) {
        return readJpegSize(buffer);
    }
    if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF") {
        return readWebpSize(buffer);
    }
    return null;
}

module.exports = { readImageSize };
