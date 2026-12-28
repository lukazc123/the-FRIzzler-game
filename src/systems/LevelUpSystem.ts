import { quat, vec3 } from "gl-matrix";
import type { Component } from "../Component.ts";
import { Transform } from "../components/Transform.ts";
import type { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";

export class FxPart implements Component {
    kind: "disc" | "spark";
    index: number;
    constructor(kind: "disc" | "spark", index = 0) {
        this.kind = kind;
        this.index = index;
    }
}

export const SPARKS = 10;
const DURATION = 2;
const DISC_TIME = 0.7;

let t = DURATION;
let hidden = true;

export function playLevelUp() {
    t = 0;
    hidden = false;
}

function hide(tr: Transform) {
    tr.location = vec3.fromValues(0, -50, 0);
    tr.scale = vec3.fromValues(0.001, 0.001, 0.001);
}

export function updateLevelUp(scene: Scene, player: Entity, dt: number) {
    const parts = scene.getEntitiesByComponent(FxPart);

    if (t >= DURATION) {
        if (!hidden) {
            for (const e of parts) hide(e.getComponent(Transform)!);
            hidden = true;
        }
        return;
    }

    t += dt;
    const p = Math.min(1, t / DURATION);
    const pos = player.getComponent(Transform)!.location;

    for (const e of parts) {
        const fx = e.getComponent(FxPart)!;
        const tr = e.getComponent(Transform)!;

        if (fx.kind === "disc") {
            if (t > DISC_TIME) { hide(tr); continue; }
            const q = t / DISC_TIME;
            const r = 3 * (1 - Math.pow(1 - q, 3));
            tr.location = vec3.fromValues(pos[0], 0.03, pos[2]);
            tr.scale = vec3.fromValues(r, 0.02, r);
        } else {
            const a = (fx.index / SPARKS) * 2 * Math.PI + p * 4 * Math.PI;
            const radius = 1.0 - 0.4 * p;
            const s = 0.14 * (1 - p * p);
            tr.location = vec3.fromValues(
                pos[0] + Math.cos(a) * radius,
                pos[1] - 0.4 + 2.2 * p,
                pos[2] + Math.sin(a) * radius
            );
            tr.scale = vec3.fromValues(s, s, s);
            tr.rotation = quat.fromEuler(quat.create(), 45, (a * 180) / Math.PI, 45);
        }
    }
}