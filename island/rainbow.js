import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// 五道圆润的彩带对应五枚印章。云和星星一起合并，整座桥只需一次绘制。
function makeBridge() {
  const parts = []
  function paint(geometry, color) {
    const n = geometry.attributes.position.count
    if (!geometry.index) geometry.setIndex(Array.from({ length:n }, (_, i) => i))
    const colors = new Float32Array(n * 3)
    const tint = new T.Color(color)
    for (let i = 0; i < n; i++) tint.toArray(colors, i * 3)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(geometry)
  }

  const palette = [0xff4965, 0xffc12b, 0x32db90, 0x24baff, 0x9560fa]
  palette.forEach((color, i) => {
    const inset = i * .217
    const arc = Array.from({ length:25 }, (_, j) => {
      const a = Math.PI * j / 24
      return new T.Vector3((5.9 - inset) * Math.cos(a), (2.94 - inset) * Math.sin(a), 0)
    })
    paint(new T.TubeGeometry(new T.CatmullRomCurve3(arc), 64, .128, 10), color)
  })

  for (const side of [-1, 1]) {
    const puffs = [
      [5.47, -.07, .07, 1.03, .31], [4.94, .06, .19, .42, .34],
      [5.47, .16, .22, .58, .52], [6.07, .04, .13, .39, .36]
    ]
    for (const [x, y, z, w, h] of puffs) {
      paint(new T.SphereGeometry(1, 16, 10).scale(w, h, h).translate(side * x, y, z), 0xfffbed)
    }
  }

  function star(x, y, z, r, color, tips = 5) {
    const path = new T.Shape()
    for (let i = 0; i < tips * 2; i++) {
      const angle = Math.PI / 2 + Math.PI * i / tips
      const radius = i % 2 ? r * (tips === 5 ? .55 : .31) : r
      path[i ? 'lineTo' : 'moveTo'](radius * Math.cos(angle), radius * Math.sin(angle))
    }
    path.closePath()
    const shape = new T.ExtrudeGeometry(path, {
      depth: r * .14, bevelSize: r * .09, bevelThickness: r * .12, bevelSegments: 3
    })
    paint(shape.rotateX(-.49).translate(x, y, z), color)
  }
  star(0, 2.66, .26, .49, 0xfffce6)
  star(0, 2.72, .37, .38, 0xffba0a)
  for (const side of [-1, 1]) {
    star(side * .93, 2.61, .21, .17, 0xfffce6, 4)
    star(side * 1.36, 2.34, .21, .092, 0xfffce6, 4)
  }

  return new T.Mesh(mergeGeometries(parts), new T.MeshStandardMaterial({
    vertexColors:true, roughness:.7
  }))
}

export function addRainbow(w) {
  // 放在最后一排松树后面，横屏主视角下拱顶留出天空，伙伴和果实保持可见。
  const height = 1.66
  let bridge, progress = 1
  function setVisible(unlocked, animate = false) {
    if (!unlocked) {
      if (bridge) bridge.visible = false
      return
    }
    if (!bridge) {
      bridge = makeBridge()
      bridge.visible = false
      w.land.parent.add(bridge)
    }
    if (!bridge.visible || !animate) {
      progress = animate ? 0 : 1
      bridge.position.set(0, progress ? height : height - 3.6, -4.62)
      bridge.visible = true
    }
  }
  function update(dt) {
    if (!bridge?.visible || progress === 1) return
    progress = Math.min(1, progress + dt / 1.45)
    const remaining = 1 - progress
    bridge.position.y = height - 3.6 * remaining ** 2 * (1.8 * remaining - .8)
  }
  return { setVisible, update }
}
