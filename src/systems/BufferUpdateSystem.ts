import { Camera } from "../components/Camera.ts";
import { Transform } from "../components/Transform.ts";
import type { RenderState } from "../RenderState.ts";
import type { Scene } from "../Scene.ts";
import { Mesh } from "../components/Mesh.ts";
import type { Entity } from "../Entity.ts";
import { BasicMaterial } from "../data/Material.ts";
import { Skin } from "../components/Skin.ts";
import { mat4, vec3 } from "gl-matrix";
import { Light } from "../components/Light.ts";

export function _writeCameraBuffer(state: RenderState, entity: Entity) {
    const camera = entity.getComponent(Camera);
    const transform = entity.getComponent(Transform);

    if (!camera) {
        return;
    }
    if (!transform) {
        console.warn("Error while writing buffers: Active camera does not have a transform! Ignoring...");
        return;
    }
    const viewMatrix = transform.viewMatrix!;
    const viewProj = mat4.multiply(mat4.create(), camera.projection, viewMatrix);
    const invViewProj = mat4.invert(mat4.create(), viewProj);

    if (camera.cameraBuffer) {
        state.device.queue.writeBuffer(camera.cameraBuffer, 0, viewMatrix);
        state.device.queue.writeBuffer(camera.cameraBuffer, 64, camera.projection);
        state.device.queue.writeBuffer(camera.cameraBuffer, 128, transform.location);
        state.device.queue.writeBuffer(camera.cameraBuffer, 144, invViewProj);
    } else {
        console.warn("Camera buffer was not initialized! Ignoring...");
    }
}

export function __writeLightBuffer(state: RenderState, entity: Entity) {
    const light = entity.getComponent(Light);
    const transform = entity.getComponent(Transform);
    if (!light?.lightBuffer || !transform) return;

    const m = transform.worldMatrix;
    const d = vec3.normalize(vec3.create(), [-m[8], -m[9], -m[10]]);
    const c = light.color;
    state.device.queue.writeBuffer(light.lightBuffer, 0, new Float32Array([
        d[0], d[1], d[2], light.intensity,
        c[0], c[1], c[2], 0.25
    ]));

    const center = vec3.fromValues(0, 0, 0);
    const eye = vec3.scaleAndAdd(vec3.create(), center, d, -50);
    const view = mat4.lookAt(mat4.create(), eye, center, vec3.fromValues(0, 1, 0));
    const proj = mat4.orthoZO(mat4.create(), -40, 40, -40, 40, 0.1, 120);
    const lightViewProj = mat4.multiply(mat4.create(), proj, view);
    state.device.queue.writeBuffer(light.lightBuffer, 32, lightViewProj as Float32Array);
}

export function _writeTransformBuffer(state: RenderState, entity: Entity) {
    const transform = entity.getComponent(Transform);
    if (!transform) {
        return;
    }

    if (transform.uniformBuffer) {
        state.device.queue.writeBuffer(transform.uniformBuffer, 0, transform.worldMatrix);
        const normalMatrix = mat4.create();
        if (mat4.invert(normalMatrix, transform.worldMatrix)) {
            mat4.transpose(normalMatrix, normalMatrix);
        }
        state.device.queue.writeBuffer(transform.uniformBuffer, 64, normalMatrix as Float32Array);
    } else {
        console.warn("Transform buffer was not initialized! Ignoring...");
    }
}

export function _writeMeshBuffers(state: RenderState, entity: Entity) {
    const mesh = entity.getComponent(Mesh);
    if (!mesh) {
        return;
    }

    for (const primitives of mesh.primitives.values()) {
        for (const primitive of primitives) {
            if (primitive.vertexBuffer) {
                state.device.queue.writeBuffer(primitive.vertexBuffer, 0, primitive.vertices);
            } else {
                console.warn("Vertex buffer not initialized!");
            }
        
            if (primitive.indexBuffer) {
                state.device.queue.writeBuffer(primitive.indexBuffer, 0, primitive.indices);
            } else {
                console.warn("Index buffer not initialized!");
            }
        
            if (primitive.skinVertexBuffer) {
                state.device.queue.writeBuffer(primitive.skinVertexBuffer, 0, primitive.skinVertices);
            }
        }
    }

}

export function _writeSkinBuffer(state: RenderState, entity: Entity) {
    const skin = entity.getComponent(Skin);
    if (!skin) {
        return;
    }

    if (skin.jointMatricesBuffer) {
        state.device.queue.writeBuffer(skin.jointMatricesBuffer, 0, skin.jointMatrices);
    } else {
        console.warn("Joint matrix buffer not initialized!");
    }
}

export function _writeMaterialBuffer(state: RenderState, entity: Entity) {
    const mesh = entity.getComponent(Mesh);
    if (!mesh) {
        return;
    }

    const primitives = mesh.getPrimitivesByMaterial(BasicMaterial) ?? [];
    for (const primitive of primitives) {
        const material = primitive.material as BasicMaterial;
        if (!material.uniformBuffer) {
            console.warn("Material buffer not initialized!");
            continue;
        }

        state.device.queue.writeBuffer(material.uniformBuffer, 0, material.baseColor);
    }
}

/**
 * The system that writes the data to the GPU buffers of the scene.
 * Only camera buffers, transform buffers, and skin buffers are
 * written by default.
 * @param state the render state
 * @param scene the current scene
 */
export function updateBuffers(state: RenderState, scene: Scene) {
    // We only update buffers that likely change every frame.
    // Change if your buffer update requirements are different.
    for (const entity of scene.entities) {
        _writeCameraBuffer(state, entity);
        __writeLightBuffer(state, entity);
        _writeTransformBuffer(state, entity);
        _writeSkinBuffer(state, entity);
    }
}