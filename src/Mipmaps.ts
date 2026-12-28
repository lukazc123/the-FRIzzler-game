import mipmapShaderText from './shaders/mipmap.wgsl?raw';

export async function generateMipmaps(device: GPUDevice, texture: GPUTexture) {
    const mipmapVertices = new Float32Array([
        -1, -1, 0,  0, 1,
        1, -1, 0,  1, 1,
        -1,  1, 0,  0, 0,
        1, -1, 0,  1, 1, 
        1,  1, 0,  1, 0,
        -1,  1, 0,  0, 0,
    ]);
    const mipmapVertexBuffer = device.createBuffer({
        size: mipmapVertices.byteLength,
        usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.VERTEX
    });
    const mipmapVertexLayout: GPUVertexBufferLayout = {
        arrayStride: 20,
        attributes: [
            {
            format: 'float32x3',
            offset: 0,
            shaderLocation: 0
            },
            {
                format: 'float32x2',
                offset: 12,
                shaderLocation: 1
            }
        ]
    };
    device.queue.writeBuffer(mipmapVertexBuffer, 0, mipmapVertices);
  
    const mipmapShader = device.createShaderModule({ code: mipmapShaderText });
    const mipmapPipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: {
        module: mipmapShader,
        buffers: [mipmapVertexLayout]
    },
    fragment: {
        module: mipmapShader,
        targets: [{ format: texture.format }]
    }
    });

    const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });

    const mipmapCommandEncoder = device.createCommandEncoder();
        for (let i = 0; i < texture.mipLevelCount - 1; i++) {
            const input = texture.createView({ baseMipLevel: i, mipLevelCount: 1 });
            const output = texture.createView({ baseMipLevel: i + 1, mipLevelCount: 1 });

            const bindGroup = device.createBindGroup({
                layout: mipmapPipeline.getBindGroupLayout(0),
                entries: [
                    {
                        binding: 0,
                        resource: input,
                    },
                    {
                        binding: 1,
                        resource: sampler
                    }
                ]
            });

            const renderPass = mipmapCommandEncoder.beginRenderPass({
            colorAttachments: [{
                view: output,
                loadOp: 'clear',
                storeOp: 'store'
            }]
            });
            renderPass.setPipeline(mipmapPipeline);
            renderPass.setVertexBuffer(0, mipmapVertexBuffer);
            renderPass.setBindGroup(0, bindGroup);
            renderPass.draw(6);
            renderPass.end();

        }
    const mipmapCommandBuffer = mipmapCommandEncoder.finish();
    device.queue.submit([mipmapCommandBuffer]);
}