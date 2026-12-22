'use strict';
const S=POPUP_SPEC,T=THREE;
const renderer=new T.WebGLRenderer({canvas:document.getElementById('view'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color('#e6dfd0');
const camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.1,2500);
scene.add(new T.HemisphereLight(0xfff9ec,0x82968e,2));
const light=new T.DirectionalLight(0xffe6c1,2.8);light.position.set(-230,430,330);light.castShadow=true;
light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-400,right:400,top:400,bottom:-400,near:1,far:1000});light.shadow.bias=-.0003;scene.add(light);
const mats=new Map();
function material(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide}));return mats.get(color)}
function box(parent,w,h,d,color,x=0,y=0,z=0){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function segment(parent,a,b,color,r=.45){
  const direction=new T.Vector3().subVectors(b,a);
  const mesh=new T.Mesh(new T.CylinderGeometry(r,r,direction.length(),6),material(color));
  mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());parent.add(mesh);return mesh;
}
function line(parent,points,color){const geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));const l=new T.Line(geometry,new T.LineBasicMaterial({color}));parent.add(l);return l}
function updateLine(object,points){object.geometry.dispose();object.geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)))}
function texture(width,height,color,kind){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
  const c=canvas.getContext('2d');c.scale(1024/width,1024/height);c.fillStyle=color;c.fillRect(0,0,width,height);
  c.strokeStyle='#81583d';c.lineWidth=.25;
  for(let y=0;y<height;y+=8){c.beginPath();c.moveTo(0,y);c.lineTo(width,y);c.stroke();for(let x=(y%16?0:6);x<width;x+=12){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+8);c.stroke();}}
  c.fillStyle='#267b7b';c.fillRect(0,height*.22,width,8);c.fillRect(0,height*.85,width,5);
  for(let x=5;x<width;x+=10){c.save();c.translate(x,height*.22+4);c.rotate(Math.PI/4);c.fillStyle='#edd191';c.fillRect(-2,-2,4,4);c.restore();}
  if(kind!=='park')for(let x=14;x<width-5;x+=27){
    c.fillStyle='#f6dca5';c.fillRect(x-1,height*.36-1,12,25);
    c.fillStyle='#335c61';c.beginPath();c.moveTo(x,height*.36+22);c.lineTo(x,height*.36+6);c.arc(x+5,height*.36+6,5,Math.PI,0);c.lineTo(x+10,height*.36+22);c.fill();
    c.fillStyle='#d5aa64';c.fillRect(x+4.5,height*.36+3,1,18);
  }
  const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;return tx;
}
function panel(parent,points,color,hole,kind='wall'){
  const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
  if(hole)shape.holes.push(new T.Path(hole.map(p=>new T.Vector2(...p))));
  const geo=new T.ExtrudeGeometry(shape,{depth:.65,bevelEnabled:false});
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),minX=Math.min(...xs),w=Math.max(...xs)-minX,h=Math.max(...ys);
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-minX)/w,pos.getY(i)/h);
  const mat=new T.MeshStandardMaterial({map:texture(w,h,color,kind),roughness:1,side:T.DoubleSide});
  const obj=new T.Mesh(geo,mat);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);
  line(parent,[...points,points[0]].map(p=>[p[0],p[1],.8]),'#704b34');return obj;
}
box(scene,1700,8,1400,'#cfc2ac',0,-32,0);
const book=group(scene);box(book,414,5,316,'#225c60',0,-14,150);
box(book,414,17,7,'#19494e',0,-7,-4);
const leaves=[];
const pageCanvases=[];
function pageMaterial(wall){
  const c=document.createElement('canvas');c.width=1600;c.height=1200;
  const ctx=c.getContext('2d');ctx.fillStyle=wall?'#d9b786':'#e0cba3';ctx.fillRect(0,0,1600,1200);
  ctx.strokeStyle='#b8996b';ctx.lineWidth=2;
  for(let y=0;y<1200;y+=50)for(let x=0;x<1600;x+=65){ctx.strokeRect(x+(y%100?32:0),y,65,50);}
  ctx.strokeStyle='#2d7a78';ctx.lineWidth=18;ctx.strokeRect(27,27,1546,1146);
  ctx.strokeStyle='#efd49c';ctx.lineWidth=4;ctx.strokeRect(44,44,1512,1112);
  if(!wall){
    ctx.fillStyle='#849b6c';ctx.fillRect(65,400,280,610);ctx.fillRect(1255,400,280,610);
    ctx.fillStyle='#e8d2a4';ctx.fillRect(680,0,240,1200);
    ctx.strokeStyle='#ac946d';ctx.lineWidth=2;
    for(let y=0;y<1200;y+=34){ctx.beginPath();ctx.moveTo(680,y);ctx.lineTo(920,y);ctx.stroke();}
    for(let x=80;x<1520;x+=22)for(const y of [1060,1085]){
      ctx.fillStyle=x%3?'#a95d52':'#d5a047';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
    }
  }
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
  if(wall){
    const art=new Image();art.onload=()=>{
      ctx.drawImage(art,55,55,1490,650);
      ctx.fillStyle='#275f61';ctx.fillRect(55,710,1490,65);
      ctx.fillStyle='#f0d7a0';ctx.font='32px Tahoma';ctx.textAlign='center';ctx.direction='rtl';
      ctx.fillText('شهر اسرارآمیز اهرم‌ها',800,755);
      c.dataset.ready='true';
      tx.needsUpdate=true;
    };art.src=window.CITY_TEXTURE;
  }
  pageCanvases.push(c);return new T.MeshStandardMaterial({map:tx,roughness:1});
}
const wallMaterial=pageMaterial(true),floorMaterial=pageMaterial(false);
for(let i=0;i<6;i++){
  const root=group(book,0,-i*1.1,0);
  const leaf=box(root,400,300,.8,'#f4e3bf',0,150,0);
  leaf.material=[material('#f4e3bf'),material('#f4e3bf'),material('#f4e3bf'),material('#f4e3bf'),wallMaterial,floorMaterial];
  leaves.push(root);
}
const frontCover=group(book);
box(frontCover,414,316,3,'#225c60',0,152,-3);
box(frontCover,360,260,.4,'#c4944f',0,150,-5);
box(frontCover,354,254,.5,'#225c60',0,150,-5.3);
const rigs=[];
const debugObjects=[];
function rig(parent,{x=0,d,h,w,anchor,points,color,kind='wall',hole,roof=false}){
  const face=group(parent,x,0,d);panel(face,points,color,hole,kind);
  const braces=[];
  const locations=roof?[0]:[-w/2+12,w/2-12];
  for(const xx of locations){
    const brace=box(parent,roof?w:12,.65,d,roof?'#337c78':'#c6a575',x+xx,anchor,d/2);
    const tab=box(face,12,12,.2,'#83a0af',xx,anchor+6,-.6);
    debugObjects.push(tab);braces.push(brace);
  }
  const base=line(face,[[-w/2,0,1],[w/2,0,1]],'#2a8bbc');debugObjects.push(base);
  const record={face,braces,d,h,anchor,x,w,update(a){
    face.rotation.x=Math.PI/2-a;
    for(const brace of braces){brace.position.y=anchor*Math.sin(a);brace.position.z=d/2+anchor*Math.cos(a);}
  }};
  rigs.push(record);return record;
}
function houseShape(w,h){return [[-w/2,0],[-w/2,h-15],[-w/2+7,h-15],[-w/2+7,h],[w/2-7,h],[w/2-7,h-15],[w/2,h-15],[w/2,0]]}
const chapterObjects=[],mechanisms=[];
function marker(parent,x,y,color,label){
  box(parent,5,5,2,color,x,y,4);
  return {x,y,label};
}
function beam(parent,x,y,length,pivot,color='#995d3c'){
  const g=group(parent,x,y,3);
  box(g,length,8,1.4,color,length/2-pivot,0,0);
  marker(parent,x,y,'#287fad','T');
  return g;
}
for(let index=0;index<5;index++){
  const spec=S.chapters[index],root=group(book,0,1,0);
  chapterObjects.push(root);
  // Distinct lateral lanes keep the decorative linkages away from the working lever.
  for(const x of [-157,157]){
    rig(root,{x,d:25,h:105,w:58,anchor:85,points:houseShape(58,105),color:index%2?'#d7ad76':'#dabd8c',roof:true});
    rig(root,{x,d:145,h:38,w:58,anchor:16,points:[[-29,0],[-29,16],[-24,26],[-15,22],[-7,37],[5,30],[14,38],[24,28],[29,17],[29,0]],color:'#7a966b',kind:'park'});
  }
  const main=rig(root,{d:spec.setback,h:spec.height,w:spec.width,anchor:spec.anchor,points:spec.outline,color:spec.color,hole:spec.hole,kind:index===1?'park':'wall'});
  const f=main.face;
  // Printed paving and plant beds are fixed to the floor.
  for(let j=0;j<20;j++)box(root,35,.12,9,j%2?'#d4bb90':'#e5d1a5',0,-.8,90+j*10);
  for(const x of [-155,155])box(root,65,.1,70,'#a8b183',x,-.7,170);
  let action=()=>{};
  if(index===0){
    const door=group(f,0,140,1.5);
    box(door,118,139,1,'#986342',0,-69.5,0);
    for(let x=-54;x<60;x+=12)box(door,.5,137,.2,'#54392b',x,-69.5,.7);
    for(const y of [-20,-110])box(door,117,6,1,'#3f6b66',0,y,1);
    const lever=beam(f,0,178,200,100);
    marker(lever,85,0,'#ba5144','E');marker(lever,-85,0,'#d7a140','L');
    const weight=box(lever,7,9,2,'#d7a140',85,-7,0);
    const cord=line(f,[[0,0,3],[0,180,51],[-85,155,4],[-85,178,4]],'#364942');
    const guide=group(f,0,180,1);
    box(guide,8,.8,50,'#c7ac7d',0,0,25);
    line(guide,[[0,10,0],[0,0,50]],'#c7ac7d');
    action=(v,a)=>{
      const active=a>1.55?v:0;
      const tilt=-active*.4;
      lever.rotation.z=tilt;
      const end=[-85*Math.cos(tilt),178-85*Math.sin(tilt),4];
      const low=[-85,155,4],upper=[0,180,51];
      const takeup=Math.hypot(end[0]-low[0],end[1]-low[1])-23;
      const initial=Math.hypot(179,49.5);
      let lo=0,hi=.8;
      for(let j=0;j<40;j++){const b=(lo+hi)/2;const len=Math.hypot(40+139*Math.cos(b),49.5-139*Math.sin(b));if(len>initial-takeup)lo=b;else hi=b;}
      const beta=(lo+hi)/2;door.rotation.x=-beta;
      const endDoor=[0,140-139*Math.cos(beta),1.5+139*Math.sin(beta)];
      guide.rotation.x=a>1.55?0:-Math.PI/2;
      updateLine(cord,[endDoor,upper,low,end]);cord.visible=a>1.55;
      weight.visible=a>1.55;
      return 'تکیه‌گاه آبی میان وزنهٔ قرمز و نخ طلایی است. در با لولای بالایی حدود '+Math.round(beta*180/Math.PI)+' درجه باز می‌شود.';
    };
  } else if(index===1){
    const lever=beam(f,0,52,170,85);
    for(const x of [-70,70])box(lever,20,3,14,'#ce9e4c',x,5,0);
    const weights=[box(lever,8,7,2,'#d7a140',-60,-14,0),box(lever,8,7,2,'#d7a140',60,-14,0),box(lever,8,7,2,'#d7a140',-30,-22,0)];
    action=(v,a,c)=>{
      lever.rotation.z=(a>1.55?(v-.5)*.4:0);
      weights[0].position.x=c===0?-60:-30;
      weights.forEach((w,i)=>{w.visible=a>1.55&&(i<2||c===1);w.rotation.z=-lever.rotation.z});
      return c===0?'۶۰ × ۱ = ۶۰ × ۱؛ دو بار برابر در دو فاصلهٔ برابر.':'۳۰ × ۲ = ۶۰ × ۱؛ سمت کوتاه به دو برابر بار نیاز دارد.';
    };
  } else if(index===2){
    const bars=[];
    for(let k=0;k<3;k++){
      const p=k===0?75:15,eff=k===2?60:135,load=k===0?15:k===1?60:135;
      const g=beam(f,-75+p,35+k*43,150,p);
      marker(g,eff-p,0,'#ba5144','E');marker(g,load-p,0,'#d7a140','L');
      box(g,9,9,1.5,'#ddad4e',load-p,8,0);bars.push(g);
    }
    action=(v,a,c)=>{bars.forEach((g,k)=>g.rotation.z=a>1.55&&c===k?(k===0?-1:1)*v*.22:0);return ['دیلم؛ دست راست پایین، بار چپ بالا. بازوهای این نمونه برابرند.','بار بین محور و دست؛ مزیت ایده‌آل ۱۲۰ ÷ ۴۵ ≈ ۲٫۶۷.','دست بین محور و بار؛ مزیت ایده‌آل ۴۵ ÷ ۱۲۰ = ۰٫۳۷۵.'][c]};
  } else if(index===3){
    const pairs=[];
    for(let k=0;k<3;k++){
      const p=k===0?60:10,L=120,g=group(f,k===0?0:-50,35+k*45,3),arms=[];
      for(let side=0;side<2;side++){
        const arm=group(g,0,0,side*1.2);box(arm,L,5,1,k===0?'#99a5a4':'#9e7149',L/2-p,0,0);arms.push(arm);
        marker(arm,(k===0?15:k===1?105:60)-p,0,'#ba5144','E');marker(arm,(k===0?110:k===1?45:110)-p,0,'#d7a140','L');
      }
      marker(g,0,0,'#287fad','T');pairs.push(arms);
    }
    action=(v,a,c)=>{pairs.forEach((arms,k)=>arms.forEach((arm,j)=>arm.rotation.z=(j?1:-1)*(a>1.55&&k===c?.22*(1-v):0)));return ['قیچی؛ محور بین دسته و محل بریدن قرار دارد.','فندق‌شکن؛ اسفنج بین لولا و دست فشرده می‌شود.','موچین؛ انتهای چسبیده تکیه‌گاه، دست در وسط و نوک محل بار است.'][c]};
  } else {
    const lever=beam(f,0,80,180,90);
    const left=box(lever,8,10,2,'#d6a245',-60,-12,0),right=box(lever,8,10,2,'#d6a245',60,-12,0);
    const extras=[box(lever,8,7,2,'#d6a245',0,-23,0),box(lever,8,7,2,'#d6a245',0,-31,0)];
    action=(v,a,c)=>{
      const p=[90,60,120][c];
      lever.children[0].position.x=90-p;left.position.x=30-p;right.position.x=150-p;
      lever.rotation.z=a>1.55?(v-.5)*.35:0;
      left.visible=right.visible=a>1.55;
      extras.forEach(w=>{w.visible=a>1.55&&c!==0;w.position.x=c===1?30-p:150-p;w.rotation.z=-lever.rotation.z});
      return ['محور ۹۰؛ یک واشر در هر طرف تعادل دارد.','محور ۶۰؛ سه واشر چپ و یک واشر راست.','محور ۱۲۰؛ یک واشر چپ و سه واشر راست.'][c]+' تیر را پیش از افزودن بار تراز کن.';
    };
  }
  mechanisms.push(action);
}
let current=0,openAngle=Math.PI/2,effort=0,choice=0,yaw=.4,pitch=.65,distance=870,transition=null;
const opening=document.getElementById('opening'),actionInput=document.getElementById('action'),choiceInput=document.getElementById('choice');
function labels(){
  const data=S.chapters[current];document.getElementById('name').textContent=data.name;document.getElementById('lesson').textContent=data.lesson;
  choiceInput.replaceChildren(...data.choices.map((text,i)=>new Option(text,i)));choiceInput.value=String(choice);
  document.getElementById('choiceLabel').hidden=data.choices.length<2;
  document.getElementById('prev').disabled=current===0;document.getElementById('next').disabled=current===4;
}
function update(){
  for(let i=0;i<6;i++)leaves[i].rotation.x=Math.PI/2-(i<=current?openAngle:0);
  frontCover.rotation.x=Math.PI/2-openAngle;
  chapterObjects.forEach((g,i)=>g.visible=i===current);
  rigs.forEach(r=>r.update(openAngle));
  debugObjects.forEach(o=>o.visible=document.getElementById('engineering').checked);
  document.getElementById('result').textContent=mechanisms[current](effort,openAngle,choice);
  document.getElementById('angle').textContent=Math.round(openAngle*180/Math.PI)+'°';
  actionInput.disabled=openAngle<1.55;
}
function navigate(delta){
  if(transition)return;
  const next=Math.max(0,Math.min(4,current+delta));if(next===current)return;
  effort=0;actionInput.value=0;transition={start:performance.now(),from:openAngle,to:next,switched:false};
}
opening.oninput=()=>{transition=null;openAngle=Number(opening.value)*Math.PI/180;update()};
actionInput.oninput=()=>{effort=Number(actionInput.value);update()};
choiceInput.onchange=()=>{choice=Number(choiceInput.value);update()};
document.getElementById('engineering').onchange=update;
document.getElementById('prev').onclick=()=>navigate(-1);document.getElementById('next').onclick=()=>navigate(1);
let drag=null;
renderer.domElement.onpointerdown=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};
renderer.domElement.onpointerup=()=>drag=null;
renderer.domElement.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag[0])*.008;pitch=Math.max(.15,Math.min(1.35,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]}};
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();distance=Math.max(500,Math.min(1350,distance+e.deltaY*.4))},{passive:false});
function frame(now){
  requestAnimationFrame(frame);
  if(transition){
    const t=Math.min(1,(now-transition.start)/1800);
    if(t<.5)openAngle=transition.from*(1-2*t);
    else {if(!transition.switched){current=transition.to;choice=0;transition.switched=true;labels()}openAngle=(t-.5)*Math.PI;}
    if(t===1)transition=null;
    opening.value=openAngle*180/Math.PI;update();
  }
  camera.position.set(distance*Math.sin(yaw)*Math.cos(pitch),distance*Math.sin(pitch),120+distance*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(-40,80,130);
  renderer.render(scene,camera);
}
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};
labels();update();requestAnimationFrame(frame);
window.popupBook={scene,rigs,chapterObjects,leaves,navigate,pageCanvases,get current(){return current},setAngle(degrees){openAngle=degrees*Math.PI/180;opening.value=degrees;update()}};
