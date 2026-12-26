struct VertexInput {
    @location(0) position: vec3f,
    @location(1) normal: vec3f,
    @location(2) uv: vec2f,
    @location(3) tangent: vec3f,
}

struct SkinnedVertexInput {
    @location(0) position: vec3f,
    @location(1) normal: vec3f,
    @location(2) uv: vec2f,
    @location(3) tangent: vec3f,
    @location(4) joints: vec4u,
    @location(5) weights: vec4f
}

struct VertexOutput {
   @builtin(position) position: vec4f, 
   @location(0) uv: vec2f,
   @location(1) normal: vec3f,
   @location(2) worldPos: vec3f,
}

struct Camera {
    view: mat4x4f,
    projection: mat4x4f,
    position: vec3f,
    invViewProj: mat4x4f,
}

struct Model {
    matrix: mat4x4f,
    normalMatrix: mat4x4f,
}

struct Light {
    direction: vec3f,
    intensity: f32,
    color: vec3f,
    ambient: f32,
    viewProj: mat4x4f,
}

struct GBufferOutput {
    @location(0) albedo: vec4f,
    @location(1) normal: vec4f,
}

@group(0) @binding(0) var<uniform> camera: Camera;
@group(1) @binding(0) var<uniform> model: Model;
@group(2) @binding(0) var<uniform> color: vec4f;
@group(2) @binding(1) var baseTexture: texture_2d<f32>;
@group(2) @binding(2) var textureSampler: sampler;
@group(3) @binding(0) var<storage, read> jointMatrices: array<mat4x4f>;
@group(0) @binding(1) var<uniform> light: Light;
@group(0) @binding(2) var shadowMap: texture_depth_2d;
@group(0) @binding(3) var shadowSampler: sampler_comparison;
@group(2) @binding(3) var normalTexture: texture_2d<f32>;
@group(2) @binding(4) var heightTexture: texture_2d<f32>;

@vertex
fn vertex(input:VertexInput) -> VertexOutput {
    let position = camera.projection * camera.view * model.matrix * vec4f(input.position, 1.0);

    var output: VertexOutput;
    output.position = position;
    output.uv = input.uv;
    output.normal = (model.normalMatrix * vec4f(input.normal, 0.0)).xyz;
    output.worldPos = (model.matrix * vec4f(input.position, 1.0)).xyz;
    return output;
}

@vertex
fn vertexSkinned(input: SkinnedVertexInput) -> VertexOutput {
    let skin =
        input.weights.x * jointMatrices[input.joints.x] +
        input.weights.y * jointMatrices[input.joints.y] +
        input.weights.z * jointMatrices[input.joints.z] +
        input.weights.w * jointMatrices[input.joints.w];

    var output: VertexOutput;
    output.position = camera.projection * camera.view * model.matrix * skin * vec4f(input.position, 1.0);
    output.uv = input.uv;
    output.normal = (model.normalMatrix * skin * vec4f(input.normal, 0.0)).xyz;
    output.worldPos = (model.matrix * skin * vec4f(input.position, 1.0)).xyz;
    return output;
}

fn shadowFactor(worldPos: vec3f) -> f32 {
    let lc = light.viewProj * vec4f(worldPos, 1.0);
    let uv = vec2f(lc.x * 0.5 + 0.5, 0.5 - lc.y * 0.5);
    let texel = 1.0 / 2048.0;

    var sum = 0.0;
    for (var x = -1; x <= 1; x++) {
        for (var y = -1; y <= 1; y++) {
            let off = vec2f(f32(x), f32(y)) * texel;
            sum += textureSampleCompareLevel(shadowMap, shadowSampler, uv + off, lc.z);
        }
    }
    sum = sum / 9.0;   // PCF 3x3: mehki robovi

    let inside = uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0 && lc.z <= 1.0;
    return select(1.0, sum, inside);
}

/*@fragment
fn fragment(input: VertexOutput) -> @location(0) vec4f {
    let base = textureSample(baseTexture, textureSampler, input.uv);
    let N = normalize(input.normal);
    let L = normalize(-light.direction);
    let diffuse = max(dot(N, L), 0.0) * light.intensity;
    let V = normalize(camera.position - input.worldPos);
    let H = normalize(L + V);
    let specular = pow(max(dot(N, H), 0.0), 32.0) * 0.5;   // 32 = shininess, 0.5 = strength
    let shadow = shadowFactor(input.worldPos);
    let lighting = vec3f(light.ambient) + diffuse * shadow * light.color;
    return vec4f(base.rgb * lighting + specular * shadow * light.color, base.a);
}*/

@fragment
fn fragment(input: VertexOutput) -> GBufferOutput {
    const layers= 12.0;
    var g: GBufferOutput;
    let px = dpdx(input.worldPos);
    let py = dpdy(input.worldPos);
    let uvx = dpdx(input.uv);
    let uvy = dpdy(input.uv);
    let r1 = cross(py, input.normal);
    let r2 = cross(input.normal, px);
    let T = normalize(r1 * uvx.x + r2 * uvy.x);
    let B = normalize(r1 * uvx.y + r2 * uvy.y);
    let N = normalize(input.normal);
    let TBN = mat3x3(T, B, N);

    let V = normalize(camera.position - input.worldPos);
    var V_tg = V * TBN;
    if(V_tg.z < 0.01){
        V_tg.z = 0.01;
    }
    let P = (V_tg.xy / V_tg.z) * 0.1;
    let x = P/layers;
    
    var uv = input.uv;
    var ray = 0.0;
    var surface = 1 - textureSample(heightTexture, textureSampler, input.uv).x;
    var i = 0.0;
    while(ray < surface){
        if(i >= layers){
            break;
        }
        uv -= x;
        surface = 1 - textureSampleLevel(heightTexture, textureSampler, uv, 0.0).x;
        ray += 1/layers;
        i+=1;
    }

    let base = textureSample(baseTexture, textureSampler, uv);
    let norm = textureSample(normalTexture, textureSampler, uv);
    let nx = (norm.x * 2) -1;
    let ny = 1 - (norm.y * 2);
    let nz = (norm.z * 2) -1;

    g.normal = vec4f(normalize(TBN * vec3f(nx, ny, nz)), 1.0);
    g.albedo = vec4f(base.rgb, base.a);

    return g;
}