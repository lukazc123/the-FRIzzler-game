const canvas = document.getElementById("gui") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
export const guiCtx = ctx;

function resizeGui() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeGui);
resizeGui();

const FONT = '22px "Segoe UI", Arial, sans-serif';
const TYPE_SPEED = 45;   // znakov na sekundo

const dialog = {
    visible: false,
    speaker: "",
    text: "",
    shown: 0,                          
    choices: [] as string[],
    colors: [] as (string | null)[],   
    selected: 0,
    answered: false,
};
let time = 0;

export function showDialog(speaker: string, text: string, choices: string[] = []) {
    dialog.visible = true;
    dialog.speaker = speaker;
    dialog.text = text;
    dialog.shown = 0;
    dialog.choices = choices;
    dialog.colors = choices.map(() => null);
    dialog.selected = 0;
    dialog.answered = false;
}

export function hideDialog() { dialog.visible = false; }
export function isTextDone() { return dialog.shown >= dialog.text.length; }
export function skipText() { dialog.shown = dialog.text.length; }
export function hasChoices() { return dialog.choices.length > 0; }
export function getSelected() { return dialog.selected; }

export function moveSelection(delta: number) {
    const n = dialog.choices.length;
    if (n === 0 || dialog.answered) return;
    dialog.selected = (dialog.selected + delta + n) % n;
}

export function setChoiceColors(colors: (string | null)[]) {
    dialog.colors = colors;
    dialog.answered = true;
}

function box(x: number, y: number, w: number, h: number) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#2b2b3a";
    ctx.stroke();
}

function wrap(text: string, maxWidth: number): string[] {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(" ")) {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = word;
        } else {
            line = test;
        }
    }
    if (line) lines.push(line);
    return lines;
}

export function drawDialog(dt: number) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    if (!dialog.visible) return;

    time += dt;
    dialog.shown = Math.min(dialog.text.length, dialog.shown + TYPE_SPEED * dt);

    const bw = Math.min(800, w * 0.9);
    const bh = 150;
    const bx = (w - bw) / 2;
    const by = h - bh - 30;
    box(bx, by, bw, bh);

    ctx.font = FONT;
    ctx.textBaseline = "top";

    // govorec
    ctx.fillStyle = "#c62828";
    ctx.fillText(dialog.speaker, bx + 24, by + 14);

    // besedilo (typewriter); vrstice prelomimo na polnem besedilu, da se ne premikajo med pisanjem
    ctx.fillStyle = "#111";
    let left = Math.floor(dialog.shown);
    wrap(dialog.text, bw - 48).forEach((line, i) => {
        if (left <= 0) return;
        ctx.fillText(line.slice(0, left), bx + 24, by + 48 + i * 30);
        left -= line.length + 1;
    });

    const done = isTextDone();

    // odgovori
    if (done && dialog.choices.length > 0) {
        const lh = 36;
        const cw = Math.max(...dialog.choices.map(c => ctx.measureText(c).width)) + 70;
        const ch = dialog.choices.length * lh + 24;
        const cx = bx + bw - cw;
        const cy = by - ch - 10;
        box(cx, cy, cw, ch);
        dialog.choices.forEach((c, i) => {
            const y = cy + 16 + i * lh;
            ctx.fillStyle = dialog.colors[i] ?? "#111";
            ctx.fillText(c, cx + 44, y);
            if (i === dialog.selected) {
                ctx.fillStyle = "#111";
                ctx.fillText("▶", cx + 16, y);
            }
        });
    }

    // utripajoča puščica ▼ = pritisni E
    const waiting = done && (dialog.choices.length === 0 || dialog.answered);
    if (waiting && Math.floor(time * 2) % 2 === 0) {
        ctx.fillStyle = "#111";
        ctx.fillText("▼", bx + bw - 44, by + bh - 40);
    }
}