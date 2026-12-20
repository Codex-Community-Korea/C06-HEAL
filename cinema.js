// A single pitch-side tracking shot. Units are metres.
function cinema(color,q,done,{w,d,l,mood}){
 $('#toast').classList.remove('on')
 const film=document.createElement('div')
 film.className='film'
 film.innerHTML=`<div class="filmBar"><div class="row"><div>${kicker('MATCHDAY　/　Q'+q)}<h2>${me().name} · ${q}분기 · ${w}승 ${d}무 ${l}패</h2></div>${btn('건너뛰기 '+icon('arrow'),'','skip')}</div></div><progress max="6000" value="0"></progress>`
 document.body.append(film)
 app.inert=true
 let view,ended=false,frame,start
 const finish=()=>{
  if(ended)return
  ended=true;cancelAnimationFrame(frame);clearTimeout(timeout)
  view?.dispose();film.remove();app.inert=false;document.removeEventListener('keydown',skip);done()
 }
 const skip=e=>{if(e.key==='Escape')finish()}
 const timeout=setTimeout(finish,6500)
 film.querySelector('button').onclick=finish
 document.addEventListener('keydown',skip)
 try{
  view=stadium(color,mood)
  film.prepend(view.canvas)
 }catch(e){
  console.warn('3D 경기장 대신 정지 화면 사용',e)
  film.insertAdjacentHTML('afterbegin','<div class="fallback"></div>')
 }
 tone(1400,.32)
 const bar=film.querySelector('progress')
 function tick(time){
  start??=time
  const ms=time-start
  if(ms>=6000)return finish()
  bar.value=ms
  view?.draw(ms/1000)
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function stadium(color,mood){
 const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(54,innerWidth/innerHeight,.035,240)
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(.75,448/Math.max(innerWidth,innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false)
 scene.background=new T.Color(0x172c4a)
 scene.fog=new T.FogExp2(0x536881,.0057)
 const sun=new T.DirectionalLight(0xffead5,2.1)
 sun.position.set(5,10,-5);scene.add(sun,new T.HemisphereLight(0xd5ebff,0xb3bfc3,1.75))
 const rim=new T.DirectionalLight(0x9dcaff,2)
 rim.position.set(-3,4,6);scene.add(rim)
 const box=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,12,9),rod=new T.CylinderGeometry(.5,.5,1,9)
 const mats=new Map()
 function material(c){
  if(c.isMaterial)return c
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}))
  return mats.get(c)
 }
 function part(parent,shape,c,x,y,z,w,h,d){
  const o=new T.Mesh(shape,material(c))
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function node(parent,x=0,y=0,z=0){
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
 }
 const white=0xf2f4f1,navy=0x121c2d,black=0x0c1019
 function line(x,z,w,d){part(scene,box,white,x,.009,z,w,.012,d)}
 part(scene,box,0x144c31,0,-.205,0,142,.32,100)
 for(let i=0;i<18;i++)part(scene,box,i%2?0x267742:0x2d8549,(i-8.5)*6,-.05,0,6,.1,69)
 line(0,0,.14,68)
 for(let sign of [-1,1]){
  line(0,34*sign,105,.13);line(52.5*sign,0,.14,68)
  line(36*sign,0,.12,40)
  for(let side of [-1,1]){
   line(44.25*sign,20*side,16.5,.12)
   part(scene,box,white,52.5*sign,1.22,3.66*side,.13,2.44,.13)
  }
  part(scene,box,white,52.5*sign,2.44,0,.13,.13,7.45)
 }
 const circle=part(scene,new T.RingGeometry(9.08,9.22,72),white,0,.02,0,1,1,1)
 circle.rotation.x=-Math.PI/2
 // Thousands of fans painted onto inclined stands, with club-coloured scarves and flags.
 function texture(w,h,paint){
  const image=document.createElement('canvas')
  image.width=w;image.height=h;paint(image.getContext('2d'))
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace
  return map
 }
 const fans=texture(2048,512,c=>{
  c.fillStyle='#0c1725';c.fillRect(0,0,2048,512)
  for(let y=0;y<512;y+=16){
   for(let x=0;x<2048;x+=10){
    const a=x+Math.random()*4,b=y+Math.random()*6
    c.fillStyle=pick([color,color,'#ebeee8','#414d58','#172135','#152031','#385173'])
    c.fillRect(a,b+4,8,11);c.fillStyle=pick(['#c89568','#81604c','#e4b28d','#312727'])
    c.fillRect(a+2,b,4,5)
    if(Math.random()<.12){c.fillStyle=Math.random()<.7?color:'white';c.fillRect(a-4,b-3,17,3)}
   }
  }
  for(let i=110;i<2048;i+=260){c.fillStyle='#424959';c.fillRect(i,0,22,512)}
 })
 const crowd=new T.MeshBasicMaterial({map:fans,side:T.DoubleSide})
 const board=new T.MeshBasicMaterial({map:texture(2048,48,c=>{
  c.fillStyle='#0a1120';c.fillRect(0,0,2048,48);c.font='italic 30px Anton';c.textBaseline='middle'
  for(let i=0;i<10;i++){c.fillStyle=i%2?color:'#fff';c.fillText('FINAL WHISTLE',i*204+16,24)}
 })})
 const glow=texture(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#ffffffee');grad.addColorStop(.22,'#c8e4ff70');grad.addColorStop(1,'#b6ddff00')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 const light=new T.MeshBasicMaterial({color:0xffffff}),halo=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const plane=new T.PlaneGeometry()
 for(let i=0;i<4;i++){
  const side=node(scene);side.rotation.y=i*Math.PI/2
  const z=i%2?-63:-44,w=i%2?96:130
  for(let j=0;j<2;j++){
   const h=j*13
   part(side,plane,crowd,0,7+h,z-7-j*12,w+j*24,18,1).rotation.x=-.84
   part(side,box,navy,0,h+1,z-12*j,w+j*24,2,1)
   part(side,box,color,0,h+1.5,z-12*j+.6,w+j*24,.7,.2)
  }
  part(side,plane,board,0,.84,z+3,w,1.55,1)
  part(side,box,0x182235,0,28,z-8,w+34,.8,31)
  for(let k=-5;k<=5;k++){
   part(side,box,0x4b5663,k*w/11,27,z-8,.4,1,31)
   for(let n=0;n<5;n++)part(side,box,light,k*w/11+(n-2)*1.3,26.4,z+7,1.08,.86,.35)
   const flare=new T.Sprite(halo);flare.position.set(k*w/11,26.4,z+8);flare.scale.set(19,12,1);side.add(flare)
  }
 }
 const bench=node(scene,0,0,39)
 part(bench,box,navy,0,1.2,1,15,2.4,.12)
 part(bench,box,color,0,2.42,.2,15,.12,2.1)
 for(let i=-7;i<=7;i++){
  part(bench,box,navy,i,.65,0,.82,.2,.8)
  part(bench,box,color,i,1.02,.33,.82,.88,.22)
 }
 const shadow=new T.MeshBasicMaterial({color:0x020b14,transparent:true,opacity:.35})
 function person(kit,coach=false){
  const root=node(scene),body=node(root,0,.91,0)
  const skin=coach?0xc88c68:pick([0xcc916c,0x89513a,0xf1b687])
  part(root,orb,shadow,0,.022,0,.74,.012,.39)
  part(body,rod,kit,0,.286,0,.426,.572,.257)
  part(body,orb,kit,0,.52,0,.53,.19,.27)
  part(body,orb,navy,0,.012,0,.38,.24,.26)
  part(body,rod,skin,0,.635,0,.135,.19,.13)
  const head=node(body,0,.79,-.018)
  part(head,orb,skin,0,0,0,.234,.303,.248)
  part(head,orb,black,0,.079,.018,.25,.195,.262)
  if(coach){
   part(head,orb,black,0,.115,-.023,.255,.13,.25).rotation.z=.15
   part(head,orb,0x502f26,0,-.083,-.019,.194,.128,.19)
   part(head,orb,skin,0,-.04,-.044,.202,.163,.178)
   part(head,orb,skin,0,-.012,-.121,.039,.067,.055)
   part(head,box,0x572c26,0,-.074,-.13,.067,.015,.01)
   part(body,rod,black,0,.59,0,.29,.113,.23)
   part(body,box,0x596770,0,.29,-.131,.009,.545,.008)
   part(body,box,color,-.115,.43,-.115,.052,.056,.016)
   for(const s of [-1,1]){
    part(head,box,black,s*.048,.018,-.113,.028,.014,.013)
    part(head,box,black,s*.05,.045,-.112,.057,.012,.011).rotation.z=.16*s
    part(head,orb,skin,s*.113,-.008,.005,.035,.074,.036)
    part(body,box,color,s*.048,.412,-.148,.018,.36,.01).rotation.z=s*.22
   }
   part(body,box,white,0,.18,-.159,.105,.14,.009)
   part(body,box,color,0,.211,-.165,.09,.05,.009)
  }
  const limbs=[-1,1].map(s=>{
   const hip=node(body,s*.102,0,0),knee=node(hip,0,-.432,0)
   part(hip,rod,navy,0,-.159,0,.186,.34,.186)
   part(hip,rod,coach?navy:skin,0,-.367,0,.139,.18,.137)
   part(knee,rod,coach?navy:kit,0,-.19,0,.126,.412,.126)
   part(knee,orb,black,0,-.407,-.05,.137,.123,.28)
   const arm=node(body,s*.218,.51,0),elbow=node(arm,0,-.305,0)
   part(arm,orb,kit,0,-.02,0,.161,.182,.158)
   part(arm,rod,kit,0,-.16,0,.144,.3,.144)
   part(elbow,orb,coach?kit:skin,0,0,0,.132,.131,.134)
   part(elbow,rod,coach?kit:skin,0,-.129,0,.116,.265,.119)
   part(elbow,orb,skin,0,-.314,0,.091,.163,.114)
   if(coach&&s===1)part(elbow,orb,skin,0,-.415,-.022,.031,.122,.035)
   return {hip,knee,arm,elbow,s}
  })
  return {root,body,head,limbs}
 }
 const boss=person(navy,true)
 boss.root.position.set(0,0,36)
 const runners=Array.from({length:12},(_,i)=>person(i%2?0xeef0ef:color))
 const ball=part(scene,orb,white,0,.125,0,.234,.234,.234)
 function ease(a,b,t){const p=clamp((t-a)/(b-a),0,1);return p*p*(3-2*p)}
 function draw(t){
  const swing=ease(1.95,4.1,t),point=ease(3.25,4.05,t)
  runners.forEach(({root,body,limbs},i)=>{
   const x=-6+t*3.35+(i%4)*5-(i?6:0),z=23-Math.floor(i/4)*10-(i%2)*4+Math.sin(t+i)
   root.position.set(x,0,z);root.rotation.y=-Math.PI/2
   body.rotation.x=-.13;body.position.y=.87+Math.abs(Math.sin(10*t+i))*.07
   for(const l of limbs){
    const stride=Math.sin(10*t+i)*l.s
    l.hip.rotation.x=.68*stride+.18;l.knee.rotation.x=-.54+.37*stride
    l.arm.rotation.x=-.62*stride-.49;l.elbow.rotation.x=1.16
   }
  })
  ball.position.set(-5+t*3.35+.32*Math.sin(t*8),.12+.12*Math.abs(Math.sin(t*10)),23+Math.sin(t))
  boss.root.visible=t>2.1
  boss.body.rotation.y=-.32;boss.head.rotation.y=.23*Math.sin(t*2.4)
  boss.body.rotation.x=-.05-.055*point
  for(const l of boss.limbs){
   l.hip.rotation.z=.13*l.s
   const raise=l.s>0?point:.38*point
   l.arm.rotation.z=l.s*(.16+.15*point)
   l.arm.rotation.x=.1+raise*(1.36+.17*Math.sin(t*7))
   l.elbow.rotation.x=.32+raise*(l.s>0?-.09:1.3)
  }
  // Blend from the sideline shot into the manager's reaction.
  const react=ease(2.6,3.6,t),beat=Math.sin(8*t)
  if(mood==='win'){
   boss.body.position.y=.89+react*.13*Math.max(0,beat)
   boss.head.rotation.x=-.16*react
   for(const l of boss.limbs){
    l.arm.rotation.z=l.s*(.16+react*2.35)
    l.arm.rotation.x=.25*react
    l.elbow.rotation.x=.28+react*(.68+.4*beat)
   }
  }else if(mood==='loss'){
   boss.head.rotation.x=-.52*react
   boss.head.rotation.y=.26*react*Math.sin(4*t)
   boss.body.rotation.x=-.05-.32*react
   for(const l of boss.limbs){
    l.arm.rotation.x=.36*react
    l.arm.rotation.z=.12*l.s
    l.elbow.rotation.x=.12
   }
  }else{
   boss.head.rotation.y=.4*Math.sin(t*3)
   for(const l of boss.limbs){
    l.arm.rotation.z=l.s*(.16+.85*react)
    l.arm.rotation.x=.54*react
    l.elbow.rotation.x=.3+react*(1+.22*beat)
   }
  }
  const angle=swing*1.22-.24*ease(4.1,6,t)
  const dist=3.25*ease(1.95,3.3,t)-.74*ease(4.2,6,t)
  cam.position.set(Math.sin(angle)*dist+.04*Math.sin(t*3),1.65+.34*Math.sin(swing*Math.PI)-.39*swing,35.65-Math.cos(angle)*dist)
  const pivot=ease(1.95,3.55,t)
  cam.lookAt((-4.4+t*3.35)*(1-pivot),1.47-.2*swing,17+18.86*pivot)
  cam.fov=57-22*swing+Math.max(0,1-cam.aspect)*22
  cam.updateProjectionMatrix()
  renderer.render(scene,cam)
 }
 function dispose(){
  const resources=new Set()
  scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material)})
  for(const item of resources)item.dispose()
  for(const map of [fans,glow,board.map])map.dispose()
  renderer.dispose();renderer.forceContextLoss()
 }
 return {canvas:renderer.domElement,draw,dispose}
}
