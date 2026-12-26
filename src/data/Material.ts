import { vec4 } from "gl-matrix";
import type { Image } from "../parsers/GLTFData.ts";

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
    heightTexture: ImageBitmap;

    constructor(baseTexture: ImageBitmap, baseColor: vec4 = vec4.fromValues(1, 1, 1, 1), normalTexture: ImageBitmap, heightTexture: ImageBitmap) {
        super();
        this.baseTexture = baseTexture;
        this.baseColor = baseColor;
        this.normalTexture = normalTexture;
        this.heightTexture = heightTexture;
    }

    private static images = new Map<string, Promise<ImageBitmap>>();
    private static flat: Promise<ImageBitmap> | null = null;
    static flatNormal() {
        return BasicMaterial.flat ??= createImageBitmap(new ImageData(new Uint8ClampedArray([128, 128, 255, 255]), 1, 1));
    }
    private static white: Promise<ImageBitmap> | null = null;
    static flatHeight() {
        return BasicMaterial.white ??= createImageBitmap(
            new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1));
    }


    static async fromUrl(url: string, color = vec4.fromValues(1, 1, 1, 1), normalUrl?: string, heightUrl?: string) {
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
            normal = this.flatNormal();
        }

        let height;
        if (heightUrl) {
            if (!BasicMaterial.images.has(heightUrl)) {
                BasicMaterial.images.set(heightUrl,
                    fetch(heightUrl).then(r => r.blob()).then(b => createImageBitmap(b)));
            }
            height = BasicMaterial.images.get(heightUrl)!;
        }
        else{
            height = this.flatHeight();
        }
        
        return new BasicMaterial(await BasicMaterial.images.get(url)!, color, await normal, await height);
    }
}