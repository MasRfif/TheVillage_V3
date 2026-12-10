import { useMemo } from "react";

type QrSpec = {
    version: number;
    ecPerBlock: number;
    b1: number;
    d1: number;
    b2: number;
    d2: number;
    align: number[];
};

const QR_M_SPECS: QrSpec[] = [
    { version: 1, ecPerBlock: 10, b1: 1, d1: 16, b2: 0, d2: 0, align: [] },
    { version: 2, ecPerBlock: 16, b1: 1, d1: 28, b2: 0, d2: 0, align: [6, 18] },
    { version: 3, ecPerBlock: 26, b1: 1, d1: 44, b2: 0, d2: 0, align: [6, 22] },
    { version: 4, ecPerBlock: 18, b1: 2, d1: 32, b2: 0, d2: 0, align: [6, 26] },
    { version: 5, ecPerBlock: 24, b1: 2, d1: 43, b2: 0, d2: 0, align: [6, 30] },
    { version: 6, ecPerBlock: 16, b1: 4, d1: 27, b2: 0, d2: 0, align: [6, 34] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) {
            x ^= 0x11d;
        }
    }
    for (let i = 255; i < 512; i++) {
        GF_EXP[i] = GF_EXP[i - 255];
    }
})();

function gfMul(a: number, b: number): number {
    if (a === 0 || b === 0) return 0;

    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree: number): number[] {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
        const next = new Array<number>(poly.length + 1).fill(0);
        const factor = GF_EXP[i];
        for (let j = 0; j < poly.length; j++) {
            next[j] ^= poly[j];
            next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
    }

    return poly;
}

function rsEncode(data: number[], ecLen: number): number[] {
    const gen = rsGenerator(ecLen);
    const rem = new Array<number>(ecLen).fill(0);

    for (const byte of data) {
        const factor = byte ^ rem[0];
        rem.shift();
        rem.push(0);
        if (factor !== 0) {
            for (let j = 0; j < ecLen; j++) {
                rem[j] ^= gfMul(gen[j + 1], factor);
            }
        }
    }

    return rem;
}

function computeFormatBits(mask: number): number {
    // ECC Level M = 00
    const data = (0b00 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) {
        rem = (rem << 1) ^ ((rem >> 9) & 1 ? 0x537 : 0);
    }

    return ((data << 10) | rem) ^ 0x5412;
}

function encodeQrMatrix(text: string): number[][] {
    const encoder = new TextEncoder();
    let raw = Array.from(encoder.encode(text || "THE-VILLAGE"));

    let spec = QR_M_SPECS.find(
        (s) => raw.length + 2 <= s.b1 * s.d1 + s.b2 * s.d2,
    );
    if (!spec) {
        raw = raw.slice(0, 104);
        spec = QR_M_SPECS[QR_M_SPECS.length - 1];
    }

    const dataCapBytes = spec.b1 * spec.d1 + spec.b2 * spec.d2;
    const size = spec.version * 4 + 17;

    const bits: number[] = [];
    const pushBits = (val: number, length: number) => {
        for (let i = length - 1; i >= 0; i--) {
            bits.push((val >> i) & 1);
        }
    };

    // Byte mode indicator (0100) + 8-bit length + UTF-8 bytes
    pushBits(0b0100, 4);
    pushBits(raw.length, 8);
    for (const byte of raw) {
        pushBits(byte, 8);
    }

    const capBits = dataCapBytes * 8;
    pushBits(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8 !== 0) {
        bits.push(0);
    }

    const codewords: number[] = [];
    for (let i = 0; i < bits.length; i += 8) {
        let val = 0;
        for (let j = 0; j < 8; j++) {
            val = (val << 1) | bits[i + j];
        }
        codewords.push(val);
    }

    const padBytes = [0xec, 0x11];
    let padIndex = 0;
    while (codewords.length < dataCapBytes) {
        codewords.push(padBytes[padIndex % 2]);
        padIndex++;
    }

    const dataBlocks: number[][] = [];
    const ecBlocks: number[][] = [];
    let offset = 0;

    for (let i = 0; i < spec.b1; i++) {
        const blk = codewords.slice(offset, offset + spec.d1);
        offset += spec.d1;
        dataBlocks.push(blk);
        ecBlocks.push(rsEncode(blk, spec.ecPerBlock));
    }
    for (let i = 0; i < spec.b2; i++) {
        const blk = codewords.slice(offset, offset + spec.d2);
        offset += spec.d2;
        dataBlocks.push(blk);
        ecBlocks.push(rsEncode(blk, spec.ecPerBlock));
    }

    const finalCodewords: number[] = [];
    const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
        for (const blk of dataBlocks) {
            if (i < blk.length) {
                finalCodewords.push(blk[i]);
            }
        }
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
        for (const blk of ecBlocks) {
            finalCodewords.push(blk[i]);
        }
    }

    const grid = Array.from({ length: size }, () =>
        new Array<number>(size).fill(0),
    );
    const isFunc = Array.from({ length: size }, () =>
        new Array<boolean>(size).fill(false),
    );

    const setFunc = (r: number, c: number, dark: boolean) => {
        grid[r][c] = dark ? 1 : 0;
        isFunc[r][c] = true;
    };

    const drawFinder = (r0: number, c0: number) => {
        for (let dr = -1; dr <= 7; dr++) {
            for (let dc = -1; dc <= 7; dc++) {
                const r = r0 + dr;
                const c = c0 + dc;
                if (r >= 0 && r < size && c >= 0 && c < size) {
                    if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
                        const dist = Math.max(
                            Math.abs(dr - 3),
                            Math.abs(dc - 3),
                        );
                        setFunc(r, c, dist !== 2);
                    } else {
                        setFunc(r, c, false);
                    }
                }
            }
        }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (const r0 of spec.align) {
        for (const c0 of spec.align) {
            if (isFunc[r0][c0]) continue;
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    setFunc(
                        r0 + dr,
                        c0 + dc,
                        Math.max(Math.abs(dr), Math.abs(dc)) !== 1,
                    );
                }
            }
        }
    }

    for (let i = 8; i < size - 8; i++) {
        if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
        if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }

    setFunc(size - 8, 8, true);
    for (let i = 0; i < 9; i++) {
        if (!isFunc[8][i]) setFunc(8, i, false);
        if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
        if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, false);
        if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, false);
    }

    const bitStream: number[] = [];
    for (const cw of finalCodewords) {
        for (let i = 7; i >= 0; i--) {
            bitStream.push((cw >> i) & 1);
        }
    }

    let bi = 0;
    let upward = true;
    for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col -= 1;
        for (let step = 0; step < size; step++) {
            const r = upward ? size - 1 - step : step;
            for (const dc of [0, -1]) {
                const c = col + dc;
                if (!isFunc[r][c]) {
                    grid[r][c] = bi < bitStream.length ? bitStream[bi] : 0;
                    bi++;
                }
            }
        }
        upward = !upward;
    }

    const maskCond = (m: number, r: number, c: number): boolean => {
        switch (m) {
            case 0:
                return (r + c) % 2 === 0;
            case 1:
                return r % 2 === 0;
            case 2:
                return c % 3 === 0;
            case 3:
                return (r + c) % 3 === 0;
            case 4:
                return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
            case 5:
                return ((r * c) % 2) + ((r * c) % 3) === 0;
            case 6:
                return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
            default:
                return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
        }
    };

    const drawFormat = (mat: number[][], mask: number) => {
        const fb = computeFormatBits(mask);
        for (let i = 0; i < 6; i++) {
            mat[8][i] = (fb >> (14 - i)) & 1;
        }
        mat[8][7] = (fb >> 8) & 1;
        mat[8][8] = (fb >> 7) & 1;
        mat[7][8] = (fb >> 6) & 1;
        for (let i = 0; i < 6; i++) {
            mat[5 - i][8] = (fb >> (5 - i)) & 1;
        }
        for (let i = 0; i < 8; i++) {
            mat[8][size - 1 - i] = (fb >> i) & 1;
        }
        for (let i = 0; i < 7; i++) {
            mat[size - 1 - i][8] = (fb >> (14 - i)) & 1;
        }
    };

    let bestMat = grid;
    let bestPen = Number.MAX_SAFE_INTEGER;

    for (let m = 0; m < 8; m++) {
        const mat = grid.map((row) => [...row]);
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (!isFunc[r][c] && maskCond(m, r, c)) {
                    mat[r][c] ^= 1;
                }
            }
        }
        drawFormat(mat, m);

        let pen = 0;
        for (let r = 0; r < size; r++) {
            let run = 1;
            for (let c = 1; c < size; c++) {
                if (mat[r][c] === mat[r][c - 1]) {
                    run++;
                } else {
                    if (run >= 5) pen += run - 2;
                    run = 1;
                }
            }
            if (run >= 5) pen += run - 2;
        }
        for (let c = 0; c < size; c++) {
            let run = 1;
            for (let r = 1; r < size; r++) {
                if (mat[r][c] === mat[r - 1][c]) {
                    run++;
                } else {
                    if (run >= 5) pen += run - 2;
                    run = 1;
                }
            }
            if (run >= 5) pen += run - 2;
        }
        for (let r = 0; r < size - 1; r++) {
            for (let c = 0; c < size - 1; c++) {
                const sum =
                    mat[r][c] +
                    mat[r][c + 1] +
                    mat[r + 1][c] +
                    mat[r + 1][c + 1];
                if (sum === 0 || sum === 4) pen += 3;
            }
        }

        if (pen < bestPen) {
            bestPen = pen;
            bestMat = mat;
        }
    }

    return bestMat;
}

export default function TicketQrCode({
    value,
    size = 136,
}: {
    value: string;
    size?: number;
}) {
    const { moduleCount, pathData } = useMemo(() => {
        const matrix = encodeQrMatrix(value);
        const count = matrix.length;
        const quiet = 2;
        const segments: string[] = [];

        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (matrix[r][c] === 1) {
                    segments.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
                }
            }
        }

        return {
            moduleCount: count + quiet * 2,
            pathData: segments.join(""),
        };
    }, [value]);

    return (
        <svg
            width={size}
            height={size}
            viewBox={`0 0 ${moduleCount} ${moduleCount}`}
            shapeRendering="crispEdges"
            role="img"
            aria-label={`QR Code tiket ${value}`}
            className="block"
        >
            <rect
                width={moduleCount}
                height={moduleCount}
                fill="#FFFFFF"
            />
            <path d={pathData} fill="#1A1714" />
        </svg>
    );
}
