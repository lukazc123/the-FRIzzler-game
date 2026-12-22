import { PickupRange } from "../components/Collider.ts";
import { Transform } from "../components/Transform.ts";
import { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";
import { quat, vec3 } from "gl-matrix";

const FACTOR = 1.004;
let up = true;

function spin(scene: Scene, dt: number){
    const items = scene.getEntitiesByComponent(PickupRange);

    for (const item of items){
        const it = item.getComponent(Transform)!;
        const rotation = it.rotation
        quat.rotateY(rotation, rotation, 40 * Math.PI / 180 * dt);
        it.rotation = rotation;
    }
}

function resize(scene: Scene, dt: number){
    const items = scene.getEntitiesByComponent(PickupRange);

    for (const item of items){
        const it = item.getComponent(Transform)!;
        const scale = it.scale;
        if(up){
            vec3.scale(scale, scale, Math.pow(1.15, dt));
        }
        else{
            vec3.scale(scale, scale, 1/Math.pow(1.15, dt));
        }
        it.scale = scale;
    }
}

function float(scene: Scene, dt: number){
    const items = scene.getEntitiesByComponent(PickupRange);

    for (const item of items){
        const it = item.getComponent(Transform)!;
        const location = it.location;
        
        if(up){
            location[1] += 0.18 * dt;
        }
        else{
            location[1] -= 0.18 * dt;
        }

        if(location[1] >= 1){
            up = false;
        }
        if(location[1] <= 0.5){
            up = true;
        }

        it.location = location;
    }
}

export function woohoo(scene: Scene, dt: number){
    spin(scene, dt);
    float(scene, dt);
    resize(scene, dt);
}