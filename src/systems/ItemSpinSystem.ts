import { PickupRange } from "../components/Collider.ts";
import { Transform } from "../components/Transform.ts";
import type { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";
import { quat, vec3 } from "gl-matrix";

const base = new WeakMap<Entity, { y: number; scale: vec3; phase: number }>();
let time = 0;

export function woohoo(scene: Scene, dt: number) {
    time += dt;

    for (const item of scene.getEntitiesByComponent(PickupRange)) {
        const it = item.getComponent(Transform)!;

        let b = base.get(item);
        if (!b) {
            b = { y: it.location[1], scale: vec3.clone(it.scale), phase: Math.random() * Math.PI * 2 };
            base.set(item, b);
        }

        // vrtenje
        const rotation = quat.clone(it.rotation);
        quat.rotateY(rotation, rotation, (40 * Math.PI / 180) * dt);
        it.rotation = rotation;

        // lebdenje: +/- 0.25 okoli začetne višine
        const location = vec3.clone(it.location);
        location[1] = b.y + 0.25 * Math.sin(time * 1.1 + b.phase);
        it.location = location;

        // rahlo pulziranje velikosti: +/- 10 % začetne velikosti
        const k = 1 + 0.1 * Math.sin(time * 1.1 + b.phase);
        it.scale = vec3.scale(vec3.create(), b.scale, k);
    }
}