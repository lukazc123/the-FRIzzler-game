import { vec3, vec4 } from "gl-matrix";
import type { Component } from "./Component.ts";
import { Mesh } from "./components/Mesh.ts";
import { Transform, TransformType } from "./components/Transform.ts";
import { BasicMaterial, Material } from "./data/Material.ts";
import { Entity } from "./Entity.ts";
import { Primitive } from "./data/Primitive.ts";



/**
 * This is an auxiliary type needed in some function inputs that require
 * passing component types, e.g. Scene.getEntitiesByComponent
 */
export type ComponentConstructor<T extends Component = Component> = new (...args: any[]) => T;
export type MaterialConstructor<T extends Material = Material> = new (...args: any[]) => T;


/**
 * Creates a cube entity.
 * @returns An entity with mesh and transform
 */
export async function createCube(color: vec4 = vec4.fromValues(1,1,1,1), material?: BasicMaterial, scale: vec3 = vec3.fromValues(1, 1, 1), tileSize = 2) {
    const faces = [
        [[ 1,0,0], [0,0,-1], [0,1,0]],
        [[-1,0,0], [0,0, 1], [0,1,0]],
        [[0, 1,0], [1,0,0], [0,0,-1]],
        [[0,-1,0], [1,0,0], [0,0, 1]],
        [[0,0, 1], [ 1,0,0], [0,1,0]],
        [[0,0,-1], [-1,0,0], [0,1,0]],
    ];
    const v: number[] = [];
    const idx: number[] = [];
    faces.forEach(([n, t, b], f) => {
        const sizeU = 2 * (Math.abs(t[0]) * scale[0] + Math.abs(t[1]) * scale[1] + Math.abs(t[2]) * scale[2]);
        const sizeV = 2 * (Math.abs(b[0]) * scale[0] + Math.abs(b[1]) * scale[1] + Math.abs(b[2]) * scale[2]);
        const repU = sizeU / tileSize;
        const repV = sizeV / tileSize;

        for (const [s, r] of [[-1,-1], [1,-1], [1,1], [-1,1]]) {
            const pos = [0,1,2].map(i => n[i] + s * t[i] + r * b[i]);
            v.push(...pos, ...n, (s + 1) / 2 * repU, (1 - r) / 2 * repV, ...t);
        }
        const o = f * 4;
        idx.push(o, o+1, o+2, o, o+2, o+3);
    });

    material ??= new BasicMaterial(await createTempTexture(color), color);
    
    const cube = new Entity();
    const mesh = new Mesh();
    mesh.addPrimitive(new Primitive(new Float32Array(v), new Uint32Array(idx), material));
    const transform = new Transform(TransformType.Free);
    transform.scale = vec3.clone(scale);
    cube.addComponent(mesh);
    cube.addComponent(transform);
    return cube;
}


/**
 * Creates a sphere entity (radius 1, centered on its origin, like createCube).
 * @param color color of the sphere's material
 * @param segments number of subdivisions; more = smoother (min 3)
 * @returns An entity with mesh and transform
 */
export async function createSphere(color?: vec4, segments = 32, material?: BasicMaterial) {
    const slices = Math.max(3, segments);
    const stacks = Math.max(2, segments / 2 | 0);

    const verts: number[] = [];
    const idx: number[] = [];

    for (let i = 0; i <= stacks; i++) {
        const theta = (i / stacks) * Math.PI;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        for (let j = 0; j <= slices; j++) {
            const phi = (j / slices) * 2 * Math.PI;
            const sinP = Math.sin(phi);
            const cosP = Math.cos(phi);

            const x = sinT * cosP;
            const y = cosT;
            const z = sinT * sinP;

            verts.push(
                x, y, z,
                x, y, z,
                j / slices, i / stacks,
                -sinP, 0, cosP 
            );
        }
    }

    for (let i = 0; i < stacks; i++) {
        for (let j = 0; j < slices; j++) {
            const a = i * (slices + 1) + j;
            const b = a + slices + 1;
            idx.push(a, b, a + 1,   a + 1, b, b + 1);
        }
    }

    const vertices = new Float32Array(verts);
    const indices = new Uint32Array(idx);

    const texture = await createTempTexture(color);
    material ??= new BasicMaterial(await createTempTexture(color), color);


    const sphere = new Entity();
    const mesh = new Mesh();
    mesh.addPrimitive(new Primitive(vertices, indices, material));
    sphere.addComponent(mesh);
    sphere.addComponent(new Transform(TransformType.Free));
    return sphere;
}



/**
 * Creates a texture image of the size of 1 pixel.
 * The function returns a promise.
 * @param color color of the 1-pixel texture
 * @returns an image bitmap
 */
export async function createTempTexture(color?: vec4) {
    const raw = new Uint8ClampedArray(4);
    const col = color ?? vec4.fromValues(1, 0, 0, 1);
    raw[0] = col[0] * 255;
    raw[1] = col[1] * 255;
    raw[2] = col[2] * 255;
    raw[3] = col[3] * 255;
    const texture = new ImageData(raw, 1, 1);
    const bitmap = await createImageBitmap(texture);
    return bitmap;
}

/**
 * load textures from url
 */

