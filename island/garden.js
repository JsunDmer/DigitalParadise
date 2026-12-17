import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const { sin, cos } = Math
const cream = 0xfff6cd, cocoa = 0x542644
const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: .81 })

// 按转轴合并零件，风车和两只蝴蝶总共只需绘制 8 个网格。
function mesh(parts) {
  const shapes = parts.map(([geometry, color]) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const tint = new T.Color(color)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i)
    return g.setAttribute('color', new T.BufferAttribute(colors, 3))
  })
  const result = new T.Mesh(mergeGeometries(shapes), clay)
  result.castShadow = result.receiveShadow = true
  return result
}

function oval(color, x, y, z, w, h = w, d = w, tilt = 0) {
  const g = new T.SphereGeometry(1, 14, 10)
  return [g.scale(w, h, d).rotateZ(tilt).translate(x, y, z), color]
}

function pinwheel() {
  const stand = new T.Group()
  stand.position.set(-.44, 0, -1.24)
  const pole = mesh([
    [new T.CylinderGeometry(.055, .079, 2.49, 14).translate(0, 1.245, 0), 0xd78640],
    [new T.CylinderGeometry(.07, .07, .15, 14).translate(0, 1.66, 0), cream],
    oval(0xac4a24, 0, 2.49, .118, .102, .102, .25)
  ])
  const blade = new T.Shape()
  blade.moveTo(0, 0)
  blade.lineTo(-.459, .459)
  blade.quadraticCurveTo(-.51, .517, -.42, .517)
  blade.lineTo(.043, .517)
  blade.bezierCurveTo(.26, .517, .283, .145, 0, 0)
  const fold = new T.Shape()
  fold.moveTo(0, .037)
  fold.quadraticCurveTo(.162, .412, .025, .517)
  fold.bezierCurveTo(.266, .517, .264, .144, 0, .037)
  const paper = {depth: .028, bevelSize: .012, bevelThickness: .013, bevelSegments: 2, curveSegments: 8}
  const parts = [oval(cream, 0, 0, .076, .144, .144, .077), oval(0xffb500, 0, 0, .137, .097, .097, .065)]
  const palette = [[0xff4964, 0xcd205a], [0xffc50b, 0xff7508], [0x13cda6, 0x009776], [0x2abaff, 0x2277de]]
  palette.forEach(([front, back], i) => {
    const angle = i * Math.PI / 2
    parts.push([new T.ExtrudeGeometry(blade, paper).rotateZ(angle), front])
    parts.push([new T.ExtrudeGeometry(fold, paper).rotateZ(angle).translate(0, 0, .036), back])
  })
  const rotor = mesh(parts)
  rotor.position.set(0, 2.49, .24)
  rotor.rotation.x = -.19
  stand.add(pole, rotor)
  return { stand, rotor }
}

function butterfly(flock, color, accent, x, height, z, size, phase) {
  const body = mesh([
    oval(cocoa, 0, -.027, 0, .036, .147, .034),
    oval(cocoa, 0, .102, 0, .053),
    ...[-1, 1].flatMap(side => [
      oval(cocoa, side * .051, .161, 0, .009, .084, .009, -side * .56),
      oval(cocoa, side * .093, .23, 0, .019)
    ])
  ])
  const right = mesh([
    oval(accent, .128, -.096, 0, .129, .102, .038, -.58),
    oval(color, .159, .089, 0, .185, .119, .044, .79),
    oval(cream, .203, .154, .041, .046, .038, .014, .79),
    oval(cream, .138, -.107, .036, .028, .028, .01)
  ])
  const left = right.clone()
  left.scale.x = -1
  body.add(left, right)
  body.scale.setScalar(size)
  flock.add(body)

  return t => {
    const a = t * 1.09 + phase
    const flap = .58 + .52 * sin(18 * t + phase)
    left.rotation.y = flap
    right.rotation.y = -flap
    body.position.set(x + .28 * sin(a), height + .18 * sin(a * 2) + .041 * sin(t * 9), z + .27 * cos(a))
    body.rotation.set(-.52 + .14 * sin(a), .28 * sin(a), -.5 * cos(a))
  }
}

export function addGarden(w) {
  const { stand, rotor } = pinwheel()
  const flock = new T.Group()
  const blue = butterfly(flock, 0x00ccff, 0x1871ff, 3.93, 1.19, 1.55, 1.1, 0)
  const purple = butterfly(flock, 0xe350ff, 0x9535d9, -1.05, 1.16, 2.19, .93, 2.3)
  stand.visible = flock.visible = false
  w.land.add(stand, flock)
  return {
    decorations: [stand, flock],
    animate(t) {
      if (stand.visible) rotor.rotation.z = -1.83 * t - .31 * sin(1.4 * t)
      if (flock.visible) {
        blue(t)
        purple(t)
      }
    }
  }
}
