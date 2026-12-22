export const vertex = /* glsl */ `
varying vec3 vN; varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`
export const fragment = /* glsl */ `
uniform int uMode; uniform vec3 uColor; uniform float uGlow;
varying vec3 vN; varying vec3 vW;
void main(){
  vec3 n = normalize(vN);
  if (uMode == 1) n = normalize(cross(dFdx(vW), dFdy(vW)));
  vec3 l = normalize(vec3(0.5, 0.8, 0.6));
  vec3 v = normalize(cameraPosition - vW);
  float d = max(dot(n, l), 0.0);
  float facing = abs(dot(n, v));
  float rim = pow(1.0 - facing, 3.0);
  vec3 c = uColor;
  if (uMode == 1) c *= 0.25 + 0.75 * d;
  if (uMode == 2) c = c * (0.2 + 0.8 * d) + 0.6 * pow(max(dot(n, normalize(l + v)), 0.0), 48.0) + uColor * rim;
  if (uMode == 3) c *= (d > 0.6 ? 1.0 : d > 0.25 ? 0.6 : 0.3) * step(0.25, facing);
  c += uColor * uGlow * rim;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`
