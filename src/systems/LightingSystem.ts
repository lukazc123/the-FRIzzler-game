import type { Scene } from "../Scene.ts";
import type { Entity } from "../Entity.ts";
import { Transform } from "../components/Transform.ts";
import { Light } from "../components/Light.ts";
import { quat, vec3 } from "gl-matrix";

let time = 0.4;

export function dayNightCycle(scene: Scene, dt: number){
    const sun = scene.getEntityByName("Sun")!;
    const st = sun.getComponent(Transform)!;
    const sl = sun.getComponent(Light)!;

    const height = Math.sin(time * 2 * Math.PI);
    const sunAngle = time * 2 * Math.PI;
    const sunDir = vec3.normalize(vec3.create(), [Math.cos(sunAngle) * 0.5, -Math.sin(sunAngle), -0.2]);
    st.rotation = quat.rotationTo(quat.create(), [0, 0, -1], sunDir);

    const moon = scene.getEntityByName("Moon")!;
    const mt = moon.getComponent(Transform)!;
    const ml = moon.getComponent(Light)!;

    const moonAngle = -time * 2 * Math.PI;
    const moonDir = vec3.normalize(vec3.create(), [Math.cos(moonAngle) * 0.5, -Math.sin(moonAngle), -0.2])
    mt.rotation = quat.rotationTo(quat.create(), [0, 0, -1], moonDir);

    if(height >= 0){
        sl.intensity = height;
        sl.color = vec3.lerp(vec3.create(), [1.0, 0.55, 0.3], [1.0, 0.95, 0.85], Math.sqrt(height));
    }
    else{
        if(sl.intensity > 0){
            sl.intensity -= 0.01;
        }
    }
    if(time > 0.51){
        sl.intensity = 0;
        ml.intensity = 0.2;
    }
    if(time < 0.51){
        ml.intensity = 0;
    }
    


    time += dt / 60;
    time = time % 1;
}