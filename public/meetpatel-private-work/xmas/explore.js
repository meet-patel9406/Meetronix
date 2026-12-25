import * as T from './vendor/three.module.min.js';
import {furnish, makeGlow, installAtmosphere} from './atmosphere.js';
import {installGiftBox} from './gift.js';
import {installYard} from './yard.js';
import {createLoader} from './loader.js';
import {askVisitorDetails} from './welcome.js';
import {trackEvent} from './tracker.js';

trackEvent('entered');

const loader = createLoader();

const canvas = document.querySelector('canvas');
document.addEventListener('contextmenu', e => e.preventDefault());
const handheld=matchMedia('(any-pointer: coarse)').matches;
const error = document.querySelector('#error');
let gpu;
try {
  gpu = new T.WebGLRenderer({canvas, antialias: !handheld, powerPreference: 'high-performance'});
} catch (e) {
  error.textContent = 'WebGL could not start. Enable browser graphics acceleration and reload.';
  throw e;
}
const world = new T.Scene();
gpu.shadowMap.enabled=true;
gpu.shadowMap.type=T.PCFSoftShadowMap;
gpu.shadowMap.autoUpdate=false;
world.background = new T.Color(0x18243a);
const camera = new T.PerspectiveCamera(72, 1, .035, 160);
camera.rotation.order = 'YXZ';
const fill = new T.HemisphereLight(0xffe6c7, 0x856645, .45);
const moon = new T.DirectionalLight(0xb8d4ff, .48);
moon.position.set(-3, 7, -9);
const hearth = new T.PointLight(0xff923b, 7, 8);
const treeLight = new T.PointLight(0xffcd80, 5, 7);
world.add(fill, moon, hearth, treeLight);
const reading=new T.SpotLight(0xffe0ad,22,12,1.36,.82,2);
reading.position.set(5.42,2.45,-.60);reading.target.position.set(1.8,.48,-2.8);
reading.castShadow=true;reading.shadow.mapSize.setScalar(handheld?512:1024);
reading.shadow.bias=-.00035;reading.shadow.normalBias=.015;
const mantel=new T.PointLight(0xffc68c,1.2,4);
mantel.position.set(1,1.58,-2.85);
world.add(reading,reading.target,mantel);
const glow=makeGlow();
const streetLamp=new T.PointLight(0xffcf83,16,16);
streetLamp.position.set(-3.6,2.72,-18.15);world.add(streetLamp);
const snowGeometry = new T.BufferGeometry();
const snowCount = handheld ? 240 : 420;
const flakes = new Float32Array(snowCount * 3);
const flakeMeta = new Float32Array(snowCount * 3); // [size, speed, phase]
for (let i=0;i<snowCount;i++) {
  flakes[i*3]=Math.random()*16-5.5;
  flakes[i*3+1]=Math.random()*9;
  flakes[i*3+2]=-5.35-Math.random()*10;
  flakeMeta[i*3]=0.55+Math.random()*0.85;
  flakeMeta[i*3+1]=0.38+Math.random()*0.46;
  flakeMeta[i*3+2]=Math.random()*6.283;
}
snowGeometry.setAttribute('position',new T.BufferAttribute(flakes,3));
snowGeometry.setAttribute('aMeta',new T.BufferAttribute(flakeMeta,3));
const snowMaterial = new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  transparent:true,
  depthWrite:false,
  vertexShader:`attribute vec3 aMeta; uniform float time; varying float vRot; varying float vAlpha; void main(){
    vec3 p=position;
    float spd=aMeta.y, ph=aMeta.z;
    p.y=mod(p.y-time*spd,9.);
    p.x+=sin(time*.55+ph+p.y*.55)*.34+time*.04;
    p.x=mod(p.x+5.5,16.)-5.5;
    p.z+=cos(time*.42+ph)*.18;
    vRot=time*(.5+spd*.8)+ph;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    float dist=max(.5,-eye.z);
    vAlpha=smoothstep(.5,1.8,dist)*(1.-smoothstep(11.,16.,dist));
    gl_PointSize=clamp(aMeta.x*16./dist,1.5,5.5);
  }`,
  fragmentShader:`varying float vRot; varying float vAlpha; void main(){
    vec2 uv=gl_PointCoord-.5;
    float c=cos(vRot), s=sin(vRot);
    uv=mat2(c,-s,s,c)*uv;
    float r=length(uv)*2.;
    if(r>1.)discard;
    float a=atan(uv.y,uv.x);
    // Delicate natural snow grain with subtle 6-pointed crystalline shimmer
    float arms=abs(cos(a*3.));
    float crystal=pow(arms,8.)*(1.-smoothstep(.45,1.,r))*.35;
    float core=exp(-r*r*4.8);
    float flake=clamp(core+crystal,0.,1.);
    gl_FragColor=vec4(.92,.96,1.,flake*vAlpha*.85);
  }`
});
world.add(new T.Points(snowGeometry,snowMaterial));
const primitives = {box:new T.BoxGeometry(), cyl:new T.CylinderGeometry(1,1,1,handheld?12:16), cone:new T.ConeGeometry(1,1,handheld?18:24), ell:new T.SphereGeometry(1,handheld?12:16,handheld?8:12)};
const object = new T.Object3D();
const paint = new T.MeshPhongMaterial({shininess:19,specular:0x15100c});
const tags = ['floor','wall','stone','rug','books','knit','fir','catback','curtain','giftstripe'];
tags.push('backdrop','lampglass','pine','shade','runner','landscape','cathead','cattail','sockstripe','wreath','garland','log','snow','catmuzzle','catear','giftdots','photo1','photo2');
const uniforms={atlas:{value:null},outside:{value:1},firePower:{value:1},sidePower:{value:1},clock:{value:0}};
for(const name of ['floor','stone','rug','books','backdrop'])uniforms[name+'Rect']={value:new T.Vector4()};
paint.onBeforeCompile = shader => {
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader = 'attribute float surface; varying float vSurface; varying vec3 vRoom;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvSurface=surface; vRoom=(instanceMatrix * vec4(transformed,1.)).xyz; vRoom.z *= -1.;');
  shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    if(surface==8.)transformed.y+=(transformed.y+1.)*.036*sin(clock*1.6755);`);
  shader.fragmentShader = 'varying float vSurface; varying vec3 vRoom;\n'+shader.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    vec3 p=vRoom; float s=floor(vSurface+.5); vec3 c=diffuseColor.rgb;
    float noise=fract(sin(dot(floor(p*45.),vec3(1.3,4.9,7.2)))*4375.3);
    float along=abs(normalize(cross(dFdx(p),dFdy(p))).x)>.5?p.z:p.x;
    if(s==1.){float row=floor(p.z/.16);vec2 board=fract(vec2(p.x/1.7+sin(row*14.),p.z/.16));c*=.76+.17*sin(row*17.)+.09*sin(p.z*240.+sin(p.x*4.));if(min(board.x*6.,board.y)<.035)c*=.45;}
    if(s==2.){
      float plank=floor(p.y/.205),seam=smoothstep(.007,.038,fract(p.y/.205));
      float grain=sin(along*13.+p.y*165.+2.4*sin(along*3.2+plank))*.035+sin(plank*9.7)*.065;
      c=vec3(.29,.158,.083)*(.91+grain)*(.64+.36*seam);
      if(p.y<.90)c=vec3(.18,.092,.045)*(.77+.23*smoothstep(.008,.055,fract(along/.38)));
      if(abs(p.y-.90)<.035||p.y<.09)c=vec3(.125,.061,.028);
    }
    if(s==3.){vec2 brick=vec2(along/.30+floor(p.y/.17)*.5,p.y/.17);c*=.7+.3*noise;if(min(fract(brick.x),fract(brick.y))<.06)c*=.42;}
    if(s==4.){vec2 q=abs((p.xz-vec2(2.,2.2))/vec2(.95,1.));float edge=max(q.x,q.y);if(edge>.76||q.x+q.y<.51)c=vec3(.82,.64,.37);if((edge>.82&&edge<.90&&fract((p.x+p.z)*8.)<.5)||q.x+q.y<.39)c=vec3(.075,.22,.12);if(q.x+q.y<.16)c=vec3(.77,.45,.12);c*=.85+.15*noise;}
    if(s==5.){float k=floor(p.x/.052);c=.10+.48*(.5+.5*sin(k*7.43+floor(p.y/.52)*12.+vec3(0.,2.,4.)));if(fract(p.x/.052)<.1||fract((p.y-.08)/.52)>.75+.08*sin(k))c*=.18;}
    if(s==6.)c*=.7+.3*step(.45,fract(p.y*36.+sin(p.z*63.)));
    if(s==7.)c*=.7+.36*noise;
    if(s==8.)c*=.55+.45*step(.28,fract(p.z*12.+sin(p.x*16.)*.27));
    if(s==9.)c*=.68+.32*abs(sin(p.x*34.));
    if(s==10.)c*=.65+.35*step(.4,fract((along+p.y)*10.));
    if(s==1.)c=samplePaint(floorRect,vec2(p.x/6.,(p.z+3.)/8.));
    if(s==3.)c=samplePaint(stoneRect,vec2((p.z-1.95)/1.90,p.y/3.));
    if(s==4.)c=samplePaint(rugRect,(p.xz-vec2(1.05,1.2))/vec2(1.90,2.0));
    if(s==5.)c=samplePaint(booksRect,(p.xy-vec2(3.79,.08))/vec2(.76,2.));
    if(s==8.||s==18.)c=mix(vec3(.17,.14,.12),vec3(.50,.44,.38),smoothstep(.25,.43,sin((p.x*.8+p.z*.6)*47.+p.y*7.)));
    if(s==17.)c=mix(vec3(.43,.38,.32),vec3(.22,.18,.16),step(.65,sin(p.x*110.+p.y*18.))*.8);
    if(s==13.)c=mix(c,vec3(.73,.81,.94),smoothstep(.26,.53,fract(sin(dot(floor(p*vec3(5.,9.,5.)),vec3(.91,2.17,1.3)))*4317.)));
    if(s==15.){vec2 q=abs(p.xz-vec2(4.215,-.795))/vec2(.785,1.365);float e=max(q.x,q.y);
      c=mix(c,vec3(.70,.50,.29),float(e>.76&&e<.92));c*=.8+.2*step(.5,fract((p.x+p.z)*8.));}
    if(s==16.){vec2 q=(p.xy-vec2(2.50,1.29))/vec2(1.04,.72);
      c=mix(vec3(.63,.49,.36),vec3(.20,.27,.34),q.y);
      if(q.y<.46+.08*sin(q.x*8.))c=vec3(.56,.58,.57);
      if(q.y<.32+.07*sin(q.x*5.))c=vec3(.32,.40,.37);
      float pine=.40+.15*sin(floor(q.x*13.)*13.);if(q.y<pine*(1.-abs(fract(q.x*13.)*2.-1.)))c=vec3(.09,.16,.12);}
    if(s==19.&&fract(p.y/.09)<.5)c=vec3(.74,.10,.09);
    if(s==20.||s==21.){c*=.66+.42*noise;if(noise>.94)c=vec3(.64,.085,.04);}
    if(s==23.)c*=vec3(.41,.50,.69)*(.90+.1*noise);
    if(s==24.&&p.y>.17)c*=vec3(1.,.75,.72);
    if(s==25.)c=vec3(.37,.28,.24);
    if(s==26.&&length(fract(vec2(along,p.y)/.09)-.5)<.24)c=vec3(.96,.90,.80);
    if(s==27.||s==28.){float u=p.z-(s==27.?2.47:3.33);if(abs(u)>.085||p.y<1.45||p.y>1.61)c=vec3(.22,.12,.06);else if(length(vec2(u,p.y-1.535))<.049)c=vec3(.85,.65,.45);}
    diffuseColor.rgb=c;`);
  shader.fragmentShader='uniform sampler2D atlas; uniform vec4 floorRect,stoneRect,rugRect,booksRect,backdropRect; uniform float outside,firePower,sidePower,clock; vec3 samplePaint(vec4 r,vec2 q){return pow(texture2D(atlas,r.xy+r.zw*clamp(q,0.,1.)).rgb,vec3(2.2));}\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(s==11.)outgoingLight=samplePaint(backdropRect,vec2((vRoom.x+30.)/64.,(vRoom.y+.2)/10.2))*outside*.96;
    if(s==12.)outgoingLight=vec3(1.4,.92,.42)*sidePower;
    if(s==14.)outgoingLight+=vec3(.56,.29,.10)*sidePower;
    if(s==22.)outgoingLight+=vec3(.55,.09,.009)*smoothstep(.54,.81,fract(sin(floor(vRoom.z*35.)*.49)*357.))*firePower;
    if(s==1.){
      vec3 eye=normalize(cameraPosition-vec3(p.x,p.y,-p.z));
      vec3 ray=normalize(vec3(.43-p.x,.42-p.y,p.z-2.9));
      float gloss=pow(max(0.,normalize(eye+ray).y),18.)*firePower;
      outgoingLight+=gloss*vec3(.85,.35,.095)*(.72+.28*sin(p.z*52.))/(1.+.12*dot(p.xz-vec2(.4,2.9),p.xz-vec2(.4,2.9)));
    }
    #include <opaque_fragment>`);
};
const luminous = new T.MeshBasicMaterial();
const warm = new T.MeshBasicMaterial({color:0xffc34f});
let room, lamps, star, blockers=[], bounds, version='', lit=false, giftBox, yard;
let sceneData, atmosphere, bulbHalo, lightBytes, sequenceStart=0, transition=false, lastLevels, initialLevels, initialCue, lastCue, shownTime=13;
const bulbColor=new T.Color();
const haloMaterial=new T.PointsMaterial({map:glow,color:0xffffff,size:.09,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
function lightState() {
  if (!room) return;
  const button=document.querySelector('#lights');
  button.textContent=lit?'Turn lights off':'Turn lights on'; button.setAttribute('aria-pressed',lit);
}
function toggle(){
  if(!sceneData||!lastCue)return;
  initialLevels=lastLevels.slice();initialCue=lastCue.slice();
  lit=!lit;transition=true;sequenceStart=performance.now()/1000;lightState();
  if(!userMuted)startMusic(lit?0:sceneData.reference.coda);
}
document.querySelector('#lights').onclick=toggle;
function updateLights(now){
  const d=sceneData,r=d.reference,n=d.bulbs.length,elapsed=Math.max(0,now-sequenceStart);
  const chorus=r.starTime+1.85;
  if(transition&&elapsed>=(lit?chorus:r.loop-r.coda)){transition=false;sequenceStart=now;}
  const t=transition?(lit?elapsed:r.coda+elapsed):lit?chorus+(now-sequenceStart)%(r.coda-chorus):r.loop-1/r.rate;
  const frame=Math.min(t*r.rate,r.cues.length-1),i=Math.floor(frame),j=Math.min(i+1,r.cues.length-1),k=frame-i;
  const cue=r.cues[i].map((v,h)=>T.MathUtils.lerp(v,r.cues[j][h],k));
  // Preserve already-lit bulbs on a quick reversal and avoid an abrupt whole-room flash.
  if(transition)for(const h of [1,2,3,4])cue[h]=lit?Math.max(cue[h],initialCue[h]):Math.min(cue[h],initialCue[h]);
  // The hearth always burns, even before the holiday lights are switched on.
  cue[2]=Math.max(.83,cue[2]);
  const rgb=bulbHalo.geometry.attributes.color;
  let garland=0,tree=0;
  for(let h=0;h<n;h++){
    let v=T.MathUtils.lerp(lightBytes[i*n+h],lightBytes[j*n+h],k)/85;
    if(transition)v=lit?Math.max(v,initialLevels[h]):Math.min(v,initialLevels[h]*1.35);
    lastLevels[h]=v;
    if(h<14)garland+=v/14;else tree+=v/(n-14);
    bulbColor.setRGB(...d.colors[h]).multiplyScalar(v*1.55);
    lamps.setColorAt(h,bulbColor);rgb.setXYZ(h,bulbColor.r,bulbColor.g,bulbColor.b);
  }
  r.candleBulbs.forEach((h,i)=>{const v=lastLevels[h];lamps.setColorAt(n+i,bulbColor.setRGB(1,.63,.24).multiplyScalar(v*1.9));});
  rgb.needsUpdate=true;lamps.instanceColor.needsUpdate=true;
  star.visible=cue[1]>.008;star.material.color.setRGB(1,.72,.24).multiplyScalar(cue[1]*1.8);
  hearth.intensity=cue[2]*(3.65+.42*Math.sin(now*11.3)+.23*Math.sin(now*23.7));
  treeLight.intensity=tree*2.05;mantel.intensity=garland*.77;
  reading.intensity=cue[3]*8.6;
  fill.intensity=.018+.145*cue[3]+.042*tree+.025*garland;
  moon.intensity=.065+.23*cue[4];
  streetLamp.intensity=14*cue[3];
  uniforms.outside.value=cue[4];uniforms.firePower.value=cue[2];uniforms.sidePower.value=cue[3];uniforms.clock.value=now;
  atmosphere.update(now,cue,d.bulbs,lastLevels,lit);lastCue=cue;shownTime=t;
}
function partTransform([kind,a,b]){
  const pos=object.position, size=object.scale;
  object.rotation.set(0,0,0);
  if(kind==='box'){
    pos.set((a[0]+b[0])/2,(a[1]+b[1])/2,-(a[2]+b[2])/2);
    size.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  }else if(kind==='cyl'){
    pos.set(a[1][0],a[1][1],-a[1][2]); size.set(b[0],2*b[1],b[0]);
    if(a[0]===0)object.rotation.z=Math.PI/2;
    if(a[0]===2)object.rotation.x=Math.PI/2;
  }else{
    pos.set(a[0],a[1],-a[2]);
    if(kind==='ell')size.fromArray(b);
    else{size.set(b[0],b[1],b[0]);pos.y-=b[1]/2;}
  }
  object.updateMatrix();
}
function install(data){
  const first=!room;
  if(room){
    atmosphere.dispose();uniforms.atlas.value?.dispose();
    world.remove(room);
    room.traverse(o=>{if(o.isInstancedMesh)o.dispose(); if(o.geometry?.userData.local)o.geometry.dispose();});
  }
  room=new T.Group(); world.add(room); bounds=data.bounds;
  sceneData=data;
  const atlas=new T.TextureLoader().load(data.reference.atlas);
  atlas.flipY=false;atlas.anisotropy=Math.min(4,gpu.capabilities.getMaxAnisotropy());uniforms.atlas.value=atlas;
  for(const [name,rect] of Object.entries(data.reference.patches))uniforms[name+'Rect'].value.fromArray(rect);
  lightBytes=Uint8Array.from(atob(data.reference.levels),c=>c.charCodeAt(0));
  lastLevels=new Float32Array(data.bulbs.length);
  data.trimBulbs=furnish(data.parts);
  // Replace flat placeholder exterior (backdrop, lone lamp box, low wall, single pine) with 3D village in outdoor.js;
  // keep the window sill snowcap intact.
  data.parts=data.parts.filter(p=>{
    if(p[5]==='lamp')return false;
    if(p[5]==='out')return p[4]==='snowcap'&&p[1][2]<6;
    return true;
  });
  const [x,y,z]=bounds;
  data.parts.push(['box',[x,0,-3],[x+.1,y,z],data.wall,'wall','shell'],['box',[0,0,-3.1],[x,y,-3],data.wall,'wall','shell']);
  blockers=[];
  for(const [kind,shape] of Object.entries(primitives)){
    const parts=data.parts.filter(p=>p[0]===kind);
    const geometry=shape.clone(); geometry.userData.local=true;
    const ids=new Float32Array(parts.length);
    const mesh=new T.InstancedMesh(geometry,paint,parts.length);
    parts.forEach((p,i)=>{
      partTransform(p); mesh.setMatrixAt(i,object.matrix); mesh.setColorAt(i,new T.Color(...p[3]));
      ids[i]=tags.indexOf(p[4]==='hearth'?'stone':p[4])+1;
      if(['velvet','tabletop','shelf','stone','gift','giftstripe','giftdots','catback','fir','console','lowtable'].includes(p[4])){
        const box=new T.Box3().setFromObject(new T.Mesh(shape)).applyMatrix4(object.matrix);
        blockers.push([box.min.x,box.max.x,box.min.z,box.max.z]);
      }
    });
    mesh.castShadow=mesh.receiveShadow=true;
    geometry.setAttribute('surface',new T.InstancedBufferAttribute(ids,1));room.add(mesh);
  }
  lamps=new T.InstancedMesh(primitives.ell,luminous,data.bulbs.length+data.candles.length);
  [...data.bulbs,...data.candles].forEach((p,i)=>{
    partTransform(['ell',p,i<data.bulbs.length?[.024,.029,.024]:[.018,.042,.018]]);
    lamps.setMatrixAt(i,object.matrix); lamps.setColorAt(i,new T.Color(...(data.colors[i]||[1,.73,.29])));
  });
  const haloGeo=new T.BufferGeometry();haloGeo.userData.local=true;
  haloGeo.setAttribute('position',new T.Float32BufferAttribute(data.bulbs.flatMap(([x,y,z])=>[x,y,-z]),3));
  haloGeo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(data.bulbs.length*3),3));
  bulbHalo=new T.Points(haloGeo,haloMaterial);room.add(bulbHalo);
  const outline=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5+Math.PI/2,r=i%2?.059:.14;
    outline[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
  }
  outline.closePath();
  const starGeometry=new T.ExtrudeGeometry(outline,{depth:.025,bevelEnabled:false});starGeometry.userData.local=true;
  star=new T.Mesh(starGeometry,warm);star.position.set(data.star[0],data.star[1],-data.star[2]);
  atmosphere=installAtmosphere(room,data,glow);
  if(giftBox){giftBox.dispose();giftBox=null;}
  giftBox=installGiftBox(world,camera,canvas,glow);
  blockers.push(giftBox.blocker);
  if(yard){yard.dispose();yard=null;}
  yard=installYard(world,camera,canvas,glow);
  hearth.position.set(data.fire[0]+.4,.66,-data.fire[2]);
  treeLight.position.set(star.position.x+.8,1.9,star.position.z+.9);
  room.add(star,lamps);lightState();gpu.shadowMap.needsUpdate=true;
  if(first){
    camera.position.set(data.eye[0],data.eye[1],-data.eye[2]);
    camera.lookAt(data.look[0],data.look[1],-data.look[2]);
  }
}
let score,context,decoded,preloadedWav,source,musicRequest=0,userMuted=false,musicStarted=false;
const sound=document.querySelector('#sound');
function stopMusic(){
  musicRequest++;
  musicStarted=false;
  if(source){source.stop();source.disconnect();source=null;}
  sound.textContent='Play music';sound.setAttribute('aria-pressed','false');
}
async function startMusic(offset=0){
  if(userMuted)return;
  const request=++musicRequest,started=performance.now();
  if(!musicStarted){sound.textContent='Mute music';sound.setAttribute('aria-pressed','true');}
  try{
    context??=new (window.AudioContext||window.webkitAudioContext)();
    if(context.state==='suspended'){
      context.resume().catch(()=>{});
    }
    decoded??=(preloadedWav
      ? Promise.resolve(preloadedWav.slice(0))
      : fetch('/meetpatel-private-work/xmas/sound.wav?v=original').then(r=>{
          if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();
        })
    ).then(bytes=>context.decodeAudioData(bytes));
    const buffer=await decoded;
    if(request!==musicRequest||userMuted)return;
    if(source){source.stop();source.disconnect();}
    source=context.createBufferSource();source.buffer=buffer;source.loop=true;
    if(lit&&sceneData){source.loopStart=sceneData.reference.starTime+1.85;source.loopEnd=sceneData.reference.coda;}
    source.connect(context.destination);
    source.start(0,(offset+(performance.now()-started)/1000)%buffer.duration);
    musicStarted=true;
    sound.textContent='Mute music';sound.setAttribute('aria-pressed','true');
  }catch(e){
    if(request!==musicRequest)return;
    decoded=null;stopMusic();sound.textContent='Retry music';sound.title=e.message;
  }
}
sound.onclick=()=>{
  userMuted=sound.getAttribute('aria-pressed')==='true';
  if(userMuted)stopMusic();else{userMuted=false;startMusic(lit||transition?shownTime:0);}
};
function unlockMusic(e){
  if(userMuted||e.target?.closest?.('#sound'))return;
  if(context&&context.state==='suspended'){
    context.resume().catch(()=>{});
  }
  if(!musicStarted){
    startMusic(lit||transition?shownTime:0);
  }
}
document.addEventListener('pointerdown',unlockMusic,{passive:true});
document.addEventListener('pointerup',unlockMusic,{passive:true});
document.addEventListener('keydown',unlockMusic);
async function waitFrames(n=2){
  for(let i=0;i<n;i++)await new Promise(r=>requestAnimationFrame(r));
}
async function sync(){
  const safety=setTimeout(()=>loader.finish(),12000);
  try{
    loader.setProgress(18,'Loading room scene…');
    const audioPromise=fetch('/meetpatel-private-work/xmas/sound.wav?v=original')
      .then(r=>r.ok?r.arrayBuffer():null)
      .then(buf=>{if(buf)preloadedWav=buf;})
      .catch(()=>{});
    const response=await fetch('/meetpatel-private-work/xmas/room.json');
    if(response.status!==304){
      if(!response.ok)throw Error('Scene update failed. Check the last edit to livingroom.py.');
      loader.setProgress(42,'Decorating cottage & snowy village…');
      const data=await response.json();install(data);version=response.headers.get('ETag');
      const changed=score&&score!==data.score;
      score=data.score;
      if(changed){decoded=null;if(source)startMusic(lit||transition?shownTime:0);}
    }
    loader.setProgress(68,'Preparing music box & handwritten fonts…');
    await Promise.race([
      Promise.all([audioPromise, document.fonts?document.fonts.ready:Promise.resolve()]),
      new Promise(r=>setTimeout(r,6000)),
    ]);
    loader.setProgress(88,'Lighting the candles & fairy lights…');
    await waitFrames(3);
    error.textContent='';
  }catch(e){error.textContent=e.message;}
  finally{
    clearTimeout(safety);
    loader.finish();
    const match=location.pathname.match(/\/meetpatel-private-work\/xmas\/([^/]+)\/?$/i);
    const rawSeg=match?decodeURIComponent(match[1]).trim():'';
    const isDirectName=Boolean(rawSeg&&!/^index\.html$/i.test(rawSeg));
    if(isDirectName){
      const urlName=/^krush$/i.test(rawSeg)
        ?'Krushali'
        :rawSeg.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      window.__xmasVisitorName=urlName;
      window.__xmasUpdateWallName?.(urlName);
      window.__xmasUpdateGiftTag?.(urlName);
      trackEvent('name_submitted', {name:urlName});
      if(!userMuted)startMusic(0);
    }else{
      askVisitorDetails().then(({name, choice})=>{
        window.__xmasVisitorName=name;
        window.__xmasVisitorChoice=choice;
        window.__xmasUpdateWallName?.(name);
        window.__xmasUpdateGiftTag?.(name);
        trackEvent('name_submitted', {name, choice});
        if(!userMuted)startMusic(0);
      });
    }
  }
}
sync();
const keys=new Set();
addEventListener('keydown',e=>{
  if(document.getElementById('xmas-welcome'))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyL'&&!e.repeat)toggle();
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code);}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
let lookId=null,lastX=0,lastY=0,lookVelX=0,lookVelY=0;
canvas.onpointerdown=e=>{
  if(lookId!==null)return;
  canvas.focus();lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;lookVelX=0;lookVelY=0;canvas.setPointerCapture(lookId);
};
canvas.onpointermove=e=>{
  if(lookId!==e.pointerId)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  const sens=(handheld||innerWidth<=760)?.0068:.004;
  const dYaw=-dx*sens,dPitch=-dy*sens;
  camera.rotation.y+=dYaw;
  camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+dPitch,-1.45,1.45);
  lookVelX=dYaw*28;lookVelY=dPitch*28;
  lastX=e.clientX;lastY=e.clientY;
};
canvas.onlostpointercapture=e=>{if(e.pointerId===lookId)lookId=null;};
const stick=document.querySelector('#stick'),knob=stick.firstElementChild;
let stickId=null,originX=0,originY=0,stickX=0,stickY=0,walkX=0,walkY=0;
function steer(e){
  if(e.pointerId!==stickId)return;
  const x=e.clientX-originX,y=e.clientY-originY,extent=Math.max(30,Math.hypot(x,y));
  stickX=x/extent;stickY=-y/extent;
  knob.style.transform='translate('+stickX*30+'px,'+(-stickY*30)+'px)';
}
stick.onpointerdown=e=>{
  if(stickId!==null)return;
  const rect=stick.getBoundingClientRect();originX=rect.left+rect.width/2;originY=rect.top+rect.height/2;
  stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e);
};
function resetTouch(){stickId=null;stickX=stickY=walkX=walkY=0;knob.style.transform='';}
stick.onpointermove=steer;stick.onlostpointercapture=resetTouch;addEventListener('blur',resetTouch);
function open(x,z){
  if(yard?.isOutside())return yard.canWalk(x,z);
  const r=.13;
  return x>r&&x<bounds[0]-r&&z>-bounds[2]+r&&z<3-r&&!blockers.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);
}
let scale=Math.min(devicePixelRatio,handheld?1:1.25);
function resize(){
  gpu.setPixelRatio(scale);gpu.setSize(innerWidth,innerHeight,false);
  const aspect=innerWidth/Math.max(1,innerHeight);
  camera.aspect=aspect;
  // Widen vertical FOV on portrait phones so horizontal view isn't cramped
  camera.fov=aspect<1?Math.min(94,72+(1-aspect)*38):72;
  camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();
let prev=performance.now(),sample=prev,count=0;
function draw(now){
  const dt=Math.min((now-prev)/1000,.05);prev=now;
  if(room){
    snowMaterial.uniforms.time.value=now*.001;
    if(lookId===null&&(Math.abs(lookVelX)>.001||Math.abs(lookVelY)>.001)){
      camera.rotation.y+=lookVelX*dt;
      camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+lookVelY*dt,-1.45,1.45);
      lookVelX=T.MathUtils.damp(lookVelX,0,9.5,dt);
      lookVelY=T.MathUtils.damp(lookVelY,0,9.5,dt);
    }else if(lookId!==null){
      lookVelX=T.MathUtils.damp(lookVelX,0,14,dt);
      lookVelY=T.MathUtils.damp(lookVelY,0,14,dt);
    }
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
    camera.rotation.y+=axis('ArrowLeft','ArrowRight')*dt*1.6;
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+axis('ArrowUp','ArrowDown')*dt*1.6,-1.45,1.45);
    walkX=T.MathUtils.damp(walkX,stickX,18,dt);walkY=T.MathUtils.damp(walkY,stickY,18,dt);
    const f=axis('KeyW','KeyS')+walkY,s=axis('KeyD','KeyA')+walkX,step=dt*1.7/Math.max(1,Math.hypot(f,s));
    const yaw=camera.rotation.y,p=camera.position;
    const x=p.x+step*(s*Math.cos(yaw)-f*Math.sin(yaw)),z=p.z+step*(-s*Math.sin(yaw)-f*Math.cos(yaw));
    if(open(x,p.z))p.x=x;if(open(p.x,z))p.z=z;
    updateLights(now*.001);
    giftBox?.update(now*.001,dt);
    yard?.update(now*.001,dt);
  }
  gpu.render(world,camera);count++;
  if(now-sample>=1200){
    const fps=Math.round(1000*count/(now-sample));document.querySelector('output').textContent=fps+' fps';
    if(fps<(handheld?48:38)&&scale>.45&&document.visibilityState==='visible'){scale=Math.max(.45,scale*.8);resize();}
    count=0;sample=now;
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// Track time spent inside the room vs outside in the yard (in seconds)
let indoorSec=0,outdoorSec=0,lastSentIn=-1,lastSentOut=-1,ticks=0;
function flushTime(force=false){
  if(!room)return;
  if(!force&&indoorSec===lastSentIn&&outdoorSec===lastSentOut)return;
  lastSentIn=indoorSec;lastSentOut=outdoorSec;
  trackEvent('time_update',{indoorSeconds:indoorSec,outdoorSeconds:outdoorSec});
}
setInterval(()=>{
  if(!room||document.hidden||document.getElementById('xmas-welcome'))return;
  if(yard?.isOutside())outdoorSec++;
  else indoorSec++;
  if(++ticks%5===0)flushTime();
},1000);
addEventListener('visibilitychange',()=>{if(document.hidden)flushTime(true);});
addEventListener('pagehide',()=>flushTime(true));
