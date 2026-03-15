precision mediump float;

varying vec2 v_uv;

uniform vec3 u_color;
uniform float u_intensity;
uniform vec2 u_pointer;
uniform vec2 u_resolution;
uniform float u_time;

void main() {
  vec2 pointerOffset = (u_pointer - 0.5) * vec2(0.22, 0.16);
  vec2 warpedUv = v_uv + vec2(pointerOffset.x * (1.0 - v_uv.y), pointerOffset.y * (v_uv.x - 0.5));
  float filmGrain = fbm(warpedUv * 10.0 + vec2(u_time * 0.22, -u_time * 0.16));
  float scanLines = sin((warpedUv.y * u_resolution.y * 0.024) + u_time * 1.7) * 0.5 + 0.5;
  float halo = smoothstep(0.95, 0.18, distance(v_uv, u_pointer));
  vec3 tint = mix(vec3(0.1, 0.1, 0.1), u_color, 0.42 + halo * 0.18);
  float alpha = ((filmGrain * 0.2) + (scanLines * 0.08) + (halo * 0.12)) * u_intensity;

  gl_FragColor = vec4(tint, alpha);
}
