import { Camera } from "../components/Camera.ts";
import { Light, LightType } from "../components/Light.ts";
import type { Entity } from "../Entity.ts";
import type { RenderState } from "../RenderState.ts";
import type { Scene } from "../Scene.ts";
import type { UnlitRenderer } from "./GeometryRenderer.ts";
import lightingCode from "../shaders/Lighting.wgsl?raw";

export class LightingRenderer {
    pipeline: GPURenderPipeline;
    layout: GPUBindGroupLayout;
    bindGroup!: GPUBindGroup;

    private cameraBuffer: GPUBuffer;
    private lightBuffer: GPUBuffer;
    private moonBuffer: GPUBuffer;
    private geometry: UnlitRenderer;

    constructor(scene: Scene, camera: Entity, geometry: UnlitRenderer, renderState: RenderState) {
        const device = renderState.device;
        this.geometry = geometry;

        const cameraComponent = camera.getComponent(Camera);
        const sun = scene.getEntityByName('Sun')?.getComponent(Light);
        const moon = scene.getEntityByName('Moon')?.getComponent(Light);

        if (!cameraComponent?.cameraBuffer || !sun?.lightBuffer || !moon?.lightBuffer) {
            throw Error("Lighting pass needs a camera, a sun and a moon!");
        }

        this.cameraBuffer = cameraComponent.cameraBuffer;
        this.lightBuffer = sun.lightBuffer;
        this.moonBuffer = moon.lightBuffer;

        this.layout = device.createBindGroupLayout({
            label: 'LightingLayout',
            entries: [
                { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
                { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
                { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'unfilterable-float' } },
                { binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'unfilterable-float' } },
                { binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'depth' } },
                { binding: 5, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'depth' } },
                { binding: 6, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'comparison' } },
                { binding: 7, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform'} },
            ]
        });

        const module = device.createShaderModule({ label: 'LightingShader', code: lightingCode });
        this.pipeline = device.createRenderPipeline({
            label: 'LightingPipeline',
            layout: device.createPipelineLayout({ bindGroupLayouts: [this.layout] }),
            vertex: { module, entryPoint: 'vertex' },
            fragment: { module, entryPoint: 'fragment', targets: [{ format: renderState.canvasFormat }] }
            // no depthStencil
        });

        this.rebuildBindGroup(renderState);
    }

    rebuildBindGroup(renderState: RenderState) {
        this.bindGroup = renderState.device.createBindGroup({
            layout: this.layout,
            entries: [
                { binding: 0, resource: this.cameraBuffer },
                { binding: 1, resource: this.lightBuffer },
                { binding: 2, resource: renderState.sceneAlbedoTexture.view },
                { binding: 3, resource: renderState.sceneNormalsTexture.view },
                { binding: 4, resource: renderState.sceneDepthTexture.view },
                { binding: 5, resource: this.geometry.shadowView },
                { binding: 6, resource: this.geometry.shadowSampler },
                { binding: 7, resource: this.moonBuffer },
            ]
        });
    }

    render(pass: GPURenderPassEncoder) {
        pass.setPipeline(this.pipeline);
        pass.setBindGroup(0, this.bindGroup);
        pass.draw(3);
    }
}