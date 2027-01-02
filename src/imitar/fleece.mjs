import * as T from 'three';
import { socketCoordinates } from './eyes.mjs';

let seed = 716;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

// A tile of short, overlapping strands. Mipmaps filter the nap as the toy gets smaller.
function fibers() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = '#aaa';
  ctx.fillRect(0, 0, 256, 256);

  ctx.lineCap = 'round';
  for (let i = 0; i < 24500; i++) {
    const x = random() * 256,
      y = random() * 256;
    ctx.strokeStyle = random() < 0.52 ? '#ffffffb0' : '#38383890';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + random() * 5 - 2.5, y + random() * 3);
    ctx.stroke();
  }
  const map = new T.CanvasTexture(tile);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

// Keep the supplied albedo, seams and blush. The small extra nap follows the
// unwrapped UVs during skeletal animation and the face's shape key changes.
export function fleece(mesh, openness) {
  const material = mesh.material;
  const restTransform = mesh.matrixWorld.clone();
  const nap = fibers();
  material.customProgramCacheKey = () => 'pelucia-fibers-v2';
  material.onBeforeCompile = (shader) => {
    socketCoordinates(shader, restTransform);
    shader.uniforms.openness = openness;
    shader.uniforms.nap = { value: nap };
    shader.fragmentShader =
      'uniform float openness; uniform sampler2D nap;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        float thread = texture2D(nap, vMapUv * 4.).r - .63;
        diffuseColor.rgb *= 1. + thread * .65;
      `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        float fuzz = pow(1. - saturate(dot(normal,normalize(vViewPosition))), 3.);
        outgoingLight += vec3(1.,.89,.69) * fuzz * (.075 + .09 * thread);
        // A narrow contact shadow under each bead, fading with the blink.
        float socket = length(vSocket.xy / vec2(.0735, .076));
        float contact = (1. - smoothstep(.86, 1.27, socket))
                      * (1. - smoothstep(.04, .10, abs(vSocket.z)));
        outgoingLight *= 1. - .35 * contact * openness;
        #include <opaque_fragment>
      `,
        );
  };
}
