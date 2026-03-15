float random(vec2 value) {
  return fract(sin(dot(value, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 value) {
  vec2 cell = floor(value);
  vec2 offset = fract(value);

  float lowerLeft = random(cell);
  float lowerRight = random(cell + vec2(1.0, 0.0));
  float upperLeft = random(cell + vec2(0.0, 1.0));
  float upperRight = random(cell + vec2(1.0, 1.0));

  vec2 curve = offset * offset * (3.0 - 2.0 * offset);

  return mix(
    mix(lowerLeft, lowerRight, curve.x),
    mix(upperLeft, upperRight, curve.x),
    curve.y
  );
}

float fbm(vec2 value) {
  float sum = 0.0;
  float amplitude = 0.5;

  for (int index = 0; index < 4; index++) {
    sum += amplitude * noise(value);
    value *= 2.0;
    amplitude *= 0.5;
  }

  return sum;
}
