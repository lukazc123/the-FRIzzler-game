
struct Light {
    direction: vec3f,
    intensity: f32,
    color: vec3f,
    ambient: f32,
    viewProj: mat4x4f,
}

struct Model {
    matrix: mat4x4f,
    normalMatrix: mat4x4f,
}

@group(0) @binding(0) var<uniform> light: Light;
@group(1) @binding(0) var<uniform> model: Model;
@group(2) @binding(0) var<storage, read> jointMatrices: array<mat4x4f>;

@vertex
fn vertex(@location(0) position: vec3f) -> @builtin(position) vec4f {
    return light.viewProj * model.matrix * vec4f(position, 1.0);
}

@vertex
fn vertexSkinned(
    @location(0) position: vec3f,
    @location(4) joints: vec4u,
    @location(5) weights: vec4f
) -> @builtin(position) vec4f {
    let skin =
        weights.x * jointMatrices[joints.x] +
        weights.y * jointMatrices[joints.y] +
        weights.z * jointMatrices[joints.z] +
        weights.w * jointMatrices[joints.w];
    return light.viewProj * model.matrix * skin * vec4f(position, 1.0);
}