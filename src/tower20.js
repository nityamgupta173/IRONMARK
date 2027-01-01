import {Color} from 'three'
import {runway} from './runway.js'

// MCU Avengers Tower (*The Avengers* 2012 / *Age of Ultron* 2015) crown, curved setback
// penthouse glass box, giant circular glowing "A" emblem, swept wing fins, and spire.
// Everything is appended directly into the existing city geometry batch (zero extra draw calls).
const titanium=new Color(0x9cb1c2),steel=new Color(0x4f6477),darkFrame=new Color(0x1b2735)
const glassBlue=new Color(0x28567a),glassHi=new Color(0x4984ad),loungeGlow=new Color(0xffbe68)
const arcCyan=new Color(0x52d4ff),arcWhite=new Color(0xdcf6ff),beaconRed=new Color(0xff3b2f)
const goldTrim=new Color(0xd09e58)
const alloy=Array(6).fill(-4),glow=Array(6).fill(-2)

export function installTower(put,x,y,z){
  // Destructible glass-box penthouse wings leaving an open Quinjet bay right behind the helipad!
  for(const s of [-1,1])put(x+17*s,y,z+2,14,19,46,darkFrame,'Pier')
  // Swept curved upper crown housing carrying the giant iconic glowing "A"
  put(x,y+19,z+4,48,48,44,steel,'Vault')
  // Twin aerodynamic setback tail fins sweeping aft behind the crown
  for(const s of [-1,1])put(x+19*s,y+67,z+11,4.5,24,20,titanium,'Fin')
  // Tall slender Stark communications spire rising to ~315 m (well under DECK_Y=398 m!)
  put(x,y+67,z+14,5.6,72,5.6,titanium,'Mast')
  // Open penthouse terrace apron deck connecting helipad (z=116) smoothly into hangar bay (z=126)
  put(x,y,(runway.end+runway.apron)/2,24,.17,runway.apron-runway.end,darkFrame,'Apron')
}

// Helper for oriented/rotated boxes inside the tower batch
function rsolid(batch,cx,cy,cz,w,h,d,c,layer=alloy,rx=0,ry=0,rz=0){
  const first=batch.pos.length
  batch.solid([cx-w*.5,cy-h*.5,cz-d*.5,cx+w*.5,cy+h*.5,cz+d*.5],c,layer)
  if(!rx&&!ry&&!rz)return
  const cx1=Math.cos(rx),sx1=Math.sin(rx),cy1=Math.cos(ry),sy1=Math.sin(ry),cz1=Math.cos(rz),sz1=Math.sin(rz)
  for(let i=first;i<batch.pos.length;i+=3){
    let px=batch.pos[i]-cx,py=batch.pos[i+1]-cy,pz=batch.pos[i+2]-cz
    let nx=batch.norm[i],ny=batch.norm[i+1],nz=batch.norm[i+2]
    if(rz){const tx=px*cz1-py*sz1;py=px*sz1+py*cz1;px=tx;const tnx=nx*cz1-ny*sz1;ny=nx*sz1+ny*cz1;nx=tnx}
    if(rx){const ty=py*cx1-pz*sx1;pz=py*sx1+pz*cx1;py=ty;const tny=ny*cx1-nz*sx1;nz=ny*sx1+nz*cx1;ny=tny}
    if(ry){const tx=px*cy1+pz*sy1;pz=-px*sy1+pz*cy1;px=tx;const tnx=nx*cy1+nz*sy1;nz=-nx*sy1+nz*cy1;nx=tnx}
    batch.pos[i]=cx+px;batch.pos[i+1]=cy+py;batch.pos[i+2]=cz+pz
    batch.norm[i]=nx;batch.norm[i+1]=ny;batch.norm[i+2]=nz
  }
}

// Helper: push a clean flat-shaded/oriented quad (front-facing outward) directly into the batch
function pushQuad(batch,a,b,c,d,color,layer=alloy){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
  const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl
  const i0=batch.pos.length/3
  for(const p of [a,b,c,d]){
    batch.pos.push(p[0],p[1],p[2])
    batch.norm.push(nx,ny,nz)
    batch.tint.push(color.r,color.g,color.b)
    batch.uv.push(0,0,layer[0])
  }
  batch.idx.push(i0,i0+1,i0+2,i0,i0+2,i0+3)
}

// Smooth tapered swept prism section between lower & upper rectangles (ZERO stair-stepping!)
function taperedBox(batch,x,y0,y1,z0,z1,w0,w1,d0,d1,sideCol,frontCol=sideCol,capCol=titanium,layer=alloy){
  const hx0=w0*.5,hx1=w1*.5,hz0=d0*.5,hz1=d1*.5
  const b0=[x-hx0,y0,z0-hz0],b1=[x+hx0,y0,z0-hz0],b2=[x+hx0,y0,z0+hz0],b3=[x-hx0,y0,z0+hz0]
  const t0=[x-hx1,y1,z1-hz1],t1=[x+hx1,y1,z1-hz1],t2=[x+hx1,y1,z1+hz1],t3=[x-hx1,y1,z1+hz1]
  pushQuad(batch,b1,b0,t0,t1,frontCol,layer) // North (-Z)
  pushQuad(batch,b3,b2,t2,t3,frontCol,layer) // South (+Z)
  pushQuad(batch,b2,b1,t1,t2,sideCol,layer)  // East (+X)
  pushQuad(batch,b0,b3,t3,t0,sideCol,layer)  // West (-X)
  pushQuad(batch,t0,t3,t2,t1,capCol,layer)   // Top (+Y)
  pushQuad(batch,b3,b0,b1,b2,darkFrame,layer)// Bottom (-Y)
}

// Crisp MCU circular Avengers "A" emblem mounted flush on both north (-Z) and south (+Z) crown walls!
// Uses dir = -facing so BOTH sides read correctly left-to-right from outside!
function stampAvengersA(batch,cx,cy,cz,facing){
  const dir=facing // north facing=-1 looks along +Z so +X is LEFT -> multiply local X by -1; south facing=+1 -> +1!
  const R=11.0,depth=.85,seg=36
  for(let i=0;i<seg;i++){
    const a=(i/seg)*Math.PI*2,na=((i+1)/seg)*Math.PI*2,am=(a+na)*.5
    const len=2*R*Math.sin(Math.PI/seg)*1.09
    rsolid(batch,cx+Math.cos(am)*R,cy+Math.sin(am)*R,cz+facing*.18,len,1.45,depth,titanium,alloy,0,0,am+Math.PI*.5)
    rsolid(batch,cx+Math.cos(am)*(R-.88),cy+Math.sin(am)*(R-.88),cz+facing*.66,len*.95,.36,.22,arcCyan,glow,0,0,am+Math.PI*.5)
  }
  rsolid(batch,cx,cy,cz-facing*.16,R*1.76,R*1.76,.28,darkFrame,alloy)
  // Left diagonal swept leg extending slightly below bottom rim
  rsolid(batch,cx-2.9*dir,cy-.7,cz+facing*.78,2.55,24.0,.68,titanium,alloy,0,0,-.34*dir)
  rsolid(batch,cx-2.9*dir,cy-.7,cz+facing*1.16,1.45,23.5,.28,arcWhite,glow,0,0,-.34*dir)
  // Steep right vertical leg
  rsolid(batch,cx+3.5*dir,cy-.2,cz+facing*.78,2.45,19.0,.68,titanium,alloy,0,0,.04*dir)
  rsolid(batch,cx+3.5*dir,cy-.2,cz+facing*1.16,1.35,18.6,.28,arcWhite,glow,0,0,.04*dir)
  // Horizontal crossbar + integrated right-pointing arrow tip
  rsolid(batch,cx+.3*dir,cy-2.3,cz+facing*.78,11.2,2.15,.68,titanium,alloy)
  rsolid(batch,cx+.3*dir,cy-2.3,cz+facing*1.16,10.6,1.12,.28,arcCyan,glow)
  rsolid(batch,cx+6.8*dir,cy-2.3,cz+facing*.82,2.6,2.6,.56,titanium,alloy,0,0,Math.PI*.25)
  rsolid(batch,cx+6.8*dir,cy-2.3,cz+facing*1.18,1.65,1.65,.24,arcWhite,glow,0,0,Math.PI*.25)
}

export function drawTower(batch,part,x,y,z){
  const name=part.kind
  if(!['Vault','Pier','Fin','Mast','Apron'].includes(name))return false
  const cx=runway.x,cz=runway.z

  if(name==='Apron'){
    // Sleek open terrace connecting the helipad straight into the Quinjet hangar mouth
    rsolid(batch,x,y+.085,z,24,.17,runway.apron-runway.end,darkFrame,alloy)
    for(const s of [-1,1]){
      rsolid(batch,x+s*1.85,y+.18,z,.09,.02,runway.apron-runway.end-.4,arcCyan,glow)
      rsolid(batch,x+s*11.6,y+.22,z,.8,.32,runway.apron-runway.end,titanium,alloy)
      rsolid(batch,x+s*11.6,y+.62,z,.12,1.0,runway.apron-runway.end-.4,glassHi,alloy)
    }
    return true
  }

  if(name==='Pier'){
    // Flanking curved glass-box penthouse wings leaving the central hangar bay wide open!
    const s=x<cx?-1:1
    rsolid(batch,x,y+9.5,z,13.6,18.8,45.2,glassBlue,alloy)
    // Warm multi-level penthouse lounge interior glow visible behind glass
    for(const ly of [3.5,9.5,15.5]){
      rsolid(batch,x,y+ly,z-22.55,11.8,1.05,.25,loungeGlow,glow)
      rsolid(batch,x+s*6.85,y+ly,z,.25,1.05,40.0,loungeGlow,glow)
      rsolid(batch,x,y+ly+2.6,z-22.75,13.8,.55,.55,titanium,alloy)
      rsolid(batch,x+s*6.95,y+ly+2.6,z,.55,.55,45.8,titanium,alloy)
    }
    // Swept beveled outer titanium side shoulder fins framing the glass box
    rsolid(batch,x+s*6.8,y+9.5,z-20.5,2.4,19.4,5.4,titanium,alloy,0,0,-s*.08)
    rsolid(batch,x+s*7.9,y+9.5,z-23.1,.35,19.0,.28,arcCyan,glow)
    // Inner hangar blast-door cheek wall framing the Quinjet entrance
    rsolid(batch,x-s*6.6,y+7.5,z-19.2,1.4,15.0,8.2,darkFrame,alloy)
    rsolid(batch,x-s*6.5,y+7.2,z-23.3,.28,13.8,.32,arcCyan,glow)
    // Recessed penthouse hangar back wall with illuminated interior Quinjet bay mullions!
    if(s<0){
      rsolid(batch,cx,y+9.5,z+11,22.4,18.8,24,darkFrame,alloy)
      rsolid(batch,cx,y+17.2,z-16,24.4,3.4,14,titanium,alloy)
      rsolid(batch,cx,y+15.6,z-23.1,21.0,.42,.42,arcCyan,glow)
      // Lit hangar bay rear glass strip & deck threshold lights
      rsolid(batch,cx,y+10.5,z-1.1,18.8,2.2,.25,loungeGlow,glow)
      rsolid(batch,cx,y+5.5,z-1.1,18.8,1.6,.25,glassHi,alloy)
      for(let i=-2;i<=2;i++){
        rsolid(batch,cx+i*4.2,y+7.8,z-1.2,.35,14.8,.45,titanium,alloy)
        rsolid(batch,cx+i*4.2,y+15.1,z-10,.3,0.4,16,arcWhite,glow)
      }
      rsolid(batch,cx,y+.35,z-15,18,.16,12,darkFrame,alloy)
      for(const hs of [-1,1])rsolid(batch,cx+hs*1.85,y+.44,z-15,.1,.04,11.6,arcCyan,glow)
      // Slanted skylight ribs across penthouse terrace ceiling
      for(let i=-2;i<=2;i++)rsolid(batch,cx+i*4.6,y+18.6,z-6,.45,.65,28,steel,alloy)
    }
    return true
  }

  if(name==='Vault'){
    // Smooth tapered curved MCU Avengers Tower crown (y = 195 -> 243 m) — north face nearly vertical, south slopes cleanly!
    taperedBox(batch,x,y,y+47.6,z,z+1.2,48.0,32.5,44.0,39.0,glassHi,glassBlue,titanium,alloy)
    // Sleek angled structural titanium fascia rings wrapping the smooth taper
    for(let i=0;i<=6;i++){
      const t=i/6,ry=y+t*46.8,rz=z+t*1.2
      const tw=48.0-t*15.5+.7,td=44.0-t*5.0+.7
      rsolid(batch,x,ry,rz,tw,.72,td,titanium,alloy)
      if(i===1||i===2)rsolid(batch,x,ry-2.4,rz-td*.5-.08,tw*.86,.62,.24,loungeGlow,glow)
    }
    // Swept sloped brushed-titanium outer side armor blades framing the smooth glass shell
    for(const s of [-1,1]){
      const bx0=x+s*24.4,bx1=x+s*16.6
      pushQuad(batch,[bx0,y,z-15],[bx0,y,z+15],[bx1,y+47.6,z+16],[bx1,y+47.6,z-12],titanium,alloy)
      pushQuad(batch,[bx0+s*1.2,y,z-15],[bx0,y,z-15],[bx1,y+47.6,z-12],[bx1+s*.9,y+47.6,z-12],steel,alloy)
      pushQuad(batch,[bx0,y,z+15],[bx0+s*1.2,y,z+15],[bx1+s*.9,y+47.6,z+16],[bx1,y+47.6,z+16],steel,alloy)
      pushQuad(batch,[bx0+s*1.2,y,z+15],[bx0+s*1.2,y,z-15],[bx1+s*.9,y+47.6,z-12],[bx1+s*.9,y+47.6,z+16],titanium,alloy)
      // Continuous angled glowing cyan edge rib along leading north bevel
      rsolid(batch,x+s*20.5,y+23.8,z-13.5,.38,48.4,.38,arcCyan,glow,.06,0,s*.165)
    }
    // Smooth sloped upper roof visor & cyan lip
    rsolid(batch,x,y+48.1,z+1.2,33.2,2.2,39.8,titanium,alloy,.08,0,0)
    rsolid(batch,x,y+48.8,z-18.0,31.2,.48,1.0,arcCyan,glow)
    // Iconic Giant Glowing Avengers "A" emblems oriented properly and FLUSH on BOTH walls!
    stampAvengersA(batch,x,y+23.0,z-21.3,-1)
    stampAvengersA(batch,x,y+23.0,z+21.8,1)
    return true
  }

  if(name==='Fin'){
    // Smooth swept aerodynamic triangular crown fins (ZERO stair-stepping!)
    const s=x<cx?-1:1
    const xb0=x,xb1=x-s*2.4
    pushQuad(batch,[xb0-1.6,y,z-10],[xb0+1.6,y,z-10],[xb1+.8,y+24,z+9],[xb1-.8,y+24,z+9],titanium,alloy)
    pushQuad(batch,[xb0+1.6,y,z+10],[xb0-1.6,y,z+10],[xb1-.8,y+24,z+13],[xb1+.8,y+24,z+13],steel,alloy)
    pushQuad(batch,[xb0+1.6,y,z-10],[xb0+1.6,y,z+10],[xb1+.8,y+24,z+13],[xb1+.8,y+24,z+9],titanium,alloy)
    pushQuad(batch,[xb0-1.6,y,z+10],[xb0-1.6,y,z-10],[xb1-.8,y+24,z+9],[xb1-.8,y+24,z+13],steel,alloy)
    rsolid(batch,x-s*1.2,y+12.0,z-.5,.32,30.6,.32,arcCyan,glow,.66,0,s*.08)
    return true
  }

  if(name==='Mast'){
    // Sleek tapered multi-stage Stark communications spire with cyan core strips & red peak beacon
    for(let i=0;i<9;i++){
      const r=2.8-i*.26,h=7.0
      const py=y+i*h+h*.5,pz=z+i*.25
      rsolid(batch,x,py,pz,r*2,h,r*2,i%2?steel:titanium,alloy)
      rsolid(batch,x,py+h*.44,pz,r*2+.3,.55,r*2+.3,darkFrame,alloy)
      rsolid(batch,x,py,pz-r-.08,.28,h*.82,.22,i%2?arcWhite:arcCyan,glow)
      rsolid(batch,x,py,pz+r+.08,.28,h*.82,.22,arcCyan,glow)
    }
    // Needle antenna tip + high-visibility red aviation beacon
    rsolid(batch,x,y+67.5,z+2.25,.55,9.0,.55,titanium,alloy)
    rsolid(batch,x,y+72.3,z+2.25,1.05,1.05,1.05,beaconRed,glow)
    return true
  }
  return false
}

// Each 4 m structural bay belongs to a destructible floor cell.
export function towerFace(batch,t,face,bays,span,section,block,bounds){
  for(let col=0;col<bays;col++){
    const u=(col+.5)*span,edge=Math.min(col,bays-1-col)
    for(let level=0;level<t.floors;level++){
      const y=level*4
      const reactorBand=level>=27&&level<=34
      if(edge>0&&edge!==3&&level%6!==0&&!reactorBand&&level!==0&&level!==t.floors-1)continue
      section(col,level,()=>{
        if(level===0){
          // Monumental Stark Tower entrance lobby glazing + glowing canopy band
          block(u,0,.18,span-.16,3.9,.36,darkFrame,alloy)
          block(u,3.45,.52,span,0.52,1.04,titanium,alloy)
          if(edge>=1)block(u,3.12,.92,span-.1,.18,.16,arcCyan,glow)
          return bounds(u,0,.22,span,4,.44)
        }
        if(!edge){
          // Sculpted titanium vertical corner buttress spines with subtle cyan energy accent
          block(u,y,.36,1.55,4,.72,titanium,alloy)
          block(u,y,.76,.22,4,.16,level%4===0||reactorBand?arcCyan:glassHi,level%4===0||reactorBand?glow:alloy)
          return bounds(u,y,.42,1.55,4,.84)
        }
        if(edge===3){
          // Secondary crisp dark-steel vertical curtain mullions
          block(u,y,.24,.66,4,.48,darkFrame,alloy)
          block(u,y,.48,.22,4,.12,titanium,alloy)
          if(reactorBand)block(u,y,.56,.14,4,.08,arcCyan,glow)
          return bounds(u,y,.28,.66,4,.56)
        }
        // Horizontal architectural floor spandrel bands & subtle cyan Arc Reactor power core strip
        block(u,y+3.35,.18,span,.62,.36,steel,alloy)
        block(u,y+3.72,.28,span,.24,.56,titanium,alloy)
        if(reactorBand&&edge>=2)block(u,y+2.2,.2,span-.12,.22,.16,level===30||level===31?arcWhite:arcCyan,glow)
        if(level===t.floors-1)block(u,y+3.2,.32,span,.28,.22,arcCyan,glow)
      })
    }
  }
}

// Keep full curved silhouette and glowing "A" at skyline distance; hide sub-pixel mullions far away.
export function towerLOD(mesh,t){
  mesh.name='Avengers Tower'
  const g=mesh.geometry,ix=g.index,uv=g.attributes.skinUVW.array,p=g.attributes.position.array
  const keep=[]
  for(let i=0;i<t.end;i+=3){
    const a=ix.array[i]*3,b=ix.array[i+1]*3,c=ix.array[i+2]*3
    if(p[a+1]<t.top&&uv[a+2]!==-2){
      const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
      const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
      if((y*w-v*z)**2+(z*u-x*w)**2+(x*v-y*u)**2<1.44)continue
    }
    keep.push(ix.array[i],ix.array[i+1],ix.array[i+2])
  }
  const coarse=keep.length
  const both=new ix.array.constructor(t.end+coarse)
  both.set(ix.array)
  both.set(keep,t.end)
  ix.array=both
  ix.count=both.length
  g.setDrawRange(0,t.end)
  let low=false
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    const p=camera.position,d=(p.x-t.x)**2+(p.y-t.top*.68)**2+(p.z-t.z+26)**2
    low=!t.grid&&d>(low?320:350)**2
    g.setDrawRange(low?t.end:0,low?coarse:t.end)
  }
  mesh.onBeforeShadow=mesh.onBeforeRender
}
