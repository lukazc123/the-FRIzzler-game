import { vec4 } from "gl-matrix";

/**
 * The structure that defines how mesh
 * surface is rendered.
 */
export abstract class Material {
    uniformBuffer: GPUBuffer | null = null;
}


/**
 * A simple example material that just applies
 * unshaded image texture to the mesh.
 */
export class BasicMaterial extends Material {


    baseTexture: ImageBitmap;
    baseColor: vec4;

    constructor(baseTexture: ImageBitmap, baseColor: vec4 = vec4.fromValues(1, 1, 1, 1)) {
        super();
        this.baseTexture = baseTexture;
        this.baseColor = baseColor;
    }

    private static images = new Map<string, Promise<ImageBitmap>>();

    static async fromUrl(url: string, color = vec4.fromValues(1, 1, 1, 1)) {
        if (!BasicMaterial.images.has(url)) {
            BasicMaterial.images.set(url,
                fetch(url).then(r => r.blob()).then(b => createImageBitmap(b)));
        }
        return new BasicMaterial(await BasicMaterial.images.get(url)!, color);
    }
}