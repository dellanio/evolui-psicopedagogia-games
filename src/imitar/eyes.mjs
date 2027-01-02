// The GLB stores positions in a quantized grid. Decode them in the bind pose
// so the two socket masks stay on the fabric as the head moves.
export function socketCoordinates(shader, restTransform) {
  shader.uniforms.restTransform = { value: restTransform };
  shader.vertexShader =
    `
    uniform mat4 restTransform;
    varying vec3 vSocket;
  ` +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vec3 rest = (restTransform * vec4(position, 1.)).xyz;
    vSocket = vec3(abs(rest.x - .07) - .214, rest.y - .497, rest.z - .466);
  `,
    );
  shader.fragmentShader = 'varying vec3 vSocket;\n' + shader.fragmentShader;
}

export function polish(mesh) {
  // Clearcoat and roughness come directly from the Blender Principled material.
  const material = mesh.material;
  const restTransform = mesh.matrixWorld.clone();
  material.customProgramCacheKey = () => 'coffee-bead-v1';
  material.onBeforeCompile = (shader) => {
    socketCoordinates(shader, restTransform);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      // Undo the slight outward turn of the dome. Its closed shape is .12
      // units behind the open one, but both use the same surface coordinates.
      vec2 uv = vec2(dot(vSocket.xz + vec2(0., .12), vec2(.99789, -.06495)), vSocket.y);
      uv /= vec2(.0735, .076);
      float edge = smoothstep(.82, .996, length(uv));
      float lower = smoothstep(-.15, .95, .48 * uv.x - uv.y);
      diffuseColor.rgb += vec3(.016, .0045, .0015) * edge * lower;
    `,
      )
      .replace(
        '#include <lights_fragment_end>',
        `
      #include <lights_fragment_end>
      // The room's bright hemisphere and two directional lights otherwise
      // wash out the resin and add stray white pinpoints beside the window.
      reflectedLight.indirectSpecular *= .045;
      clearcoatSpecularIndirect *= .045;
      reflectedLight.directSpecular /= 1. + 120. * reflectedLight.directSpecular;
      clearcoatSpecularDirect /= 1. + 90. * clearcoatSpecularDirect;
      // Broad, faint reflection of the diffuser around the upper window glint.
      vec3 reflected = reflect(-geometryViewDir, geometryClearcoatNormal);
      float windowLight = smoothstep(.36, 1., dot(reflected, normalize(vec3(-.6,.72,.44))));
      clearcoatSpecularIndirect += vec3(.022, .021, .020) * windowLight * windowLight;
    `,
      );
  };
}
