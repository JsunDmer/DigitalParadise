import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const material = new T.MeshStandardMaterial({vertexColors:true, roughness:.52})
const models = new Map()
const ivory = 0xfffcea

// 把花瓣、贝壳纹路和高光烘成同一个网格。多朵同色花只需一份几何体。
function toyGeometry(kind, color) {
  const parts = []
  const tint = new T.Color(color)
  const lighter = tint.clone().lerp(new T.Color(ivory), .22)
  const darker = tint.clone().multiplyScalar(.62)
  function add(g, paint) {
    const n = g.attributes.position.count
    const shades = new Float32Array(n * 3)
    const shade = new T.Color(paint)
    for (let i = 0; i < n; i++) shade.toArray(shades, 3 * i)
    if (!g.index) g.setIndex(Array.from({length:n}, (_, i) => i))
    g.deleteAttribute('uv')
    g.setAttribute('color', new T.BufferAttribute(shades, 3))
    parts.push(g)
  }
  function oval(paint, x, y, z, w, h, d, angle = 0) {
    const n = w > .5 ? 24 : w < .12 ? 8 : 12
    add(new T.SphereGeometry(1, n, n / 2 + 2)
      .scale(w,h,d).rotateZ(angle).translate(x,y,z), paint)
  }
  function mold(path, bevel = .078, curveSegments = 10) {
    path.closePath()
    add(new T.ExtrudeGeometry(path, {
      depth:.22, curveSegments, bevelSegments:3, bevelSize:bevel, bevelThickness:.102
    }).translate(0,0,-.11), tint)
  }
  function gleam(x, y, z, s = 1) {
    oval(ivory, x,y,z, .058*s,.115*s,.021*s, -.67)
    oval(ivory, x-.069*s,y-.152*s,z, .031*s,.031*s,.019*s)
  }
  const path = new T.Shape()
  switch (kind) {
    case 'flower':
      for (let i = 0; i < 5; i++) {
        const a = i * 2 * Math.PI / 5
        oval(tint, -.43*Math.sin(a),.43*Math.cos(a),0, .302,.361,.186, a)
      }
      // 金色花心加橙边，黄花也能一眼看清。
      oval(0xef7b12, 0,0,.127, .306,.306,.122)
      oval(0xffd430, 0,0,.178, .268,.268,.159)
      gleam(-.092,.112,.307,.65)
      break
    case 'shell':
      path.moveTo(-.184,-.54)
      path.bezierCurveTo(-.35,-.37,-.73,-.136,-.69,.15)
      path.bezierCurveTo(-.55,.529,.55,.529,.69,.15)
      path.bezierCurveTo(.73,-.136,.35,-.37,.184,-.54)
      mold(path,.05)
      for (let i = -2; i <= 2; i++) {
        const a = i*.409, r = .548 - i*i*.022
        oval(i % 2 ? tint : lighter, -r*Math.sin(a),r*Math.cos(a)-.419,.17,
          .192,r,.139,a)
      }
      oval(darker, 0,-.515,.132, .266,.117,.137)
      oval(lighter, 0,-.474,.241, .225,.079,.084)
      break
    case 'pearl':
      oval(tint, 0,0,0, .75,.75,.311)
      oval(lighter, -.26,.34,.246, .159,.222,.031,-.77)
      oval(ivory, -.27,.348,.268, .1,.151,.03,-.77)
      oval(ivory, -.464,.109,.244, .06,.06,.025)
      break
    case 'star': {
      const point = (i, r) => new T.Vector2(-r*Math.sin(i*Math.PI/5), r*Math.cos(i*Math.PI/5))
      path.moveTo(...point(-1,.345).toArray())
      for (let i = 0; i < 10; i+=2) {
        const tip = point(i,.67), next = point(i+1,.345)
        const start = tip.clone().lerp(point(i-1,.345), .2)
        const end = tip.clone().lerp(next, .2)
        path.lineTo(start.x,start.y)
        path.quadraticCurveTo(tip.x,tip.y,end.x,end.y)
        path.lineTo(next.x,next.y)
      }
      mold(path,.085,4)
      gleam(-.096,.272,.214,.75)
      break
    }
    case 'moon':
      path.moveTo(.136,.653)
      path.bezierCurveTo(-.845,.808,-.896,-.599,-.016,-.649)
      path.bezierCurveTo(.343,-.671,.588,-.428,.64,-.162)
      path.bezierCurveTo(.104,-.377,-.244,.228,.136,.653)
      mold(path,.056,18)
      gleam(-.332,.335,.214)
      break
    case 'heart':
      path.moveTo(0,-.592)
      path.bezierCurveTo(-.19,-.461,-.656,-.126,-.656,.221)
      path.bezierCurveTo(-.656,.594,-.244,.725,0,.388)
      path.bezierCurveTo(.244,.725,.656,.594,.656,.221)
      path.bezierCurveTo(.656,-.126,.19,-.461,0,-.592)
      mold(path)
      gleam(-.418,.306,.214)
      break
    default:
      throw new RangeError('未知小岛玩具 ' + kind)
  }
  const geometry = mergeGeometries(parts).center()
  const {x,y} = geometry.boundingBox.getSize(new T.Vector3())
  const scale = 1.5/Math.max(x,y)
  return geometry.scale(scale,scale,scale)
}

export function makeToy(kind, color) {
  const key = kind + ':' + color
  if (!models.has(key)) models.set(key, toyGeometry(kind, color))
  const mesh = new T.Mesh(models.get(key), material)
  mesh.castShadow = mesh.receiveShadow = true
  const root = new T.Group()
  root.add(mesh)
  return root
}
