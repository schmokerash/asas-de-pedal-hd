// Bundled by build-web.js into www/three-bundle.js, so the Android app runs offline.
// It hands three.js and the add-ons the HD renderer uses to the game, exactly as the
// browser version's import map does (see the THREE-LOADER block at the end of game.html).
import * as M from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

window.__threeReady(Object.assign({}, M, { Sky, Water, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, GLTFLoader }));
