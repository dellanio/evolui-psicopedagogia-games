import { MathUtils } from 'three';

// Follow the face's Blink weight. The bead only drops behind the painted lid
// once it is squashed enough to cover it.
export function eyelid(blink) {
  const openness = 1 - MathUtils.smoothstep(blink, 0, 0.9);
  return { openness, raised: MathUtils.smoothstep(openness, 0, 0.08) };
}

// The GLB stores positions in a quantized grid. Decode the rest pose so the
// fabric shadow follows the tilted sockets through every facial animation.
export function socketCoordinates(shader, restTransform) {
  shader.uniforms.restTransform = { value: restTransform };
  const varying = 'varying vec3 vSocket; varying float vSide;\n';
  shader.vertexShader =
    varying +
    'uniform mat4 restTransform;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vec3 rest = (restTransform * vec4(position, 1.)).xyz;
      vSide = sign(rest.x - .07);
      float y = rest.y - .497;
      vSocket = vec3(abs(rest.x - .07) - .214 + y * .115, y, rest.z - .466);
    `,
    );
  shader.fragmentShader = varying + shader.fragmentShader;
}

// Squash the bead onto the eyelid arc painted on the plush, so a blink closes
// like a lid instead of sinking the whole eye sideways into the curved face.
function blink(shader, openness) {
  shader.uniforms.openness = openness;
  shader.vertexShader =
    'uniform float openness;\n' +
    shader.vertexShader.replace(
      '#include <morphtarget_vertex>',
      `
      #include <morphtarget_vertex>
      float closing = 1. - openness;
      float across = abs(rest.x - .07) - .214;
      float narrow = across * (1. - .17 * closing);
      float lid = .015 - 13.5 * narrow * narrow;
      // The cheek falls away towards the sides; seat the flat bead on that slope.
      transformed.z -= (.45 * narrow + .012) / restTransform[2][2];
      transformed.x += vSide * (narrow - across) / restTransform[0][0];
      transformed.y += (y * (1. - .86 * closing) + lid * closing - y) / restTransform[1][1];
    `,
    );
}

export function polish(mesh, openness) {
  const material = mesh.material;
  const restTransform = mesh.matrixWorld.clone();
  const bead = !!material.clearcoat;
  // The secondary reflection is a small, dim emissive patch in the GLB.
  const main = bead || material.emissive.r >= 0.9;
  material.customProgramCacheKey = () => (bead ? 'coffee-bead-v3' : main ? 'window-v3' : 'soft-window-v3');
  material.onBeforeCompile = (shader) => {
    socketCoordinates(shader, restTransform);
    blink(shader, openness);
    if (!main) return;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      // The closed shape sits .12 behind the open one. Undo the outward
      // turn of the dome before measuring the iris and the window reflection.
      float x = dot(vSocket.xz + vec2(0., .12), vec2(.99789, -.06495));
      vec2 lens = vec2(x, vSocket.y) / vec2(.0735, .079);
    `,
    );
    if (!bead) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        vec2 delta = vec2(x * vSide + .026 + vSide * .009, vSocket.y - .027);
        vec2 pane = mat2(.83, .55, -.55, .83) * delta / vec2(.014, .021);
        float glint = 1. - smoothstep(.16, 1., length(pane - vec2(.08,.14)));
        totalEmissiveRadiance *= .36 + .67 * glint;
      `,
      );
      return;
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `
      #include <lights_fragment_end>
      // Keep the room lights from adding stray pinpoints to the two glints.
      reflectedLight.indirectSpecular *= .045;
      clearcoatSpecularIndirect *= .045;
      reflectedLight.directSpecular /= 1. + 120. * reflectedLight.directSpecular;
      clearcoatSpecularDirect /= 1. + 90. * clearcoatSpecularDirect;
      vec3 reflected = reflect(-geometryViewDir, geometryClearcoatNormal);
      float windowLight = smoothstep(.36, 1., dot(reflected, normalize(vec3(-.6,.72,.44))));
      clearcoatSpecularIndirect += vec3(.024, .023, .022) * windowLight * windowLight;

      // Light through the thin coffee-coloured edge, strongest near the floor.
      float radius = length(lens);
      float iris = smoothstep(.808,.896,radius) * (1. - smoothstep(.935,1.,radius));
      float lower = smoothstep(-.64,.85,.85*lens.x - lens.y);
      reflectedLight.indirectDiffuse += vec3(.073,.028,.011) * iris * (.19 + .81*lower);

      // Reflections of the floor and side window on the curved clearcoat.
      float floorLight = 1. - smoothstep(-.56,-.44,lens.y - .20*lens.x*lens.x + .045*lens.x);
      float sideLight = smoothstep(.50,.66,lens.x*vSide + .22*lens.y*lens.y)
                      * smoothstep(-.64,.18,lens.y) * (.64 + .36*vSide);
      clearcoatSpecularIndirect += vec3(.016,.017,.018) * (floorLight + 1.85*sideLight)
                                * (1. - smoothstep(.795,.924,radius));
    `,
    );
  };
}
