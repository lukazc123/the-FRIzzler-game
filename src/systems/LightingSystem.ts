import type { Scene } from "../Scene.ts";
import type { Entity } from "../Entity.ts";
import { Transform } from "../components/Transform.ts";
import { Light } from "../components/Light.ts";
import { quat, vec3 } from "gl-matrix";

let time = 0.125;

export function dayNightCycle(scene: Scene){
    const sun = scene.getEntityByName("Sun")!;
    const st = sun.getComponent(Transform)!;
    const sl = sun.getComponent(Light)!;

    const height = Math.sin(time * 2 * Math.PI);
    const angle = time * 2 * Math.PI;
    const dir = vec3.normalize(vec3.create(), [Math.cos(angle) * 0.5, -Math.sin(angle), -0.2]);
    st.rotation = quat.rotationTo(quat.create(), [0, 0, -1], dir);
    
    if(time >= 0 && time <= 0.5){
        if(height >= 0){
            sl.intensity =  0.6 + 0.4 * height;
            sl.color = vec3.lerp(vec3.create(), [1.0, 0.55, 0.3], [1.0, 0.95, 0.85], Math.sqrt(height));
        }
    }
    else{
        sl.intensity = 0.2;
        sl.color = [0.55, 0.65, 1.0];
    }


    time += 0.00001;
    time = time % 1;
}