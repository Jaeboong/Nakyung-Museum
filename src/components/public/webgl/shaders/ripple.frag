precision mediump float;

varying vec2 v_uv;

uniform vec3 u_color;
uniform float u_intensity;
uniform vec2 u_pointer;
uniform float u_time;

void main() {
  vec2 delta = v_uv - u_pointer;
  float distanceToPointer = length(delta);
  float rippleWave = sin((distanceToPointer * 28.0) - (u_time * 4.0));
  float rippleMask = exp(-distanceToPointer * 10.0);
  float ring = smoothstep(0.58, 0.04, distanceToPointer);
  float glow = max(rippleWave, 0.0) * rippleMask * ring;
  float shimmer = fbm((v_uv * 14.0) + vec2(u_time * 0.45, -u_time * 0.3) + u_pointer * 5.0);
  vec3 tint = mix(vec3(0.95, 0.95, 0.95), u_color, 0.78);
  float alpha = ((glow * 0.52) + (shimmer * 0.12)) * u_intensity;

  gl_FragColor = vec4(tint, alpha);
}
