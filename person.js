import * as T from './three.js'

// Horizontal elliptical sections from bottom to top: height, half-width,
// half-depth, forward offset. Smooth normals across the closing seam.
function silhouette(rows) {
  const points = [], indices = [], uv = []
  const sides = 24
  rows.forEach(([y, width, depth, z = 0], level) => {
    for (let j = 0; j < sides; j++) {
      const angle = j * Math.PI * 2 / sides
      points.push(width * Math.cos(angle), y, z + depth * Math.sin(angle))
      uv.push(j / sides, level / rows.length)
      if (!level) continue
      const a = level * sides + j
      const b = level * sides + (j + 1) % sides
      indices.push(a - sides, a, b, a - sides, b, b - sides)
    }
  })
  const top = (rows.length - 1) * sides
  for (let j = 1; j < sides - 1; j++) {
    indices.push(0, j, j + 1, top, top + j + 1, top + j)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function makePerson({B, E, G, color, woman, sitting, cached}) {
  const skin = '#e9b393', hair = '#262125', denim = woman ? '#394a61' : '#34353c'
  const ivory = '#fffaf1', sole = '#d4c9b8'
  const hip = sitting ? .655 : .917
  const shoulder = woman ? .168 : .196
  const lean = sitting ? .047 : 0
  function shape(x, y, z, material, rows) {
    const geometry = cached('person:'+JSON.stringify(rows), () => silhouette(rows))
    return B(x, y, z, 1, 1, 1, material, geometry)
  }

  function sleeve(start, end, radius, cuff) {
    const axis = new T.Vector3(...end).sub(new T.Vector3(...start))
    const length = axis.length()
    const mesh = shape(...start, color, [
      [-.045,.032,.034],[0,radius,radius],[length*.45,radius*.94,radius*.96],
      [length-.03,cuff+.008,cuff+.008],[length,cuff,cuff]
    ])
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
  }

  E(0, hip, 0, .182, .095, .124, denim)
  shape(0, hip, 0, color, [
    [-.026,.18,.124],[0,.185,.13],[.045,.194,.137],
    [.135,.173,.122,lean*.25],[.28,shoulder+.008,.132,lean*.6],
    [.37,shoulder+.015,.131,lean*.8],[.45,shoulder+.019,.108,lean],
    [.486,shoulder,.087,lean],[.526,.074,.073,lean]
  ])
  shape(0,hip+.5,lean,skin,[[0,.067,.065],[.073,.052,.056],[.13,.066,.069]])
  shape(0,hip+.51,lean,ivory,[[0,.083,.08],[.022,.075,.073]])
  const chin = hip+.587, face = lean+.023
  shape(0,chin,face,skin,[
    [0,.026,.035,.054],[.022,.062,.069,.028],[.064,.088,.092,.009],
    [.103,.093,.099],[.157,.094,.1,-.004],[.202,.073,.08,-.009],[.224,.03,.04]
  ])
  E(0,chin+.158,face-.029,.108,.106,.113,hair)
  E(0,chin+.1,face-.067,.097,.094,.068,hair)
  if (woman) {
    shape(0,chin-.195,face-.085,hair,[
      [0,.095,.032],[.057,.131,.054],[.23,.118,.068],[.346,.104,.055]
    ])
  }
  E(0,chin+.078,face+.098,.011,.021,.012,skin)
  E(0,chin+.044,face+.094,.021,.004,.004,'#a65b55')
  for (const side of [-1,1]) {
    E(side*.091,chin+.088,face,.016,.028,.013,skin)
    E(side*.036,chin+.098,face+.092,.012,.005,.005,hair)
    E(side*.038,chin+.117,face+.09,.021,.0035,.004,hair).rotation.z=-side*.1
    E(side*.051,chin+.19,face+.052,.069,.045,.049,hair).rotation.z=-side*.62
    if (woman) E(side*.098,chin+.026,face+.012,.027,.156,.048,hair).rotation.z=side*.085

    const x = side*shoulder, elbow = side*.231
    const elbowZ = sitting ? .07 : -.022
    E(x,hip+.417,lean,.069,.077,.089,color)
    sleeve([x,hip+.417,lean],[elbow,hip+.174,elbowZ],.078,.064)
    E(elbow,hip+.174,elbowZ,.065,.064,.066,color)
    const wrist = side*(sitting ? .112 : .248)
    const wristY = hip+(sitting ? .124 : -.063)
    const wristZ = sitting ? .307 : .055
    sleeve([elbow,hip+.174,elbowZ],[wrist,wristY,wristZ],.065,.044)
    E(wrist,wristY,wristZ,.046,.044,.047,color)
    const palm = E(wrist,wristY-(sitting?.01:.067),wristZ+(sitting?.065:.012),.034,.083,.027,skin)
    palm.rotation.x = sitting ? 1.72 : -.18
    E(wrist-side*.027,palm.position.y,palm.position.z+.018,.014,.033,.015,skin).rotation.x=palm.rotation.x

    const leg = side*.094
    const kneeZ = sitting ? .408 : .025+side*.046
    const footZ = sitting ? .447+side*.032 : side*.072
    if (sitting) {
      shape(leg,hip,0,denim,[[0,.092,.095],[.19,.089,.087],[.4,.08,.077]]).rotation.x=Math.PI/2
    } else {
      shape(leg,0,0,denim,[[.49,.077,.078,kneeZ],[.71,.091,.096,kneeZ*.4],[.94,.092,.108]])
    }
    const knee = sitting ? hip : .5
    E(leg,knee,kneeZ,.081,.08,.08,denim)
    shape(leg,0,0,denim,[
      [.105,.069,.069,footZ],[.143,.075,.074,footZ],[.18,.067,.067,footZ],
      [.34,.075,.08,(footZ+kneeZ)/2-.012],[knee,.079,.078,kneeZ]
    ])
    shape(leg,0,footZ,sole,[[0,.071,.135,.055],[.033,.074,.14,.055]])
    shape(leg,0,footZ,ivory,[[.032,.074,.14,.055],[.068,.07,.134,.052],[.109,.062,.087,.006],[.128,.059,.065]])
    for (let j=0;j<3;j++) B(leg,.105-j*.009,footZ+.083+j*.021,.079,.008,.01,sole)
  }
  if (woman) for (const mesh of G.children) {
    mesh.scale.multiplyScalar(.93)
    mesh.position.multiplyScalar(.93)
  }
}
