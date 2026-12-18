import { guiCtx as ctx } from "./DialogueGui.ts";
import type { Scene } from "./Scene.ts";
import { Npc, Quiz, Quest } from "./components/Npc.ts";

let open = false;       // ali je kartica izvlečena
let slide = 0;          // 0 = skrita, 1 = odprta (za animacijo)
let autoClose = 0;      // sekunde do samodejnega zaprtja
let lastScore = 0;
let mouseX = -1;
let mouseY = -1;
window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Tab odpre/zapre kartico
window.addEventListener("keydown", (e) => {
    if (e.code === "Tab") {
        e.preventDefault();                  // da Tab ne premakne fokusa
        if (!e.repeat) { open = !open; autoClose = 0; }
    }
});

export function drawNpcCard(scene: Scene, dt: number) {
    // vrstice: vsak NPC s kvizom ali questom
    const rows: { name: string; done: boolean }[] = [];
    for (const e of scene.getEntitiesByComponent(Npc)) {
        const npc = e.getComponent(Npc)!;
        const quiz = e.getComponent(Quiz);
        const quest = e.getComponent(Quest);
        if (quiz) rows.push({ name: npc.name, done: quiz.solved });
        else if (quest) rows.push({ name: npc.name, done: quest.completed });
    }
    const score = rows.filter(r => r.done).length;

    // ko se score poveča, se kartica za 3 s odpre sama
    if (score > lastScore) { open = true; autoClose = 3; }
    lastScore = score;
    if (autoClose > 0) {
        autoClose -= dt;
        if (autoClose <= 0) { open = false; }
    }

    const w = window.innerWidth;
    const cardW = 300;
    const rowH = 32;
    const cardH = 60 + rows.length * rowH;
    const peek = 36;
    const xHidden = w - peek;
    const xOpen = w - cardW - 16;
    const x = xHidden + (xOpen - xHidden) * slide;
    const y = 16;

    // miška nad kartico (ali nad vidnim delom, ko je skrita)
    const hovering = mouseX >= x && mouseX <= x + cardW && mouseY >= y && mouseY <= y + cardH;

    // animacija drsenja: odprta, če je vklopljena (Tab / samodejno) ali če je miška nad njo
    const target = (open || hovering) ? 1 : 0;
    slide += (target - slide) * Math.min(1, 10 * dt);

    // okvir
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#2b2b3a";
    ctx.stroke();

    ctx.font = '20px "Segoe UI", Arial, sans-serif';
    ctx.textBaseline = "top";

    // ikona za odpiranje (vidna tudi, ko je kartica skrita)
    ctx.fillStyle = "#111";
    ctx.fillText("≡", x + 12, y + 12);

    // naslov
    ctx.fillStyle = "#c62828";
    ctx.fillText(`Opravljeno ${score}/${rows.length}`, x + 44, y + 12);

    // seznam; opravljeni so sivi in prečrtani
    rows.forEach((r, i) => {
        const ty = y + 48 + i * rowH;
        ctx.fillStyle = r.done ? "#888888" : "#111111";
        ctx.fillText(r.name, x + 44, ty);
        if (r.done) {
            const tw = ctx.measureText(r.name).width;
            ctx.fillRect(x + 44, ty + 11, tw, 2);       // črta čez ime
        }
    });
}