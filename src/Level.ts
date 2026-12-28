import { vec3, vec4, quat } from "gl-matrix"
import { Camera } from "./components/Camera.ts"
import { Transform, TransformType } from "./components/Transform.ts";
import { Entity } from "./Entity.ts";
import { Scene } from "./Scene.ts";
import { createModel } from "./Model.ts";
import { createCube, createSphere } from "./Utils.ts";
import { PlayerController } from "./components/PlayerControl.ts";
import { BoxCollider, InteractionBubble, PickupRange, SphereCollider } from "./components/Collider.ts";
import { Light, LightType } from "./components/Light.ts";
import { gui } from "./Gui.ts"; 
import { Npc, Quiz, Quest } from "./components/Npc.ts";
import { Inventory } from "./components/Inventory.ts";
import { BasicMaterial, Material } from "./data/Material.ts";
import { playAnimation } from "./systems/AnimationSystem.ts";
import { pickRandomQuestionIds } from "./data/Questions.ts";
import { FxPart, SPARKS } from "./systems/LevelUpSystem.ts";


const ARENA = 25;
export const pitch = (35 * Math.PI) / 180;
    export const dist = 25;

async function addWall(scene: Scene, name: string, x: number, z: number, halfX: number, halfZ: number, texture: string, normal: string, height: string) {
    const stone = await BasicMaterial.fromUrl("data/textures/" + texture, undefined, "data/textures/" + normal, "data/textures/" + height);
    const wall_height = 1.5;
    const wall = await createCube(
        vec4.fromValues(0.5, 0.5, 0.5, 1),
        stone,
        vec3.fromValues(halfX, wall_height, halfZ)
    );

    wall.name = name;

    const t = wall.getComponent(Transform)!;
    t.location = vec3.fromValues(x, 0.5, z);
    t.scale = vec3.fromValues(halfX, wall_height, halfZ);
    wall.addComponent(new BoxCollider(vec3.fromValues(1, 1, 1), "world", [], vec3.fromValues(0, 0, 0)));
    scene.addEntity(wall);
}

export async function createLevel(): Promise<Scene> {
    const scene = new Scene();

    // ground
    const grass = await BasicMaterial.fromUrl("data/textures/forrest_ground_01_diff_1k.jpg", undefined, "data/textures/forrest_ground_01_nor_gl_1k.jpg", undefined);
    const ground = await createCube(vec4.fromValues(0.3, 0.6, 0.3, 1), grass, vec3.fromValues(1, 1, 1), 1);
    ground.name = "Ground";
    const gt = ground.getComponent(Transform)!;
    gt.scale = vec3.fromValues(ARENA, 0.05, ARENA);
    gt.location = vec3.fromValues(0, -0.05, 0);
    scene.addEntity(ground);

    // walls
    await addWall(scene, 'WallNorth', 0, -(ARENA + 0.5), ARENA + 1, 0.5, "red_brick_diff_1k.jpg", "red_brick_nor_gl_1k.jpg", "red_brick_disp_1k.jpg"); 
    await addWall(scene, 'WallSouth', 0, (ARENA + 0.5), ARENA + 1, 0.5, "red_brick_diff_1k.jpg","red_brick_nor_gl_1k.jpg", "red_brick_disp_1k.jpg");
    await addWall(scene, 'WallWest', -(ARENA + 0.5), 0, 0.5, ARENA, "red_brick_diff_1k.jpg", "red_brick_nor_gl_1k.jpg", "red_brick_disp_1k.jpg");
    await addWall(scene, 'WallEast', (ARENA + 0.5), 0, 0.5, ARENA, "red_brick_diff_1k.jpg", "red_brick_nor_gl_1k.jpg", "red_brick_disp_1k.jpg");

    // player
    const player = await createModel(scene, "data/models/FRIZZLER5_idle+walk.glb");
    player.name = "Player";
    const pt = player.getComponent(Transform)!;
    pt.scale = vec3.fromValues(1, 1, 1);
    pt.location = vec3.fromValues(0, 0.5, 0);
    player.addComponent(new PlayerController(8, 9, 0, 20, true, 0.003));
    player.addComponent(new SphereCollider(0.3, "player", ["world", "npc", "interaction", "item"], 0.05));
    player.addComponent(new Inventory());
    scene.addEntity(player);
    playAnimation(scene, player, "NlaTrack");
    

    // NPC
    const npc = await createCube(vec4.fromValues(0.2, 0.2, 0.9, 0.5));
    npc.name = "npc";
    const nt = npc.getComponent(Transform)!;
    nt.scale = vec3.fromValues(0.5, 0.5, 0.5);
    nt.location = vec3.fromValues(5, 0.5, 5);
    npc.addComponent(new SphereCollider(1, "npc", ["world", "player"], 0.5));
    npc.addComponent(new InteractionBubble(3, "interaction", ["player"]));
    npc.addComponent(new Npc("turkmenistan", "James Janša 007"));
    npc.addComponent(new Quiz(pickRandomQuestionIds(3)));
    scene.addEntity(npc);

    // NPC2
    const npc2 = await createSphere(vec4.fromValues(0.4, 0, 0.9, 0.5));
    npc2.name = "npc";
    const nt2 = npc2.getComponent(Transform)!;
    nt2.scale = vec3.fromValues(0.5, 0.5, 0.5);
    nt2.location = vec3.fromValues(0, 0.5, -5);
    npc2.addComponent(new SphereCollider(1, "npc", ["world", "player"], 0.5));
    npc2.addComponent(new InteractionBubble(3, "interaction", ["player"]));
    npc2.addComponent(new Npc("quest", "Zorhan Mamdanković"));
    npc2.addComponent(new Quest());
    scene.addEntity(npc2);

    // item
    const item = await createCube(vec4.fromValues(0.5, 0.5, 0.3, 1));
    item.name = "riba";
    const rt = item.getComponent(Transform)!;
    rt.scale = vec3.fromValues(0.2, 0.2, 0.2);
    rt.location = vec3.fromValues(-5, 0.4, 5);
    item.addComponent(new PickupRange(0.7, "riba", "item", ["player"]));
    scene.addEntity(item);

    // top down camera
    const cameraEntity = new Entity();
    cameraEntity.name = "Camera";
    const camera = new Camera(1, (35 * Math.PI) / 180, 0.1, 100);

    const ct = new Transform(TransformType.LookAt);
    ct.location = vec3.fromValues(0, dist * Math.sin(pitch), dist * Math.cos(pitch));
    ct.target = vec3.fromValues(0, 0, 0);
    ct.up = vec3.fromValues(0, 1, 0)

    
    cameraEntity.addComponent(camera);
    cameraEntity.addComponent(ct);
    scene.addEntity(cameraEntity);

    // sun
    const sun = new Entity();
    sun.name = "Sun";
    const sun_light = new Light(LightType.Directional);
    sun_light.color = vec3.fromValues(1.0, 0.95, 0.85);
    sun_light.intensity = 1.0;
    const st = new Transform(TransformType.Free);
    const sun_dir = vec3.normalize(vec3.create(), [0, -1, 0]);
    st.rotation = quat.rotationTo(quat.create(), [0, 0, -1], sun_dir);
    sun.addComponent(sun_light);
    sun.addComponent(st);
    scene.addEntity(sun);

    // moon
    const moon = new Entity();
    moon.name = "Moon";
    const moon_light = new Light(LightType.Directional);
    moon_light.color = vec3.fromValues(0.55, 0.65, 1.0);
    moon_light.intensity = 0.3;
    const mt = new Transform(TransformType.Free);
    const moon_dir = vec3.normalize(vec3.create(), [0, 1, 0]);
    mt.rotation = quat.rotationTo(quat.create(), [0, 0, -1], moon_dir);
    moon.addComponent(moon_light);
    moon.addComponent(mt);
    scene.addEntity(moon);

    // level-up efekt (vnaprej ustvarjene entitete, skrite pod tlemi)
    const gold = vec4.fromValues(1.0, 0.85, 0.25, 1);

    const disc = await createSphere(gold);
    disc.name = "FxDisc";
    disc.getComponent(Transform)!.location = vec3.fromValues(0, -50, 0);
    disc.addComponent(new FxPart("disc"));
    scene.addEntity(disc);

    for (let i = 0; i < SPARKS; i++) {
        const spark = await createCube(gold);
        spark.name = "FxSpark" + i;
        const st = spark.getComponent(Transform)!;
        st.location = vec3.fromValues(0, -50, 0);
        st.scale = vec3.fromValues(0.001, 0.001, 0.001);
        spark.addComponent(new FxPart("spark", i));
        scene.addEntity(spark);
    }

    return scene
}