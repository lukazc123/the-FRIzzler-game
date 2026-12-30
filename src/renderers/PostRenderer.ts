import type { RenderState } from "../RenderState.ts";
import postCode from "../shaders/Post.wgsl?raw";

export class PostRenderer {
    pipeline: GPURenderPipeline;
    layout: GPUBindGroupLayout;
    bindGroup!: GPUBindGroup;

    constructor(renderState: RenderState){
        const device = renderState.device;
        this.layout = device.createBindGroupLayout({
            label: 'PostLayout',
            entries: [{
                binding: 0,
                visibility: GPUShaderStage.FRAGMENT,
                texture: { sampleType: 'unfilterable-float' }
            }]
        
        });

        const module = device.createShaderModule({ label: 'PostShader', code: postCode });

         this.pipeline = device.createRenderPipeline({
            label: 'PostPipeline',
            layout: device.createPipelineLayout({ bindGroupLayouts: [this.layout] }),
            vertex: { module, entryPoint: 'vertex' },
            fragment: { module, entryPoint: 'fragment', targets: [{ format: renderState.canvasFormat }] }
        });

        this.rebuildBindGroup(renderState);
    }

    rebuildBindGroup(renderState: RenderState) {
        this.bindGroup = renderState.device.createBindGroup({
            layout: this.layout,
            entries: [
                { binding: 0, resource: renderState.sceneColorTexture.view },
            ]
        });
    }

    render(pass: GPURenderPassEncoder) {
        pass.setPipeline(this.pipeline);
        pass.setBindGroup(0, this.bindGroup);
        pass.draw(3);
    }
}