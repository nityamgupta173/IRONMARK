import {Color,Vector3,Quaternion} from 'three'

// MCU Avengers Tower open-air cantilevered landing pad / helipad (replaces the old enclosed tunnel).
// Anchored into the tower's north glass-box penthouse terrace (z = 118) and cantilevered cleanly
// out to z = 68 m over the waterfront avenue with an unobstructed panoramic launch horizon.
export const runway={x:-156,z:144,spawnZ:108,exit:68,lift:88,top:176,anchor:116,spacing:4,end:116,apron:126}
const deck=new Color(0x161f2b),deckHi=new Color(0x223040),seam=new Color(0x0b1118)
const steel=new Color(0x7c90a3),darkSteel=new Color(0x243344),trim=new Color(0x9fb2c2)
const cyan=new Color(0x5ed6ff),ice=new Color(0xe4f7ff),amber=new Color(0xffa430)
const hazard=new Color(0xc77d24),railGlass=new Color(0x3a6a8c)
const glow=[-2,-2,-2,-2,-2,-2],metal=[-3,-3,-3,-3,-3,-3],alloy=Array(6).fill(-4)

export function isDeck(lot){return lot.x===runway.x&&lot.z===runway.z&&lot.w===48&&lot.d===52&&lot.floors*4===runway.top}

// Tapered octagonal MCU helipad half-width profile (meters from x = runway.x).
export function padHalfWidth(z){
  if(z<=68)return 9.5
  if(z<80)return 9.5+(z-68)/12*5.5       // chamfered north nose -> 15 m belly
  if(z<=104)return 15.0                  // broad octagonal landing deck (30 m wide)
  if(z<=118)return 15.0-(z-104)/14*3.5   // tapers smoothly into penthouse neck (23 m)
  return 11.5
}

// Inspect the actual collision field, including displaced/falling bays.
const deckProbe=new Vector3(),down=new Vector3(0,-1,0),ahead=new Vector3(0,0,-1)
export function runwayIntact(buildings){
  const {x,top,exit,end,spacing,apron}=runway
  for(let z=exit+spacing*.5;z<end;z+=spacing){
    const floor=buildings.ray(deckProbe.set(x,top+3,z),down,4)
    if(!floor||floor.moving||Math.abs(floor.point.y-top-.17)>.02)return false
  }
  for(let z=end+2;z<apron;z+=spacing){
    const floor=buildings.ray(deckProbe.set(x,top+3,z),down,4)
    if(!floor||floor.moving||Math.abs(floor.point.y-top-.17)>.02)return false
  }
  return !buildings.ray(deckProbe.set(x,top+3,runway.spawnZ),ahead,runway.spawnZ-exit,.5)
}

// Open-air cantilevered deck slabs only (NO enclosed side walls, NO tunnel canopy!).
export function installDeck(put,x,y){
  for(let z=runway.exit+runway.spacing*.5;z<runway.end;z+=runway.spacing){
    const hw=padHalfWidth(z)
    put(x,y,z,hw*2,.17,runway.spacing,deck,'deck')
  }
}

// Sculpted diagonal cantilever under-truss keel anchoring z=118 down the tower face
// and tapering forward beneath the nose at z=68.
function keelBeams(x,y,z){
  const span=runway.anchor-runway.exit
  const t=Math.max(0,Math.min(1,(z-runway.exit)/span)) // 0 at north nose, 1 at tower root
  const depth=1.6+t*t*21.0
  const hw=padHalfWidth(z)
  const parts=[]
  const tilt=Math.atan2(21.0*2*t/span,1)
  // Twin swept main diagonal steel spine girders
  for(const s of [-1,1]){
    const off=s*(3.4+t*4.6)
    parts.push([x+off,y-depth*.55,z,1.35,depth*.34,runway.spacing/Math.cos(tilt*.5)+.14,tilt*.68])
    // Vertical stiffener web every 8 m
    if(Math.floor((z-runway.exit)/4)%2===0)
      parts.push([x+off,y-depth*.28,z,.75,depth*.56,1.15,0])
    // Outer under-edge fascia skirt curving up cleanly into deck rim
    parts.push([x+s*(hw-.65),y-.45-t*.9,z,.95,.9+t*.7,runway.spacing,0])
  }
  // Central recessed keel belly rib
  parts.push([x,y-.6-depth*.22,z,Math.max(2.6,hw*.52),1.2+t*1.1,runway.spacing,0])
  return parts
}

export function attachTrusses(p){
  const b=p.b,x=(b[0]+b[3])*.5,z=(b[2]+b[5])*.5
  if(p.kind!=='deck')return
  const members=keelBeams(x,b[1],z)
  const axis=new Vector3(1,0,0)
  if(members.length)p.trusses=members.map(([xx,yy,zz,w,h,d,a])=>{
    const rotation=new Quaternion().setFromAxisAngle(axis,a)
    return {center:new Vector3(xx,yy,zz),rotation,inv:rotation.clone().invert(),b:[-w/2,-h/2,-d/2,w/2,h/2,d/2]}
  })
}

export function drawDeck(batch,b,kind,x,y,z){
  if(kind!=='deck')return
  const hw=padHalfWidth(z),h=b[4]
  const bay=Math.round((z-runway.exit-runway.spacing*.5)/runway.spacing)
  const isNose=z<runway.exit+runway.spacing
  const isShoulder=z>=102
  const padCenterZ=92,padR=11.0,innerR=6.4

  function part(cx,cy,cz,w,hh,d,c,layer=alloy,pitch=0,yaw=0){
    const first=batch.pos.length
    batch.solid([cx-w*.5,cy-hh*.5,cz-d*.5,cx+w*.5,cy+hh*.5,cz+d*.5],c,layer)
    if(!pitch&&!yaw)return
    const cs=Math.cos(pitch||yaw),sn=Math.sin(pitch||yaw)
    const cp=pitch?1:0
    for(let i=first;i<batch.pos.length;i+=3){
      if(cp){
        const u=batch.pos[i+1]-cy,v=batch.pos[i+2]-cz,ny=batch.norm[i+1],nz=batch.norm[i+2]
        batch.pos[i+1]=cy+cs*u-sn*v;batch.pos[i+2]=cz+sn*u+cs*v
        batch.norm[i+1]=cs*ny-sn*nz;batch.norm[i+2]=sn*ny+cs*nz
      }else{
        const u=batch.pos[i]-cx,v=batch.pos[i+2]-cz,nx=batch.norm[i],nz=batch.norm[i+2]
        batch.pos[i]=cx+cs*u+sn*v;batch.pos[i+2]=cz-sn*u+cs*v
        batch.norm[i]=cs*nx+sn*nz;batch.norm[i+2]=-sn*nx+cs*nz
      }
    }
  }

  // Sculpted cantilevered under-deck steel keel spine + diagonal ribs + recessed glow
  for(const [u,v,q,w,hh,d,a] of keelBeams(x,y,z)){
    part(u,v,q,w,hh,d,hh<1.6?steel:darkSteel,alloy,a)
    if(a>0.02)part(u,v-.08,q,w+.14,.18,d,trim,alloy,a)
  }
  if(bay%2===0)part(x,y-.65,z,Math.min(8,hw*.6),.09,1.8,bay%4===0?cyan:amber,glow)
  // Smooth brushed deck top skin panels & transverse expansion seams
  part(x,h+.005,z,hw*2-.22,.012,runway.spacing-.06,deckHi,metal)
  part(x,h+.012,z,hw*2-.4,.008,.075,seam,alloy)
  // Nose bevelled fascia bumper with cyan approach light bar
  if(isNose){
    part(x,y-.22,z-2.06,hw*2+.4,.82,.42,trim,alloy)
    part(x,y+.08,z-2.29,hw*1.45,.18,.12,cyan,glow)
    for(const s of [-1,1])part(x+s*(hw-.8),y-.1,z-2.26,.85,.45,.22,hazard,alloy)
  }

  // Outer chamfered titanium perimeter deck curb & alternating cyan/amber helipad beacons
  for(const s of [-1,1]){
    const edgeX=x+s*(hw-.32)
    part(edgeX,h+.11,z,.64,.22,runway.spacing-.04,trim,alloy)
    part(x+s*(hw-.92),h+.018,z,.38,.018,runway.spacing-.16,bay%2?hazard:darkSteel,alloy)
    // Edge beacon light puck
    part(edgeX,h+.24,z,.28,.07,1.45,bay%2===0?cyan:amber,glow)
    // Open low glass-and-steel safety railing ONLY along rear side shoulders (z >= 102)
    if(isShoulder){
      part(x+s*(hw-.14),h+.58,z,.09,1.02,runway.spacing-.24,railGlass,alloy)
      part(x+s*(hw-.14),h+1.12,z,.14,.10,runway.spacing,steel,alloy)
      part(x+s*(hw-.14),h+.6,z-1.92,.14,1.12,.14,darkSteel,alloy)
    }
    // Recessed central twin launch guide strips (leading straight off the open north edge!)
    part(x+s*1.85,h+.016,z,.22,.016,runway.spacing-.12,darkSteel,alloy)
    part(x+s*1.85,h+.026,z,.075,.012,runway.spacing-.65,z<112?cyan:amber,glow)
  }

  // Crisp tangent-aligned circular helipad rings (drawn cleanly once from center bay z=92!)
  if(bay===6){
    const seg=48
    for(const [r,w,col,lit] of [[padR,.46,trim,alloy],[padR-.55,.16,cyan,glow],[innerR,.26,steel,alloy],[innerR-.32,.14,cyan,glow],[padR+1.0,.28,hazard,alloy]]){
      for(let i=0;i<seg;i++){
        const a=(i/seg)*Math.PI*2,na=((i+1)/seg)*Math.PI*2,am=(a+na)*.5
        const len=2*r*Math.sin(Math.PI/seg)*1.08
        part(x+Math.cos(am)*r,h+.021,padCenterZ+Math.sin(am)*r,w,.016,len,col,lit,0,-am)
      }
    }
    // Clean non-blown Stark painted Avengers "A" launch emblem on center deck
    part(x-.2,h+.024,padCenterZ+1.6,4.8,.014,.95,ice,alloy)
    part(x-2.0,h+.024,padCenterZ,1.2,.014,11.2,ice,alloy,0,.28)
    part(x+1.9,h+.024,padCenterZ+.3,1.15,.014,9.8,ice,alloy,0,-.06)
    part(x+3.1,h+.024,padCenterZ+1.6,1.35,.014,1.35,cyan,glow,0,Math.PI*.25)
  }
  // Forward takeoff chevrons pointing straight north off the open lip (z=70..80)
  if(z>=70&&z<=80&&bay%2===0){
    for(const s of [-1,1])part(x+s*2.3,h+.024,z,3.6,.016,.48,amber,glow,0,s*0.58)
  }
  // Stark iconic twin open armor-gantry pylons flanking the spawn pad (z=112..114)
  if(z>=111&&z<=115){
    for(const s of [-1,1]){
      const gx=x+s*7.4
      part(gx,h+.35,z,1.15,.7,2.4,darkSteel,alloy)
      part(gx,h+1.8,z,.55,2.9,.65,steel,alloy)
      part(gx-s*1.0,h+3.2,z,2.3,.42,.52,trim,alloy)
      part(gx-s*1.9,h+3.02,z,.45,.12,.38,cyan,glow)
      // Yellow/amber caution stripe around gantry base
      part(gx-s*.6,h+.12,z,.12,.22,2.4,amber,glow)
    }
  }
}

// Track contiguous cantilevered bays outward from the tower anchor (z = 116 -> 68).
// Blasting out any deck bay severs every unsupported cantilevered bay north of it!
export function severedBays(tower){
  const sections=new Map()
  for(const p of tower.shapes){
    if(p.gone||p.kind!=='deck')continue
    const z=Math.round((p.b[2]+p.b[5])*.5/runway.spacing)*runway.spacing
    sections.set(z,[...(sections.get(z)||[]),p])
  }
  const spans=[]
  let supported=false
  for(let z=runway.anchor-runway.spacing*.5;z>=runway.exit;z-=runway.spacing){
    const key=Math.round(z/runway.spacing)*runway.spacing
    const row=sections.get(key)||[]
    const hasDeck=row.length>0
    if(z>=runway.anchor-runway.spacing)supported=hasDeck
    else{
      const dropped=[]
      for(const p of row){
        if(!supported){
          dropped.push({...p,b:p.b.slice()})
          p.gone=true
        }
      }
      if(dropped.length)spans.push({z:row[0].b[2],pieces:dropped})
      supported=supported&&hasDeck
    }
  }
  return spans
}
