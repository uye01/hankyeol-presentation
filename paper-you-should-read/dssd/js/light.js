// Motion graphics use a 1600×900 coordinate space. The bottom 144 units
// belong to the DOM caption track. A cut interpolates only named visual objects.
const white='#f4f5f7',muted='#a7afbf',subtle='#758195',grid='#28303c',ink='#000000';
const aqua='#66f4db',purple='#b09bff',gold='#ffb967',blue='#72afff',red='#ff8268';
const palette=[aqua,gold,blue,red,purple,'#e4f28b'];
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(t,b));
const mix=(a,b,f)=>a+(b-a)*f;
const smooth=t=>t*t*(3-2*t);
const fix=(x,n=2)=>x.toFixed(n).replace('-','−');
const aligned=(s,n=2)=>String(s).padStart(n,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const surface=document.querySelector('#image');
const ctx=surface.getContext('2d',{alpha:false});
const face='Pretendard,Arial,sans-serif',serif='LMMath,Georgia,serif',mono='ui-monospace,"SFMono-Regular",Consolas,monospace';
const art={};
const srcs={robot:clipURL,qr:'assets/project-qr.svg',...Object.fromEntries(Object.keys(datasets).map(id=>[id,'assets/frames/'+id+'.webp']))};
const mediaReady=Promise.all([...Object.entries(srcs).map(([key,src])=>{
  const img=new Image();art[key]=img;img.src=src;
  return img.decode();
}),document.fonts.load('600 42px Pretendard'),document.fonts.load('40px LMMath')]);
const layers={};
let reveal=1;
let building,showing=new Map(),raf=0;
function put(key,params,paint,alpha=1,delay=0){
  if(building.has(key))throw Error('Duplicate visual '+key);
  building.set(key,{params,paint,alpha,delay});
}
function compose(cut,errorMode){
  building=new Map();
  const {scene,i,k}=cut;
  layers[scene.id](k,errorMode,scene);
  return building;
}
function paintFrame(nodes){
  ctx.setTransform(surface.width/1600,0,0,surface.height/900,0,0);
  ctx.fillStyle=ink;ctx.fillRect(0,0,1600,900);
  ctx.save();ctx.beginPath();ctx.rect(0,0,1600,756);ctx.clip();
  for(const obj of nodes.values()){
    if(obj.alpha<=.001) continue;
    ctx.save();ctx.globalAlpha=obj.alpha;
    if(obj.rise)ctx.translate(0,obj.rise);
    reveal=obj.reveal??1;
    obj.paint(...obj.params);
    ctx.restore();
  }
  ctx.restore();
}
function roll(target,ms=680,continuous=false){
  cancelAnimationFrame(raf);
  // Use one frame loop for both the transition and the resting cover.
  function hold(){
    showing=target;
    paintFrame(target);
    if(continuous&&!reduced.matches)raf=requestAnimationFrame(hold);
  }
  if(!showing.size||reduced.matches||!ms)return hold();
  const from=showing, start=performance.now();
  const leaving=[...from].filter(([id])=>!target.has(id));
  function step(now){
    const fraction=clamp((now-start)/ms);
    if(fraction>=1)return hold();
    const visible=new Map();
    for(const [key,a] of leaving){
      const t=smooth(clamp(fraction/.42));
      if(t<1)visible.set(key,{...a,alpha:a.alpha*(1-t),rise:(a.rise||0)-t*10});
    }
    for(const [key,b] of target){
      const a=from.get(key);
      const s=clamp((fraction-b.delay)/(1-b.delay));
      if(a&&a.params.length===b.params.length){
        const f=smooth(s);
        visible.set(key,{...b,params:b.params.map((v,j)=>mix(a.params[j],v,f)),alpha:mix(a.alpha,b.alpha,f),rise:(a.rise||0)*(1-f),reveal:mix(a.reveal??1,1,f)});
      }else{
        const f=smooth(clamp((s-.13)/.76));
        visible.set(key,{...b,alpha:f*b.alpha,rise:(1-f)*19,reveal:f});
      }
    }
    showing=visible;paintFrame(visible);
    raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
}
function textAt(value,x,y,size,color=white,weight=540,align='left',width=1500,font=face,space=0){
  ctx.font=weight+' '+size+'px '+font;
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.letterSpacing=space+'px';
  ctx.fillText(value,x,y,width);ctx.letterSpacing='0px';
}
function label(id,value,x,y,size,color=white,weight=590,align='left',width=1450,opacity=1,delay=0){
  put('type/'+id+'/'+value,[x,y,size,width],(xx,yy,ss,ww)=>{
    textAt(value,xx,yy,ss,color,weight,align,ww,face,ss>44?-ss*.035:-.3);
  },opacity,delay);
}
const mid=(id,value,x,y,size,color=white,width=1400,alpha=1,weight=610)=>label(id,value,x,y,size,color,weight,'center',width,alpha);
function tag(id,value,x,y,color=muted,align='left',size=20,alpha=1){
  put('tag/'+id+'/'+value,[x,y,size],(a,b,s)=>textAt(value.replace(/[a-z]+/g,s=>s.toUpperCase()),a,b,s,color,620,align,1500,face,s*.125),alpha);
}
function mathAt(str,x,y,size,color=white,align='center',max=1450){
  // Scripts and radicals take one flat argument. A standalone √ glyph has
  // no overbar and its baseline depends on the font's math layout engine.
  const parts=str.split(/([_^√]\{[^}]*\})/g).filter(Boolean).map(s=>{
    const small=s[1]==='{' && (s[0]==='_'||s[0]==='^');
    const root=s.startsWith('√{');
    const word=small||root?s.slice(2,-1):s;
    const h=small?size*.62:size;
    ctx.font=h+'px '+serif;
    return {word,h,root,w:ctx.measureText(word).width+(root?h:0),dy:small?(s[0]==='_'?.27:-.43)*size:0};
  });
  const width=parts.reduce((v,p)=>v+p.w,0);
  ctx.save();ctx.translate(x,y);ctx.scale(Math.min(1,max/width),1);
  let pos=align==='left'?0:align==='right'?-width:-width/2;
  for(const p of parts){
    if(p.root){
      // Draw the hook and the vinculum on one continuous path, in the
      // same coordinate system as the expression during zoom and motion.
      const h=p.h;
      ctx.save();
      ctx.font=h+'px '+serif;
      ctx.textBaseline='middle';
      const box=ctx.measureText(p.word);
      const top=-Math.max(.37*h,box.actualBoundingBoxAscent+.12*h);
      const bottom=Math.max(.29*h,box.actualBoundingBoxDescent+.06*h);
      const knee=bottom-.43*h;
      graph([[pos+.04*h,knee+.06*h],[pos+.15*h,knee],[pos+.33*h,bottom],
        [pos+.67*h,top],[pos+p.w-.02*h,top]],color,.045*h);
      ctx.restore();
    }
    textAt(p.word,pos+(p.root ? .76*p.h : 0),p.dy,p.h,color,400,'left',1800,serif);
    pos+=p.w;
  }
  ctx.restore();
}
function eq(id,word,x,y,size,color=white,max=1400,alpha=1,align='center'){
  put('math/'+id+'/'+word,[x,y,size,max],(a,b,h,m)=>mathAt(word,a,b,h,color,align,m),alpha);
}
function line(x,y,u,v,color=grid,w=2,dash=[]){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
}
function circle(x,y,r,col,fill=true,w=2){
  ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,tau);
  if(fill){ctx.fillStyle=col;ctx.fill();}else{ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();}
}
function glow(x,y,r,col){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function node(x,y,col,r=8){
  glow(x,y,r*3.7,col+'4a');circle(x,y,r+3,ink);circle(x,y,r,col);
}
function rect(x,y,w,h,color,stroke=0,r=0){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke();}
  else{ctx.fillStyle=color;ctx.fill();}
}
function rule(id,x,y,u,v,c=grid,weight=2,alpha=1){
  put('rule/'+id,[x,y,u,v,weight],(a,b,d,e,w)=>line(a,b,mix(a,d,reveal),mix(b,e,reveal),c,w),alpha);
}
function graph(pts,color,w=4,dash=[]){
  if(!pts.length)return;
  ctx.beginPath();ctx.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
  ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=w;
  ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
}
function midway(key,word,second,accent=aqua){
  mid(key,word,800,335,112,white,1440);
  mid(key+'2',second,800,475,112,accent,1440);
}
function seeded(seed){
  let n=seed;
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return (n+.5)/4294967296;};
}
function sprite(id,dataset,row,frame,x,y,size,opacity=1,zoom=1,focus=[.5,.5],delay=0){
  put('clip/'+id+'/'+dataset+'/'+row,[x,y,size,frame,zoom,...focus],(cx,cy,w,j,z,fx,fy)=>{
    const img=art[dataset], cell=img.width/datasets[dataset].frames.length,h=img.height/7;
    const crop=1/(z+.035*(1-reveal)),s=clamp(fx-crop/2,0,1-crop),t=clamp(fy-crop/2,0,1-crop);
    ctx.drawImage(img,(Math.round(j)+s)*cell+.5,(row+t)*h+.5,cell*crop-1,h*crop-1,cx-w/2,cy-w/2,w,w);
  },opacity,delay);
}
// Gaussian corruption for the six-frame pixel demonstration. Source and draws
// are deterministic for repeated seeking, including a second browser window.
const noiseArrays=new Map(),pixelSources=[];
function gauss(seed){
  if(noiseArrays.has(seed))return noiseArrays.get(seed);
  const rnd=seeded(seed);
  const values=Float32Array.from({length:67500},()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(tau*rnd()));
  noiseArrays.set(seed,values);return values;
}
function pixels(index){
  if(pixelSources[index])return pixelSources[index];
  const c=document.createElement('canvas');c.width=150;c.height=150;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(art.robot,index*150,0,150,150,0,0,150,150);
  return pixelSources[index]={c,g,original:g.getImageData(0,0,150,150).data,work:g.createImageData(150,150)};
}
function noisy(id,index,x,y,w,level,seed=41,alpha=1,zoom=1){
  put('photo/'+id+'/'+index+'/'+seed,[x,y,w,level,zoom],(cx,cy,size,t,z)=>{
    const {c,g,original,work}=pixels(index), field=gauss(seed);
    const a=Math.cos(t*Math.PI*.5),b=127.5*Math.sin(t*Math.PI*.5);
    for(let k=0,j=0;k<original.length;k+=4){
      for(let ch=0;ch<3;ch++)work.data[k+ch]=127.5+a*(original[k+ch]-127.5)+b*field[j++];
      work.data[k+3]=255;
    }
    g.putImageData(work,0,0);ctx.imageSmoothingEnabled=z<2;
    ctx.drawImage(c,75-75/z,75-75/z,150/z,150/z,cx-size/2,cy-size/2,size,size);
  },alpha);
}
