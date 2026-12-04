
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

@vertex
fn vertex(@location(0) position: vec3f) -> @builtin(position) vec4f {
    return light.viewProj * model.matrix * vec4f(position, 1.0);
}