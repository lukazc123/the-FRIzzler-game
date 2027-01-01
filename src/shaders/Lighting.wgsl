struct Light {
    direction: vec3f,
    intensity: f32,
    color: vec3f,
    ambient: f32,
    viewProj: mat4x4f,
}

struct Camera {
    view: mat4x4f,
    projection: mat4x4f,
    position: vec3f,
    invViewProj: mat4x4f,
}

@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var<uniform> light: Light;
@group(0) @binding(2) var albedoTex: texture_2d<f32>;
@group(0) @binding(3) var normalTex: texture_2d<f32>;
@group(0) @binding(4) var depthTex: texture_depth_2d;
@group(0) @binding(5) var shadowMap: texture_depth_2d;
@group(0) @binding(6) var shadowSampler: sampler_comparison;
@group(0) @binding(7) var<uniform> moon: Light;

@vertex
fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let p = array(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
    return vec4f(p[i], 0, 1);
}

@fragment
fn fragment(@builtin(position) input: vec4f) -> @location(0) vec4f{
    let coord = vec2i(input.xy);
    let depth = textureLoad(depthTex, coord, 0);
    let day = mix(0.05, 1.0, clamp(light.intensity, 0.0, 1.0));
    let fogColor = pow(vec3f(0.63, 0.81, 0.92), vec3f(2.2)) * day;

    if(depth >= 1.0){
        return vec4f(fogColor, 1.0);
    }

    let albedo = textureLoad(albedoTex, coord, 0);
    let N = normalize(textureLoad(normalTex, coord, 0).xyz);
    let size = vec2f(textureDimensions(depthTex));
    let uv = input.xy / size;
    let ndc = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, depth, 1.0);
    let world = camera.invViewProj * ndc;
    let worldPos = world.xyz / world.w;

    let lightClip = light.viewProj * vec4f(worldPos, 1.0);
    let proj = lightClip.xyz / lightClip.w;
    let shadowUV = vec2f(proj.x * 0.5 + 0.5, 0.5 - proj.y * 0.5);
    var shadow = 1.0;
    
    if (shadowUV.x >= 0.0 && shadowUV.x <= 1.0 &&
        shadowUV.y >= 0.0 && shadowUV.y <= 1.0 && proj.z <= 1.0) {
        shadow = textureSampleCompareLevel(shadowMap, shadowSampler, shadowUV, proj.z);
    }

    //sonce
    let L = normalize(-light.direction);
    let diffuse = max(dot(N, L), 0.0) * shadow;
    let V = normalize(camera.position - worldPos);
    let H = normalize(L + V);
    let specular = pow(max(dot(N, H), 0.0), 32.0) * 0.5;

    //luna
    let LM = normalize(-moon.direction);
    let diffuseMoon = max(dot(N, LM), 0.0);
    let HM = normalize(LM + V);
    let specularMoon = pow(max(dot(N, HM), 0.0), 32.0) * 0.8;

<<<<<<< HEAD
    return vec4f(albedo.rgb * (vec3f(moon.ambient) + ((diffuse + specular) * light.color * light.intensity) + (diffuseMoon + specularMoon) * moon.color * moon.intensity), albedo.a);
=======
    let color = pow(albedo.rgb, vec3f(2.2)) * lighting;
    let fogStart = 17.0;
    let fogDensity = 0.03;
    let dist = max(distance(camera.position, worldPos) - fogStart, 0.0);
    let fog = 1.0 - exp(-(fogDensity * dist)*(fogDensity * dist));

    return vec4f(mix(color, fogColor, fog), albedo.a);

>>>>>>> 8844656fbc660d8a8ff3e484b353fd2fb31d7db4
}