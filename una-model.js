import {
  AnimationMixer, Box3, DirectionalLight, HemisphereLight, LoopOnce,
  NeutralToneMapping, OrthographicCamera, Scene, Vector3, WebGLRenderer
} from "three";
import { GLTFLoader } from "./vendor/three/loaders/GLTFLoader.js";

const modelUrl = new URL("./assets/models/UNA-homepage-character.glb", import.meta.url);

export async function createCharacterStage() {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new Scene();
  const camera = new OrthographicCamera();
  const clips = new Map();
  let gltf;
  try {
    gltf = await new GLTFLoader().loadAsync(modelUrl.href);
    for (const clip of gltf.animations) clips.set(clip.name, clip);
    if (!["Idle", "Wave", "Shy"].every((name) => clips.has(name))) {
      throw new Error("The UNA rig is missing an animation clip");
    }
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  const model = gltf.scene;
  const mixer = new AnimationMixer(model);
  const idle = mixer.clipAction(clips.get("Idle"));
  scene.add(model);
  idle.play();
  mixer.update(0);
  model.updateMatrixWorld(true);

  const materials = new Set();
  model.traverse((object) => {
    if (!object.isMesh) return;
    for (const material of [object.material].flat()) materials.add(material);
  });
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const material of materials) {
    if (material.map) material.map.anisotropy = anisotropy;
    // The maps already contain shadows. Lift their midtones after tone mapping
    // without increasing the white shirt's peak brightness.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <tonemapping_fragment>",
        "#include <tonemapping_fragment>\n gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(0.78));"
      );
    };
  }

  const bounds = new Box3().setFromObject(model, true);
  const centre = bounds.getCenter(new Vector3());
  const height = bounds.getSize(new Vector3()).y;

  // The bright side comes from camera right. Keep the fill low so the
  // face and white top retain their shading instead of flattening out.
  scene.add(new HemisphereLight(0xfff7ef, 0xcec1b8, 1.32));
  for (const [color, intensity, x, y, z] of [
    [0xffe7d2, 1.82, 1.04, 1.02, 2.1],
    [0xfffbf5, 0.78, 0.05, 0.18, 2.2],
    [0xe1ebff, 0.44, -1.3, 0.3, 1.45],
    [0xffe0a1, 0.75, 0.75, 1.15, -0.85]
  ]) {
    const light = new DirectionalLight(color, intensity);
    light.position.copy(centre).addScaledVector(new Vector3(x, y, z), height);
    light.target.position.copy(centre);
    scene.add(light, light.target);
  }

  let slot;
  let running;
  let animationFrame;
  let previousTime;
  const observer = new ResizeObserver(resize);

  function render() {
    if (slot?.clientWidth && slot.clientHeight) renderer.render(scene, camera);
  }

  function resize() {
    if (!slot?.clientWidth || !slot.clientHeight) return;
    const width = slot.clientWidth;
    const screenHeight = slot.clientHeight;
    const viewHeight = height * Math.max(1.09, 0.56 * screenHeight / width);
    const halfWidth = viewHeight * width / screenHeight / 2;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.near = height / 20;
    camera.far = height * 8;
    camera.position.copy(centre).addScaledVector(new Vector3(0.035, 0.055, 2.8), height);
    camera.lookAt(centre);
    camera.updateProjectionMatrix();

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5, 2304 / Math.max(width, screenHeight));
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, screenHeight, false);
    render();
  }

  function finish() {
    if (!running) return;
    cancelAnimationFrame(animationFrame);
    clearTimeout(running.stillTimer);
    const { action, resolve } = running;
    running = null;
    action.stop();
    idle.reset().play();
    mixer.update(0);
    if (slot) delete slot.dataset.clip;
    render();
    resolve();
  }

  mixer.addEventListener("finished", (event) => {
    if (event.action === running?.action) finish();
  });

  function advance(now) {
    if (!running) return;
    const elapsed = previousTime === undefined ? 0 : (now - previousTime) / 1000;
    previousTime = now;
    mixer.update(Math.min(elapsed, 0.08));
    render();
    if (running) animationFrame = requestAnimationFrame(advance);
  }

  return {
    mount(container) {
      if (container === slot) return;
      observer.disconnect();
      if (slot) delete slot.dataset.clip;
      slot = container;
      if (!slot) {
        finish();
        renderer.domElement.remove();
        return;
      }
      slot.append(renderer.domElement);
      if (running) slot.dataset.clip = running.action.getClip().name;
      observer.observe(slot);
      resize();
    },
    play(name, still) {
      if (!slot || running) return Promise.resolve();
      const action = mixer.clipAction(clips.get(name));
      return new Promise((resolve) => {
        running = { action, resolve };
        slot.dataset.clip = name;
        idle.stop();
        action.reset().setLoop(LoopOnce, 1);
        action.clampWhenFinished = true;
        action.play();
        if (still) {
          action.time = action.getClip().duration * 0.42;
          mixer.update(0);
          render();
          running.stillTimer = setTimeout(finish, 1000);
        } else {
          previousTime = undefined;
          animationFrame = requestAnimationFrame(advance);
        }
      });
    }
  };
}
