import { Scene } from "./Scene.ts";
import { GLTFParser } from "./parsers/GLTFParser.ts";
import { Entity } from "./Entity.ts";
import { vec3, quat } from "gl-matrix"
import { Transform, TransformType } from "./components/Transform.ts";

export async function createModel(scene: Scene, url: string){


    const file = await fetch(url);
    const fiel_bytes = new Uint8Array(await file.arrayBuffer());

    const parser = new GLTFParser();
    await parser.setBinary(fiel_bytes);

    const modelScene = await parser.parseScene(parser.data.scene ?? 0);
    

    const model = new Entity();

    const t = new Transform(TransformType.Free);
    model.addComponent(t);

    for (const e of modelScene!.entities) {
        if (e.parent === null) e.parent = model;
        scene.addEntity(e);
    }
    return model;
}
