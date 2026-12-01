import { PickupRange } from "../components/Collider.ts";
import { Transform } from "../components/Transform.ts";
import { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";
import { quat, vec3 } from "gl-matrix";

const FACTOR = 1.005;
let up = true;

function spin(scene: Scene){
    const items = scene.getEntitiesByComponent(PickupRange);

    for (const item of items){
        const it = item.getComponent(Transform)!;
        const rotation = it.rotation
        quat.rotateY(rotation, rotation, 0.5 * Math.PI / 180);
        it.rotation = rotation;
    }
}

function resize(scene: Scene){
    const items = scene.getEntitiesByComponent(PickupRange);

    for (const item of items){
        const it = item.getComponent(Transform)!;
        const scale = it.scale;
        if(up){
            vec3.scale(scale, scale, FACTOR);
        }
        else{
            vec3.scale(scale, scale, 1/FACTOR);
        }
        it.scale = scale;
    }
}

function float(scene: Scene){
    const items = scene.getEntitiesByComponent(PickupRange);

    for (const item of items){
        const it = item.getComponent(Transform)!;
        const location = it.location;
        
        if(up){
            location[1] += 0.003;
        }
        else{
            location[1] -= 0.003;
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

export function woohoo(scene: Scene){
    spin(scene);
    float(scene);
    resize(scene);
}