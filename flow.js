import './flow.css'
const {sin,cos,PI,exp,sqrt}=Math, tau=2*PI
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const scenes=[['Orbit weave','galaxy'],['Loss surface','loss'],['Clustering','learn/15/2'],['Swiss roll','learn/17/3'],['Sigmoid','learn/9/2']]
const colors=['#164ce7','#257aff','#23caff','#0edabc','#7651ec','#a789ff','#ff906c','#ffe1a5']
function pearl(color){
 const tile=document.createElement('canvas')
 tile.width=tile.height=40
 const c=tile.getContext('2d'),g=c.createRadialGradient(13,10,0,20,20,20)
 g.addColorStop(0,'#ffffff')
 g.addColorStop(.18,color)
 g.addColorStop(1,color)
 c.fillStyle=g;c.beginPath();c.arc(20,20,19,0,tau);c.fill()
 c.globalCompositeOperation='source-atop'
 const shade=c.createRadialGradient(15,11,3,17,16,24)
 shade.addColorStop(0,'#ffffff44');shade.addColorStop(.36,'#ffffff00');shade.addColorStop(.86,'#07124799');shade.addColorStop(1,'#97dfff44')
 c.fillStyle=shade;c.fillRect(0,0,40,40)
 return tile
}
const sprites=colors.map(pearl)
export function flow(canvas){
 const hero=canvas.parentElement,ctrl=hero.querySelector('.ctrl'),ctx=canvas.getContext('2d')
 hero.classList.add('flowHero')
 canvas.setAttribute('aria-label','Particle sculpture. Arrow keys change shape. Space scatters particles. Enter opens the topic.')
 ctrl.innerHTML='<button id="pause" class="round"></button><div class="flowSteps">'+scenes.map(([name])=>'<button aria-label="'+name+'"></button>').join('')+'</div><a class="flowTopic"></a>'
 const toggle=ctrl.firstElementChild,steps=[...ctrl.querySelectorAll('.flowSteps button')],link=ctrl.lastElementChild
 let scene=0,elapsed=0,time=0,playing=!motion.matches,shown=true,frame,last=0,w,h,scale,ptr=null,press=null,rotation=0,angle=0
 const count=innerWidth<740?1584:2880
 const dots=Array.from({length:count},(_,i)=>{
 const u=i/count,v=(i*.61803398875)%1,b=tau*v,z=2*((i*.41421356)%1)-1
 return {i,u,v,b,z,r:sqrt(1-z*z),size:.61+Math.random()*.65,dx:0,dy:0,vx:0,vy:0,x:0,y:0,d:0}
 })
 const buckets=Array.from({length:64},()=>[])
 function draw(now){
 frame=0
 if(!shown||document.hidden)return
 const dt=Math.min(.04,(now-last)/1000||.016);last=now
 if(playing){time+=dt;elapsed+=dt;if(elapsed>8&&!press)select(scene+1)}
 const ease=motion.matches||!playing?1:1-exp(-dt*(3.1+2.7*Math.min(1,elapsed)))
 angle+=(rotation-angle)*ease
 const yaw=.32*sin(time*.51)+angle,cy=cos(yaw),sy=sin(yaw),tilt=.18*cos(time*.6),ct=cos(tilt),st=sin(tilt)
 const midX=w/2,midY=h*.49
 ctx.clearRect(0,0,w,h)
 for(const list of buckets)list.length=0
 for(const p of dots){
 const {u,v,b,z,r,i}=p
 let x,y,d,pigment
 if(scene===0){
 // A trefoil with three moving streams wrapping its tubular spine.
 const a=tau*u+time*.19,k=3*a+time*.21,q=b+6*a,R=.64+.26*cos(k)+.125*cos(q)
 x=R*cos(2*a);y=R*sin(2*a)*.89;d=.38*sin(k)+.16*sin(q)
 pigment=[0,1,2,3,3,2,4,5,4,1,0,2][Math.floor(v*12)]
 }else if(scene===1){
 const a=2*u-1,s=2*v-1
 x=(a-.52*s)*.66;d=(s+.52*a)*.56;y=.48-.62*(a*a+s*s)+.26*s+.12*sin(a*5+time)*cos(s*4)
 pigment=y<-.15?5:y<.14?1:y<.35?2:3
 }else if(scene===2){
 const k=i%3,a=k*tau/3+time*.26,rad=.35*Math.cbrt((i*.73205)%1)
 x=.59*cos(a)+rad*r*cos(b);y=.54*sin(a)+rad*z;d=.32*cos(a*2)+rad*r*sin(b)
 pigment=[1,3,6][k]
 }else if(scene===3){
 const a=u*3.7*PI+time*.38,R=.12+.71*u
 x=R*cos(a)+.16*z;y=R*sin(a)*.88+.18*z;d=z*.7
 pigment=[4,5,1,2,3][Math.floor(u*5)]
 }else{
 const a=u*2-1
 x=.94*a+.12*z;y=-.62*Math.tanh(a*(3+1.4*sin(time)))+.14*z+.025*cos(b);d=z*.64
 pigment=a<0?1:3
 }
 const X=x*cy+d*sy,D=d*cy-x*sy,Y=y*ct-D*st
 p.x+=(X-p.x)*ease;p.y+=(Y-p.y)*ease;p.d+=(D*ct+y*st-p.d)*ease
 const perspective=1/(1-.16*p.d)
 p.sx=midX+scale*p.x*perspective;p.sy=midY+scale*p.y*perspective
 if(playing){
 const ax=p.sx+p.dx-(ptr?.x??-500),ay=p.sy+p.dy-(ptr?.y??-500),dist=Math.sqrt(ax*ax+ay*ay)
 const force=Math.max(0,scale*.31-dist)*135/(dist||1),drag=exp(-6.8*dt)
 p.vx=(p.vx+dt*(ax*force-30*p.dx))*drag
 p.vy=(p.vy+dt*(ay*force-30*p.dy))*drag
 p.dx+=p.vx*dt;p.dy+=p.vy*dt
 }
 p.radius=scale*(count<2000?.021:.016)*p.size*perspective
 if(p.color===undefined||!playing||elapsed>.85*v)p.color=pigment
 buckets[Math.max(0,Math.min(63,32+Math.floor(30*p.d)))].push(p)
 }
 for(let j=0;j<64;j++){
 ctx.globalAlpha=Math.min(1,.53+j*.014)
 for(const p of buckets[j]){
 const R=p.radius
 ctx.drawImage(sprites[p.color],p.sx+p.dx-R,p.sy+p.dy-R,2*R,2*R)
 }}
 ctx.globalAlpha=1
 if(playing)wake()
 }
 function wake(){if(!frame&&shown&&!document.hidden)frame=requestAnimationFrame(draw)}
 function select(n){
 scene=(n+scenes.length)%scenes.length;elapsed=0
 steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===scene)))
 link.textContent=scenes[scene][0]+' →';link.href='#'+scenes[scene][1]
 if(!playing){for(const p of dots)p.dx=p.dy=p.vx=p.vy=0;wake()}
 }
 function control(){
 toggle.innerHTML=playing?'<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>':'<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1l9 5-9 5z"/></svg>' ;toggle.setAttribute('aria-label',playing?'Pause animation':'Play animation')
 if(!playing){ptr=null;cancelAnimationFrame(frame);frame=0;return}
 wake()
 }
 function scatter(x,y){
 if(!playing)return
 for(const p of dots){
 const a=Math.atan2(p.sy-y,p.sx-x)+p.z*.5,power=scale*(2+Math.random()*5)
 p.vx+=cos(a)*power;p.vy+=sin(a)*power
 }}
 const local=e=>{const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
 canvas.onpointerdown=e=>{press=local(e);canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{const a=local(e);if(press){rotation+=(a.x-press.x)/scale;press.moved=press.moved||Math.abs(a.x-press.x)>1;press.x=a.x;wake()}ptr=a}
 canvas.onpointerup=e=>{const a=local(e);if(press&&!press.moved)scatter(a.x,a.y);press=ptr=null}
 canvas.onpointercancel=()=>press=ptr=null
 canvas.onpointerleave=()=>ptr=null
 canvas.onkeydown=e=>{if(e.key==='Enter')link.click();else if(e.key===' ')scatter(w/2,h/2);else if(e.key.startsWith('Arrow'))select(scene+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1));else return;e.preventDefault()}
 steps.forEach((el,i)=>el.onclick=()=>select(i))
 toggle.onclick=()=>{playing=!playing;control()}
 const resize=new ResizeObserver(()=>{
 w=canvas.clientWidth;h=canvas.clientHeight;scale=Math.min(w*.445,h*.45)
 const ratio=Math.min(devicePixelRatio,1.75)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
 wake()
 })
 const visible=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;wake()})
 const preference=()=>{playing=!motion.matches;control()}
 resize.observe(canvas);visible.observe(canvas)
 motion.addEventListener('change',preference);document.addEventListener('visibilitychange',wake)
 w=canvas.clientWidth;h=canvas.clientHeight;scale=Math.min(w*.445,h*.45)
 select(0);control()
 return ()=>{resize.disconnect();visible.disconnect();cancelAnimationFrame(frame);motion.removeEventListener('change',preference);document.removeEventListener('visibilitychange',wake)}
}

// Small illustrative previews. Full simulations remain in their chapter routes.
function preview(canvas,id,t){
 const c=canvas.getContext('2d')
 c.setTransform(2,0,0,2,160,84);c.clearRect(-80,-42,160,84)
 const point=(x,y,k=1,r=2.8)=>c.drawImage(sprites[k],x-r,y-r,r*2,r*2)
 function edge(x,y,a,b,k=1){
 c.strokeStyle=colors[k]+'99';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 const wave=.5+.5*sin(t),spin=t*.58
 if(id===0||id===1){
 const u=cos(spin),v=sin(spin)
 for(let j=-3;j<=3;j++){edge(-48,j*10,48,j*10);edge(j*15,-30,j*15,30)}
 for(let j=0;j<2;j++){
 const x=j?-40*v:46*u,y=j?26*u:27*v
 edge(0,0,x,y,j?4:3);point(x,y,j?4:3,5)}
 }else if([2,6,8,9,11].includes(id)){
 const fn=x=>id===9?-26*Math.tanh(x*(.02+.06*wave)):id===8?-x*(.13+.32*wave):id===11?22-46*exp(-(((x-23*sin(t))/23)**2)):23-x*x/72
 for(let j=-56;j<=56;j+=4){point(j,fn(j),j<0?4:3,2.3);if(id===8)point(j,-.34*j+9*sin(7*j),1,1.8)}
 let x=49*cos(t)
 if(id===2)edge(x-18,fn(x)+x/2,x+18,fn(x)-x/2,6)
 point(x,fn(x),6,5)
 }else if([3,4,5,7].includes(id)){
 for(let i=-6;i<=6;i++){
 const h=1+Math.floor(6*exp(-(((i-2*sin(t))/(id===4?1.6+wave:3))**2)))
 for(let j=0;j<h;j++)point(i*9,24-j*8,id===5?(i>0?4:3):i%3?1:3,3.6)}
 }else if([13,14,19].includes(id)){
 const layers=id===19?[3,5,4,2]:[1,2,4,8]
 layers.forEach((n,j)=>{for(let k=0;k<n;k++){
 const x=-52+35*j,y=64*((k+.5)/n-.5)
 if(j)for(let h=0;h<layers[j-1];h++){
 if(id!==19&&h!==Math.floor(k/2))continue
 const a=64*((h+.5)/layers[j-1]-.5)
 edge(x-35,a,x,y,id===14?k%2?4:1:1)
 const f=(t*1.1+3-j)%3
 if(f<1)point(x-35+35*f,a+(y-a)*f,3,2.4)
 }
 point(x,y,j===3?3:4,3.6)
 }})
 }else if(id===18){
 for(let i=0;i<34;i++)point(21*cos(i*tau/34),28*sin(i*tau/34),1,2)
 point(8,-6,3,3);point(-8,-6,3,3)
 for(let i=-5;i<=5;i++)point(i*2,12-i*i*.17,4,1.8)
 edge(-40,31*sin(t),40,31*sin(t),6)
 }else if(id===20){
 for(let i=0;i<9;i++)for(let j=0;j<5;j++)point(i*12-48,j*12-24,i===8&&j===4?3:1,2.2)
 const f=t*3%12;point(-48+Math.min(f,8)*12,-24+Math.max(0,f-8)*12,6,5)
 }else{
 for(let i=0;i<87;i++){
 const a=i*2.4,r=sqrt(i)*2.1,g=i%3,x=cos(a)*r,y=sin(a)*r
 if(id===17)point(cos(a*.053+spin)*r*1.6+i%5*7-14,sin(a*.053+spin)*r*1.35,i%2?3:4,2.5)
 else if(id===16)point(x*2.8,-x+wave*y,1,2.4)
 else if(id===12)point(x+(i%2?1:-1)*(22+wave*12),y*1.45,i%2?4:3)
 else if(id===10){const u=3*x,v=1.7*y;if((u-28*sin(t))**2+v*v<180)edge(u,v,28*sin(t),0,6);point(u,v,i%2?1:3,2.2)}
 else point(x+(g-1)*(22+wave*18),y+(g===1?-13:12),[1,3,5][g])
 }
 if(id===10)point(28*sin(t),0,6,5)
 if(id===12)edge(0,-32,0,32,6)
 if(id===16)edge(-65,23,65,-23,6)
 }
}
export function galleryMotion(root){
 let frame=0,paused=motion.matches,clock=0,last=0
 const visible=new Set(),button=document.createElement('button')
 button.className='previewToggle'
 root.before(button)
 const tick=now=>{
 frame=0
 if(!root.isConnected||document.hidden||!visible.size)return
 if(!paused)clock+=Math.min(.08,(now-last)/1000)
 last=now
 for(const el of visible)preview(el,+el.dataset.topic,clock+(+el.dataset.topic)*.4)
 if(!paused)wake()
 }
 function wake(){if(!frame)frame=requestAnimationFrame(tick)}
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&root.contains(e.target))visible.add(e.target);else visible.delete(e.target);wake()})
 function reset(){io.disconnect();visible.clear();root.querySelectorAll('canvas').forEach(c=>io.observe(c))}
 const changes=new MutationObserver(reset);changes.observe(root,{childList:true})
 function update(){button.textContent=paused?'Play previews':'Pause previews';wake()}
 const pref=()=>{paused=motion.matches;update()}
 button.onclick=()=>{paused=!paused;update()}
 motion.addEventListener('change',pref);document.addEventListener('visibilitychange',wake)
 reset();update()
 return ()=>{changes.disconnect();io.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',wake);motion.removeEventListener('change',pref)}
}
