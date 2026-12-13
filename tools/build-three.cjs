// Classic IIFE for an air-gapped classroom. Pin both the engine and builder via package-lock.json.
const {buildSync} = require('esbuild');
const {copyFileSync,mkdirSync} = require('node:fs');
const {resolve,dirname} = require('node:path');
const root = resolve(__dirname, '..');
const out = resolve(root, 'shared/vendor');
mkdirSync(out, {recursive:true});
buildSync({
  stdin:{contents:`export {
    AmbientLight, Box3, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture,
    CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
    DoubleSide, Float32BufferAttribute, Group, HemisphereLight, LatheGeometry, Matrix4, Mesh,
    MeshBasicMaterial, MeshStandardMaterial, MeshPhongMaterial, Object3D, OrthographicCamera,
    PlaneGeometry, Quaternion, Raycaster, RingGeometry, Scene, Shape, ShapeGeometry, SphereGeometry,
    SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer
  } from "three";
  export {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";`,resolveDir:root},
  bundle:true,format:'iife',globalName:'THREE',minify:true,target:'es2022',legalComments:'inline',
  banner:{js:'/*! three.js r187 | MIT | See THREE-LICENSE.txt | npm run build:three */'},
  outfile:resolve(out,'three.min.js')
});
copyFileSync(resolve(dirname(require.resolve('three')),'../LICENSE'), resolve(out,'THREE-LICENSE.txt'));
