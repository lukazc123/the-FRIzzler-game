@group(0) @binding(0) var sceneTex: texture_2d<f32>;

@vertex
fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let p = array(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
    return vec4f(p[i], 0, 1);
}


// ACES približek: Krzysztof Narkowicz, "ACES Filmic Tone Mapping Curve"
fn aces(x: vec3f) -> vec3f {
    let a = x * (2.51 * x + 0.03);
    let b = x * (2.43 * x + 0.59) + 0.14;

    return clamp(a / b, vec3f(0.0), vec3f(1.0));
}


@fragment
fn fragment(@builtin(position) input: vec4f) -> @location(0) vec4f{
    let coord = vec2i(input.xy);
    let scene = textureLoad(sceneTex, coord, 0);

    let exposure = 0.6;
    let mapped = aces(scene.rgb * exposure);
    let corrected = pow(mapped, vec3f(1.0 / 2.2));

    return vec4f(corrected, 1.0);
}