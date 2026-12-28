import { quat, vec3 } from "gl-matrix";
import { PlayerController } from "../components/PlayerControl.ts";
import { Transform } from "../components/Transform.ts";
import { Input } from "../Input.ts";
import { Scene } from "../Scene.ts";
import { playAnimation, pauseAnimation, resetAnimation } from "./AnimationSystem.ts";


let wasMoving = false;

export function movePlayer(scene: Scene, input: Input, dt: number) {
    const players = scene.getEntitiesByComponent(PlayerController);

    for (const player of players) {
        const controller = player.getComponent(PlayerController);
        const transform = player.getComponent(Transform);

        if (!controller || !transform) continue;

        const moveDir = vec3.create();
        let sprint;

        if (input.pressedKey("KeyW") || input.pressedKey("ArrowUp")) { moveDir[2] -= 1;}
        if (input.pressedKey("KeyS") || input.pressedKey("ArrowDown")) { moveDir[2] += 1; }
        if (input.pressedKey("KeyA") || input.pressedKey("ArrowLeft")) { moveDir[0] -= 1; }
        if (input.pressedKey("KeyD") || input.pressedKey("ArrowRight")) { moveDir[0] += 1; }

        /*
        const moving = vec3.length(moveDir) > 0;
        if (moving !== wasMoving) {
            if (moving) {
                pauseAnimation(scene, player, "NlaTrack");
                playAnimation(scene, player, "hoja");
            } else {
                pauseAnimation(scene, player, "hoja");
                resetAnimation(scene, player, "hoja");
                playAnimation(scene, player, "NlaTrack");
            }
            wasMoving = moving;
        }
        */

        // space za skoct ampak sam ce je player na tleh
        if (input.pressedKey("Space") && controller.grounded){
            controller.velocity = controller.jumpSpeed;
            controller.grounded = false;
        }
        if(input.pressedKey("ShiftLeft")){
            sprint = 1.5;
        }
        else{
            sprint = 1;
        }

        if (vec3.length(moveDir) > 0) {
            vec3.normalize(moveDir, moveDir);

            const nextLoc = vec3.clone(transform.location);
            nextLoc[0] += moveDir[0] * controller.speed * sprint * dt;
            nextLoc[2] += moveDir[2] * controller.speed * sprint * dt;

            transform.location = nextLoc;
            const yaw = Math.atan2(moveDir[0], moveDir[2]);
            const target = quat.fromEuler(quat.create(), 0, yaw * 180 / Math.PI, 0);
            const t = 1 - Math.exp(-8 * dt);                       // - hitrost obračanja
            transform.rotation = quat.slerp(quat.create(), transform.rotation, target, t);
        }
    }
}