import type { RenderState } from "../RenderState.ts";
import type { Scene } from "../Scene.ts";


/**
 * A system that renders the given scene.
 * @param state render state
 * @param scene the scene
 */
export function render(state: RenderState, scene: Scene) {
    const canvasTexture = state.context.getCurrentTexture();
    const depthView = state.sceneDepthTexture.view;
    const albedoView = state.sceneAlbedoTexture.view;
    const normalView = state.sceneNormalsTexture.view;
    

    const commandEncoder = state.device.createCommandEncoder();

    state.unlitRenderer?.renderShadow(commandEncoder, scene);

    const renderPass = commandEncoder.beginRenderPass({
        colorAttachments: [{
            view: albedoView,
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: [0.3, 0.6, 0.8, 1.0]
        },
        {
            view: normalView,
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: [0, 0, 0, 0]
        }
    ],
        depthStencilAttachment: {
            view: depthView,
            depthStoreOp: 'store',
            depthLoadOp: 'clear',
            depthClearValue: 1,
            depthReadOnly: false,
        }
    });

    state.unlitRenderer?.render(renderPass, scene);
    renderPass.end();

    const secondRenderPass = commandEncoder.beginRenderPass({
        colorAttachments: [{
            view: state.sceneColorTexture.view,
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: [0.3, 0.6, 0.8, 1.0]
        }]
    });

    state.lightingRenderer?.render(secondRenderPass);
    secondRenderPass.end();

    const postPass = commandEncoder.beginRenderPass({
        colorAttachments: [{
            view: canvasTexture.createView(),
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: [0, 0, 0, 1]
        }]
    });

    state.postRenderer?.render(postPass);
    postPass.end();

    state.device.queue.submit([commandEncoder.finish()]);
}