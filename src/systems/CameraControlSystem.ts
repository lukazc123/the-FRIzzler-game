import { quat, vec3 } from "gl-matrix";
import { PlayerController } from "../components/PlayerControl.ts";
import { Transform } from "../components/Transform.ts";
import { Input } from "../Input.ts";
import { Scene } from "../Scene.ts";
import { Camera } from "../components/Camera.ts";
import { dist, pitch } from "../Level.ts";


export function moveCamera(scene: Scene) {
    const players = scene.getEntitiesByComponent(PlayerController);
    const cameras = scene.getEntitiesByComponent(Camera);

    for (const player of players) {
        const p_transform = player.getComponent(Transform);
        
        if (!p_transform) continue;

        for (const camera of cameras) {
            const c_transform = camera.getComponent(Transform);
            
            if (!c_transform) continue;

            const nextLoc = vec3.add(vec3.create(), p_transform.location, vec3.fromValues(0, dist * Math.sin(pitch), dist * Math.cos(pitch)));
            c_transform.location = nextLoc;
            c_transform.target = vec3.clone(p_transform.location);
        }
    }

    

}