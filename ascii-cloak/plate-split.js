// 苍绿之眼 · 昼夜
// Generated to match tools/ascii/build.mjs — edit tools/ascii/plates.ts alongside.
// An ascii.rest piece (MIT, https://github.com/bas3line/ascii): meta, and a
// default factory returning a frame function (t, env) => text.
//   <ascii-art piece="" src="/ascii-cloak/plate-split.js"></ascii-art>

// ---------- shared helpers ----------
function hash(a, b = 0, c = 0) {
    let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35) ^ Math.imul(c + 1, 0x27d4eb2d);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
function swell(x, period, row) {
    const u = x / period;
    const i = Math.floor(u);
    const f = u - i;
    const s = f * f * (3 - 2 * f);
    return hash(i, row, 7) * (1 - s) + hash(i + 1, row, 7) * s;
}
class Grid {
    constructor(cols, rows) {
        this.cols = cols;
        this.rows = rows;
        this.chars = new Array(cols * rows).fill(" ");
        this.ink = new Array(cols * rows).fill(-1);
    }
    set(c, r, ch, ink) {
        c = Math.round(c);
        r = Math.round(r);
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows)
            return;
        const i = r * this.cols + c;
        this.chars[i] = ch;
        this.ink[i] = ink;
    }
    get(c, r) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows)
            return " ";
        return this.chars[r * this.cols + c];
    }
    text() {
        const out = [];
        for (let r = 0; r < this.rows; r++)
            out.push(this.chars.slice(r * this.cols, (r + 1) * this.cols).join(""));
        while (out.length && !out[out.length - 1].trim())
            out.pop();
        return out.join("\n");
    }
    frame(env) {
        if (env?.color)
            for (let i = 0; i < env.color.length; i++)
                env.color[i] = this.ink[i] < 0 ? BG : this.ink[i];
        return this.text();
    }
}
const PALETTE = ["#050806", "#9ff0c0", "#c8f7da", "#3f7a5a", "#6fbf93", "#d3e6da", "#8c2f24", "#2a3d33", "#16312a"];
const BG = 0;
const INK = 1;
const GLOW = 2;
const FAR = 3;
const BODY = 4;
const NEAR = 5;
const RED = 6;
const SCLERA = 7;
const SCLERA_DIM = 8;
const PUPIL = 0;
const PLATE_COLS = 64;
const PLATE_ROWS = 9;
const PLATE_MID = 4;
const PLATE_LOOP = 12;
function plateOf(name, note, still, draw) {
    return {
        meta: {
            name,
            category: "scenes",
            note,
            cols: PLATE_COLS,
            rows: PLATE_ROWS,
            fps: 12,
            palette: PALETTE,
            ground: PALETTE[0],
            loop: PLATE_LOOP,
            still,
        },
        default: () => (t, env) => {
            const g = new Grid(PLATE_COLS, PLATE_ROWS);
            draw(g, t);
            return g.frame(env);
        },
    };
}

function cloakPlateSplit() {
    return plateOf("昼夜", "一颗石头划过天空，切开一半白天、一半黑夜", 5.4, (g, t) => {
        const ROOF = PLATE_ROWS - 1;
        for (let c = 0; c < PLATE_COLS; c++)
            g.set(c, ROOF, c % 6 === 0 ? "┬" : "─", FAR);
        const p = (t % PLATE_LOOP) / PLATE_LOOP;
        const fly = Math.min(1, p / 0.38);
        const hold = p < 0.84 ? 1 : 1 - (p - 0.84) / 0.16;
        const maxCol = Math.floor(4 + fly * (PLATE_COLS - 10));
        const arcY = (c) => {
            const u = (c - 4) / (PLATE_COLS - 10);
            return ROOF - 1 - Math.sin(u * Math.PI) * 5.8 - u * 0.4;
        };
        const splitCol = Math.min(34, maxCol);
        for (let r = 0; r < ROOF; r++) {
            for (let c = 0; c < PLATE_COLS; c++) {
                if (c > maxCol)
                    continue;
                const seam = splitCol - (r - 4) * 1.1;
                if (c < seam - 1 && hold > 0.15) {
                    const n = hash(c, r, 91);
                    if (n > 0.72 - hold * 0.12)
                        g.set(c, r, n > 0.88 ? "░" : "·", n > 0.9 ? NEAR : BODY);
                }
                else if (c > seam + 1 && hold > 0.15) {
                    const n = hash(c, r, 97);
                    if (n > 0.92)
                        g.set(c, r, n > 0.97 ? "✦" : "·", n > 0.97 ? INK : SCLERA_DIM);
                }
            }
        }
        if (maxCol >= 28 && hold > 0.1) {
            for (let r = 0; r < ROOF; r++) {
                const sc = Math.round(splitCol - (r - 4) * 1.1);
                g.set(sc, r, "╱", hold > 0.5 ? GLOW : INK);
            }
        }
        if (hold > 0.08) {
            for (let c = 4; c <= maxCol; c++) {
                const y = arcY(c);
                if (c % 2 === 0)
                    g.set(c, y, "·", c > maxCol - 6 ? GLOW : INK);
            }
            if (fly < 1)
                g.set(maxCol, arcY(maxCol), "◆", GLOW);
        }
    });
}

export const meta = {
  "name": "昼夜",
  "category": "scenes",
  "note": "一颗石头划过天空，切开一半白天、一半黑夜",
  "cols": 64,
  "rows": 9,
  "fps": 12,
  "palette": [
    "#050806",
    "#9ff0c0",
    "#c8f7da",
    "#3f7a5a",
    "#6fbf93",
    "#d3e6da",
    "#8c2f24",
    "#2a3d33",
    "#16312a"
  ],
  "ground": "#050806",
  "loop": 12,
  "still": 5.4
};

export default cloakPlateSplit();
