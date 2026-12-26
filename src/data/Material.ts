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
    normalTexture: ImageBitmap;

    constructor(baseTexture: ImageBitmap, baseColor: vec4 = vec4.fromValues(1, 1, 1, 1), normalTexture: ImageBitmap) {
        super();
        this.baseTexture = baseTexture;
        this.baseColor = baseColor;
        this.normalTexture = normalTexture;
    }

    private static images = new Map<string, Promise<ImageBitmap>>();
    private static flat: Promise<ImageBitmap> | null = null;
    static flatNormal() {
        return BasicMaterial.flat ??= createImageBitmap(new ImageData(new Uint8ClampedArray([128, 128, 255, 255]), 1, 1));
    }

    static async fromUrl(url: string, color = vec4.fromValues(1, 1, 1, 1), normalUrl?: string) {
        if (!BasicMaterial.images.has(url)) {
            BasicMaterial.images.set(url,
                fetch(url).then(r => r.blob()).then(b => createImageBitmap(b)));
        }
        let normal;
        if (normalUrl) {
            if (!BasicMaterial.images.has(normalUrl)) {
                BasicMaterial.images.set(normalUrl,
                    fetch(normalUrl).then(r => r.blob()).then(b => createImageBitmap(b)));
            }
            normal = BasicMaterial.images.get(normalUrl)!;
        }
        else{
            normal = BasicMaterial.flat ??= createImageBitmap( new ImageData(new Uint8ClampedArray([128, 128, 255, 255]), 1, 1));
        }
        return new BasicMaterial(await BasicMaterial.images.get(url)!, color, await normal);
    }
}