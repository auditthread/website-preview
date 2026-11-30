// Four opt-in hero studies on a shared design-space canvas. All times are phases of one loop.
const TAU = Math.PI * 2;
const { sin, cos, exp, pow, abs, sqrt, hypot, max, min } = Math;
const clamp = n => max(0, min(1, n));
const shades = [[24,67,75],[35,91,95],[57,126,124],[95,167,154],[149,207,184],[204,237,217]];
const palette = Array.from({length:256}, (_,i)=>{
  const v=i/255*(shades.length-1),k=min(shades.length-2,Math.floor(v));
  return 'rgb('+shades[k].map((x,j)=>Math.round(x+(shades[k+1][j]-x)*(v-k))).join(',')+')';
});
const ink = l => palette[Math.round(clamp(l)*255)];
function generator(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
function path(ctx,pts,close=false){
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
  if(close)ctx.closePath();
}
function stroke(ctx,pts,color,width){path(ctx,pts);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}

// Manta: a muscular leading edge initiates the beat; the thin trailing edge follows it.
function mantaPoint(s,v,p){
  const a=abs(s),tip=pow(a,1.38),wave=p-1.28*v*(1-a**4)-.56*a+.1*s;
  const x=267*(s-.105*sin(Math.PI*v)*sin(Math.PI*s));
  const front=-105+77*pow(a,.68)+38*pow(a,2.4)-12*exp(-s*s/.026);
  const rear=118-115*pow(a,.72)+7*a*a-14*sin(a*Math.PI);
  const y=front+(rear-front)*v;
  const z=(61*sin(wave)+14*sin(2*wave+.65)+6*s*cos(p))*tip
    +(17+10*sin(Math.PI*v))*exp(-s*s/.037)
    +20*sin(Math.PI*v)*(1-a)+7*sin(2.8*s+p)*v*(1-a);
  return [334+.98*x-.38*y,221+.20*x+.81*y-.94*z,z];
}
function manta(ctx,p){
  const rowCount=104, chordSteps=24, rows=[];
  for(let i=0;i<=rowCount;i++){
    const s=-1+2*i/rowCount, row=[];
    for(let j=0;j<=chordSteps;j++)row.push(mantaPoint(s,j/chordSteps,p));
    rows.push(row);
  }
  // The tail is a continuation of the centreline and moves with decreasing amplitude.
  const root=mantaPoint(0,1,p), tail=[];
  for(let i=0;i<=65;i++){
    const u=i/65;tail.push([root[0]-44*u-60*u*u+17*sin(3*u+p)*u,
      root[1]+102*u-12*u*u+13*(sin(3*u+p)-sin(p))*u]);
  }
  for(let i=0;i<tail.length-1;i++)stroke(ctx,[tail[i],tail[i+1]],ink(.48+.13*cos(p+.5)),2.5*(1-i/65)+.24);
  for(let i=0;i<rowCount;i++){
    const s=-1+2*(i+.5)/rowCount,a=abs(s),l=.34+.27*cos(3.7*s-.92+.56*sin(p))+.11*cos(p-2*s)+.14*exp(-((a-.24)**2)/.009);
    const gradient=ctx.createLinearGradient(...rows[i][0].slice(0,2),...rows[i][chordSteps].slice(0,2));
    gradient.addColorStop(0,ink(l*.5+.11));
    gradient.addColorStop(.42,ink(l*.40+.05));
    gradient.addColorStop(1,ink(l*.45+.04));
    path(ctx,rows[i].concat(rows[i+1].slice().reverse()),true);ctx.fillStyle=gradient;ctx.fill();
    const thread=ctx.createLinearGradient(...rows[i][0].slice(0,2),...rows[i][chordSteps].slice(0,2));
    thread.addColorStop(0,ink(l+.20));thread.addColorStop(.42,ink(l+.1+.12*sin(4*s+p)));thread.addColorStop(1,ink(l-.04));
    stroke(ctx,rows[i],thread,.82+.2*(1-a));
  }
  // Hairline ribs cross the long threads only near the wing margins.
  ctx.globalAlpha=.25;
  for(let j=2;j<chordSteps;j+=2){
    for(const side of [-1,1]){
      const k0=side<0?0:79, k1=side<0?25:rowCount;const line=[];
      for(let i=k0;i<=k1;i++)line.push(rows[i][j]);stroke(ctx,line,ink(.41),.45);
    }
  }
  ctx.globalAlpha=1;
  const lip=rows.map(row=>row[0]);stroke(ctx,lip,ink(.72),1.13);
  // Two delicate rolled cephalic fins identify the gliding animal without an illustrated face.
  for(const side of [-1,1]){
    const r=mantaPoint(side*.059,.025,p);ctx.beginPath();ctx.moveTo(r[0]-3,r[1]+5);
    ctx.bezierCurveTo(r[0]+4,r[1]-8,r[0]+14,r[1]-20,r[0]+16+2*sin(p),r[1]-26);
    ctx.bezierCurveTo(r[0]+15,r[1]-13,r[0]+6,r[1]-2,r[0]+2,r[1]+6);ctx.fillStyle=ink(.53);ctx.fill();
  }
}

// Lamellae: stagger the lengths of the secondary gills, which fork towards the rim.
function gillPoint(t,u,depth,p){
  const theta=-1.78+3.19*t;
  const fan=theta+(.10*sin(p+.3)+.065*cos(2*theta-p))*pow(u,1.6);
  const radius=(330+47*cos(theta-.2)+23*sin(2.45*theta+.9)+8*cos(5*theta))*u;
  const sx=166+24*t,sy=247+16*t;
  const ripple=sin(4.6*theta-p)*11+sin(8*theta+p)*3.3;
  const x=sx+radius*cos(fan)+.36*radius*sin(fan)+13*sin(Math.PI*u)*sin(theta);
  const y=sy+.53*radius*sin(fan)-.14*radius*cos(fan)-53*sin(Math.PI*u)*(.57+.43*cos(theta-.2));
  const drop=(12+21*(.5+.5*cos(theta+.8)))*max(0,sin(Math.PI*u))**.75;
  return [x-4.2*depth,y+ripple*u*u+depth*drop+8*cos(p-2*t)*u*u];
}
function gills(ctx,p){
  ctx.translate(59,19);ctx.scale(.88,.88);
  const count=150,steps=34;
  for(let i=0;i<count;i++){
    const t=i/(count-1),theta=-1.78+3.19*t;
    const start=i%4===0?0:i%2===0?.16+.04*sin(i*1.7):.42+.10*sin(i*1.21);
    const top=[],base=[];
    for(let k=0;k<=steps;k++){let u=start+(1-start)*k/steps;top.push(gillPoint(t,u,0,p));base.push(gillPoint(t,u,min(1,(u-start)/.13),p))}
    const lum=.20+.42*(.5+.5*cos(theta+.8))+.12*sin(3*theta-p)+.06*cos(6*theta+.45*p);
    const g=ctx.createLinearGradient(...top[0],...top[steps]);
    g.addColorStop(0,ink(lum*.40));g.addColorStop(.45,ink(lum*.62+.02));g.addColorStop(1,ink(lum*.49+.045));
    path(ctx,base.concat(top.slice().reverse()),true);ctx.fillStyle=g;ctx.fill();
    const rib=ctx.createLinearGradient(...top[0],...top[steps]);
    rib.addColorStop(0,ink(.22+lum*.24));rib.addColorStop(.49,ink(lum+.18));rib.addColorStop(.87,ink(lum+.23));rib.addColorStop(1,ink(lum+.10));
    stroke(ctx,top,rib,i%4===0?1.28:.84);
  }
}

// A seed fixes the flock's membership. Local shifts in direction ripple through it.
function flockMembers(){
  const rand=generator(470831),a=[];
  const normal=()=>sqrt(-2*Math.log(max(.0001,rand())))*cos(TAU*rand());
  for(let i=0;i<3350;i++){
    const u=(rand()+rand()*.25)/1.25,wide=max(-2.5,min(2.5,normal())),deep=max(-2.5,min(2.5,normal()));
    a.push({u,w:wide,z:deep,phase:rand()*TAU,speed:1+Math.floor(rand()*3),size:.45+rand()*.9});
  }
  return a.sort((a,b)=>a.z-b.z);
}
function murmuration(ctx,p,members){
  for(const a of members){
    const u=a.u+.030*sin(Math.PI*a.u)*sin(p+TAU*a.u+.48*a.phase),h=sin(Math.PI*u), phase=TAU*u,turn=phase*1.17+.67*sin(p)-.28*cos(p+phase);
    const breadth=6+44*pow(h,.85)*(.85+.27*cos(phase+p));
    const y0=225-73*sin(turn-.15)-41*sin(2*turn-.5)+23*sin(p+phase)*h;
    const twist=phase*1.12+.52*sin(p+u*2), w=a.w*cos(twist)-a.z*sin(twist);
    const z=a.w*sin(twist)+a.z*cos(twist);
    const x=62+535*u+11*a.w*h+14*z*sin(turn)*h+4*sin(a.phase+p)*h;
    const offset=y0+w*breadth+7*sin(a.phase+2*p)*h-222;
    const y=222+(abs(offset)<137?offset:Math.sign(offset)*(137+48*Math.tanh((abs(offset)-137)/48)));
    const sweep=(-.76*cos(turn-.15)-.76*cos(2*turn-.5))*.9+.22*z;
    const angle=Math.atan(sweep),wing=.53+.47*cos(p*a.speed*3+a.phase+5*u);
    const dx=cos(angle),dy=sin(angle),size=(1.15+.36*h+.2*z)*a.size;
    const span=size*(1.25+wing*.95), lift=size*(.32+.63*wing);
    const ax=-dx*span-dy*lift,ay=-dy*span+dx*lift,bx=dx*span-dy*.38*lift,by=dy*span+dx*.38*lift;
    const lit=.50+.15*z+.12*cos(turn-.7*p)+.16*wing;
    ctx.globalAlpha=clamp(.74+.095*z);
    ctx.beginPath();ctx.moveTo(x+ax,y+ay);ctx.quadraticCurveTo(x-.56*dx,y-.56*dy,x,y);
    ctx.quadraticCurveTo(x+.62*dx,y+.62*dy,x+bx,y+by);
    ctx.strokeStyle=ink(lit);ctx.lineWidth=.57+.20*a.size+.08*max(0,z);ctx.stroke();
  }
  ctx.globalAlpha=1;
}

function growMycelium(){
  const rand=generator(681723),nodes=[],cells=new Map(),points=[];
  const cell=32,key=(x,y)=>x+32*y;
  const nearby=(x,y,r,fn)=>{
    for(let j=Math.floor((y-r)/cell);j<=Math.floor((y+r)/cell);j++)
      for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++){
        const group=cells.get(key(i,j));if(group)for(const idx of group)fn(nodes[idx]);
      }
  };
  function add(x,y,parent,ux,uy){
    const n={x,y,parent,ux,uy,id:nodes.length,children:0,weight:1,dist:parent?parent.dist+hypot(x-parent.x,y-parent.y):0,
      phase:rand()*TAU,dx:0,dy:0,count:0};nodes.push(n);
    if(parent)parent.children++;
    const id=key(Math.floor(x/cell),Math.floor(y/cell));if(!cells.has(id))cells.set(id,[]);cells.get(id).push(n.id);
    return n;
  }
  // Irregular lobes reserve clear space between the colonies.
  for(let i=0;i<3300;i++){
    let x=49+rand()*564,y=41+rand()*352;
    const u=(x-329)/276,v=(y-218+.22*(x-328))/153,ang=Math.atan2(v,u);
    if(u*u+v*v>1+.17*sin(3*ang+.4)+.16*cos(5*ang-.8))continue;
    if(((x-323)/33)**2+((y-240)/27)**2<1||((x-452)/34)**2+((y-150)/22)**2<1)continue;
    points.push([x,y]);
  }
  let active=points;const start=add(71,294,null,1,-.3);
  let starter=start;
  for(let i=1;i<=5;i++)starter=add(start.x+i*4,start.y-i*.7,starter,1,-.2);
  for(let iter=0;iter<260&&active.length;iter++){
    const next=[];
    for(const pt of active){
      let best=null,bestDist=68**2;
      nearby(pt[0],pt[1],68,n=>{
        const dx=pt[0]-n.x,dy=pt[1]-n.y,d=dx*dx+dy*dy;
        if(d<bestDist){bestDist=d;best=n}
      });
      if(bestDist<34)continue;
      next.push(pt);if(!best)continue;
      const len=sqrt(bestDist);best.dx+=(pt[0]-best.x)/len;best.dy+=(pt[1]-best.y)/len;best.count++;
    }
    active=next;let extended=0;
    for(const n of nodes.slice()){
      if(!n.count)continue;
      const curl=.13*sin(n.x*.036+n.y*.019);
      let dx=n.dx/n.count+.39*n.ux-curl*n.uy,dy=n.dy/n.count+.39*n.uy+curl*n.ux;
      const l=hypot(dx,dy)||1;dx/=l;dy/=l;const nx=n.x+3.8*dx,ny=n.y+3.8*dy;
      let clear=true;nearby(nx,ny,2.6,o=>{if(hypot(o.x-nx,o.y-ny)<2.6)clear=false});
      if(clear){add(nx,ny,n,dx,dy);extended++}
      n.count=0;n.dx=0;n.dy=0;
    }
    if(!extended)break;
  }
  const links=[],hairs=[];
  for(let i=nodes.length-1;i>0;i--){const n=nodes[i];n.parent.weight+=n.weight}
  for(const n of nodes){
    if(!n.parent)continue;
    n.width=min(4.9,.48+.38*pow(n.weight,.355));
    if(n.children)continue;
    if(rand()<.84){
      let near=null,limit=37;
      nearby(n.x,n.y,39,o=>{const d=hypot(o.x-n.x,o.y-n.y);if(d<limit&&d>11&&abs(o.dist-n.dist)>18){near=o;limit=d}});
      if(near)links.push([n,near,rand()]);
    }
    for(let j=0;j<3;j++){const a=Math.atan2(n.uy,n.ux)+(rand()-.5)*1.7;hairs.push([n,a,4+rand()*10,rand()])}
  }
  return {nodes,links,hairs};
}
function mycelium(ctx,p,graph){
  const {nodes,links,hairs}=graph;
  const signal=d=>pow(.5+.5*cos(d/86-p),8);
  for(const [n,m,b] of links){
    const h=signal((n.dist+m.dist)*.5);ctx.beginPath();ctx.moveTo(n.x,n.y);
    ctx.quadraticCurveTo((n.x+m.x)*.5+9*(b-.5),(n.y+m.y)*.5+9,(m.x),(m.y));
    ctx.strokeStyle=ink(.22+.26*h+.1*b);ctx.lineWidth=.62;ctx.stroke()
  }
  for(const n of nodes){
    if(!n.parent)continue;const a=n.parent;
    const h=signal((n.dist+a.dist)*.5),value=.39+.18*min(1,n.weight/90)+.36*h+.065*cos(n.x*.026+n.y*.016);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(n.x,n.y);ctx.strokeStyle=ink(value);ctx.lineWidth=n.width;ctx.stroke();
  }
  for(const [n,a,l,b] of hairs){
    const h=signal(n.dist),len=l*(.7+.28*cos(p+n.phase)),x=n.x+cos(a)*len,y=n.y+sin(a)*len;
    ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.quadraticCurveTo(n.x+n.ux*l*.46,n.y+n.uy*l*.46,x,y);
    ctx.strokeStyle=ink(.19+.22*h+.14*b);ctx.lineWidth=.55;ctx.stroke();
  }
}

const variants = {
  manta:()=>manta,
  'gill-fan':()=>gills,
  murmuration:()=>{const birds=flockMembers();return (ctx,p)=>murmuration(ctx,p,birds)},
  mycelium:()=>{const graph=growMycelium();return (ctx,p)=>mycelium(ctx,p,graph)}
};

export function makeStudy(name){
  if(!Object.hasOwn(variants,name))return null;
  const draw=variants[name]();
  return function render(ctx,width,height,phase){
    ctx.clearRect(0,0,width,height);
    const scale=min(width/660,height/445);
    ctx.save();ctx.translate((width-660*scale)/2,(height-445*scale)/2);ctx.scale(scale,scale);
    ctx.lineCap='round';ctx.lineJoin='round';
    draw(ctx,phase);ctx.restore();
  };
}

export function mountStudy(name,host){
  const draw=makeStudy(name);
  if(!draw||!host)return;
  const original=host.querySelector('.thread-fold');if(!original)return;
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});
  const ctx=canvas.getContext('2d');if(!ctx)return;
  host.append(canvas);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cycle={manta:8400,'gill-fan':9600,murmuration:12000,mycelium:10800}[name];
  let seen=true,handle=0,last=null,elapsed=0,painted=-Infinity;
  function paint(){
    if(!canvas.width||!canvas.height)return;
    draw(ctx,canvas.width,canvas.height,TAU*(elapsed/cycle)+.58);
    original.style.display='none';
  }
  function frame(now){
    handle=0;if(!seen||document.hidden||reduced.matches){last=null;return}
    if(last!==null)elapsed=(elapsed+min(80,now-last))%cycle;last=now;
    if(now-painted>=1000/30-1){paint();painted=now}
    handle=requestAnimationFrame(frame)
  }
  function sync(){
    if(handle)cancelAnimationFrame(handle);handle=0;last=null;
    if(!seen||document.hidden)return;
    paint();if(!reduced.matches)handle=requestAnimationFrame(frame)
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    const density=min(devicePixelRatio||1,1.7,1450/w);
    canvas.width=max(1,Math.round(w*density));canvas.height=max(1,Math.round(h*density));paint()
  }
  const observer=new ResizeObserver(resize);observer.observe(host);
  const visibility=new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()});visibility.observe(host);
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  resize();sync();
}
