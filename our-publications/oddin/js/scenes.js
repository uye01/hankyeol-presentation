// One visual state per cue. Photos are original evaluation outputs or references.
// The four glowing slots form a recurring schematic, not decoded latent images.
let artOffset=0;
const motionTime=(c,changed)=>c.scene.id==='vbvr'&&c.k===3?1660:c.scene.id==='draw'&&c.k===1?1510:
  c.scene.id==='attention'&&c.k===3?1820:changed?930:800;

function photo(name,x,y,size,opacity=1,delay=0,key=name){
  put('photo/'+key,[x,y,size],(u,v,w)=>{
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(art[name],u-w/2,v-w/2,w,w);
  },opacity,delay);
}
// Render the title area from page 1 at its original aspect ratio. Only the
// arXiv label links out, so clicking a paper still advances the presentation.
const paperRefs={
  '#model':  {asset:'paperTransfusion',title:'Transfusion',id:'2408.11039',credit:'Zhou et al.  ·  2024',width:842,y:606},
  '#model/2':{asset:'paperSenseNova',title:'SenseNova-U1.5',id:'2609.11929',credit:'Diao et al.  ·  2026',width:874,y:526},
  '#vbvr/2': {asset:'paperVBVR',title:'VBVR-Pro',id:'2608.26105',credit:'Xu et al.  ·  2026',width:904,y:647}
};
function paperPlate(hash){
  const {asset,id,credit,width,y}=paperRefs[hash],img=art[asset];
  const x=1506-width,h=width*img.naturalHeight/img.naturalWidth;
  // The correspondence line follows the affiliations without a bottom margin.
  const pad=asset==='paperVBVR'?29:0;
  put('paper/'+asset,[],()=>{
    const top=y-46-h-pad;
    ctx.imageSmoothingQuality='high';
    if(pad)rect(x,top+h-2,width,pad+2,'#fff');
    ctx.drawImage(img,x,top,width,h);
    textAt(credit,x,y,26,muted,510);
    textAt('arXiv:'+id,1464,y,26,aqua,540,'right');
    graph([[1480,y+9],[1500,y-11],[1484,y-11]],aqua,2.8);
    line(1500,y-11,1500,y+5,aqua,2.8);
  },1,.12);
}
function arrow(key,x,y,end,color=muted,alpha=1){
  put('arrow/'+key,[x,y,end],(u,v,w)=>{
    w=mix(u,w,reveal);
    line(u,v,w,v,color,2.8);
    graph([[w-10,v-8],[w,v],[w-10,v+8]],color,2.8);
  },alpha);
}
function overline(t,color=aqua){tag('section',t,94,83,color,'left',21);}
function headline(t){label('headline',t,90,158,63,white,680);}
function slots(x,y,side){
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*side*1.26;
    glow(u,y,side*1.55,'#26d6c22c');
    const g=ctx.createLinearGradient(u-side*.5,y-side*.5,u+side*.5,y+side*.5);
    g.addColorStop(0,'#d9fff6');g.addColorStop(.36,aqua);g.addColorStop(1,'#1ba9ac');
    rect(u-side/2,y-side/2,side,side,g,0,side*.19);
  }
}
function block(key,x,y,width,brackets=true,alpha=1,delay=0,embeddings=false){
  put('block/'+key,[x,y,width,brackets?1:0,embeddings?1:0],(u,v,w,b,labels)=>{
    const size=w/9;
    slots(u,v,size);
    if(labels>0){
      ctx.save();
      ctx.globalAlpha*=labels;
      for(let j=0;j<4;j++){
        mathAt('e_{'+(j+1)+'}',u+(j-1.5)*size*1.26,v,size*.58,'#052528');
      }
      ctx.restore();
    }
    if(b>0){
      ctx.globalAlpha*=b;
      textAt('<lnt>',u-size*2.8,v,size*.63,aqua,520,'right',size*2.3,mono);
      textAt('</lnt>',u+size*2.8,v,size*.63,aqua,520,'left',size*2.45,mono);
    }
  },alpha,delay);
}
function west(key,x,y,w){
  put('spot/'+key,[x,y,w],(u,v,s)=>{
    const cx=u-s*.285,cy=v+s*.055;
    circle(cx,cy,s*.141,ink,false,8);
    circle(cx,cy,s*.141,gold,false,4);
  });
}

// A dark pupil with a moving rim of light inside the iris.
function pupil(ph){
  const r=45+2.5*Math.sin(ph*1.35);
  const halo=ctx.createRadialGradient(0,0,r-3,0,0,106);
  halo.addColorStop(0,'#8dfff4');
  halo.addColorStop(.14,'#11dce7ac');
  halo.addColorStop(.48,'#0674cb46');
  halo.addColorStop(1,'#0950ba00');
  circle(0,0,106,halo);
  ctx.save();
  ctx.rotate(.16*Math.sin(ph));
  const rim=ctx.createLinearGradient(-33,-40,36,44);
  rim.addColorStop(0,'#defffd');
  rim.addColorStop(.32,aqua);
  rim.addColorStop(.7,'#077ad3');
  rim.addColorStop(1,'#a5ceff');
  ctx.save();
  ctx.strokeStyle=rim;ctx.lineWidth=1;ctx.globalAlpha*=.35;
  for(let i=0;i<11;i++){
    ctx.beginPath();
    for(let j=0;j<=100;j++){
      const a=tau*j/100, w=r+5+i*2+Math.sin(3*a+ph+i*.46)*(3+i*.67);
      ctx.lineTo(w*Math.cos(a),w*Math.sin(a));
    }
    ctx.stroke();
  }
  ctx.restore();
  const glass=ctx.createRadialGradient(-18,-23,0,0,0,r);
  glass.addColorStop(0,'#153852');glass.addColorStop(.56,'#020917');glass.addColorStop(1,'#000206');
  circle(0,0,r,glass);
  circle(0,0,r,rim,false,2.6);
  glow(-19,-24,21,'#7ae2ff5c');
  circle(-19,-24,6.4,'#d5fffc');
  circle(-7,-30,2.2,'#a8f5ff');
  ctx.restore();
}
const rand=seeded(2027);
const dust=Array.from({length:2300},()=>[rand(),rand(),rand(),rand(),rand()]);
function iris(ph){
  ctx.save();
  ctx.rotate(-.19);
  ctx.globalCompositeOperation='lighter';
  glow(0,0,339,'#003a464d');
  glow(-173,56,240,'#152da33a');
  glow(135,-62,235,'#01958c24');
  const grad=ctx.createLinearGradient(-390,140,320,-175);
  for(const [pos,c] of [[0,'#402587'],[.24,'#6346fb'],[.46,'#1176fb'],[.64,'#17dfd5'],[.87,'#97ffe9'],[1,'#388bf6']])grad.addColorStop(pos,c);
  const base=ctx.globalAlpha;
  ctx.strokeStyle=grad;ctx.fillStyle=grad;
  function curve(t,h,d){
    const a=Math.PI*t,v=Math.sin(a),phase=a*3+ph+2*h;
    const x=920*(t-.5)+v*24*Math.sin(phase*.7);
    const y=d*(222-54*h+18*Math.sin(phase))*v+(1-v)*(47*h+62*Math.sin(phase+1.3*d))+
        52*Math.sin(phase+1.8*d)*(1-v*v)+h*26*Math.cos(5*a+ph)+11*Math.cos(4*a-ph);
    return [x,y];
  }
  for(const d of [-1,1])for(let i=0;i<46;i++){
    const h=i/45;
    ctx.beginPath();
    for(let j=0;j<=130;j++){
      const [x,y]=curve(j/130,h,d);
      if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.lineWidth=i%11===0?1.6:.86;
    ctx.globalAlpha=base*(i%11===0?.68:.17);
    ctx.stroke();
  }
  // Nested contours, and radial fibres whose phase changes continuously.
  for(let i=0;i<37;i++){
    const t=i/36;
    ctx.beginPath();
    for(let j=0;j<=160;j++){
      const a=j*tau/160;
      const r=87+t*83+Math.sin(a*4+t*9+ph)*9+Math.cos(a*7-2*ph+t*3)*5;
      ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    ctx.globalAlpha=base*(.12+.13*Math.cos(5*t)**2);
    ctx.lineWidth=1.1;ctx.stroke();
  }
  for(let i=0;i<360;i++){
    const a=i*tau/360;
    const r=88+7*Math.sin(19*a+ph)+6*Math.sin(7*a+ph);
    const end=150+18*Math.sin(a*13-ph)+6*Math.sin(37*a+ph);
    ctx.globalAlpha=base*(i%7===0?.6:.17);
    ctx.beginPath();ctx.moveTo(r*Math.cos(a),r*Math.sin(a));
    ctx.quadraticCurveTo(123*Math.cos(a+.14),123*Math.sin(a+.14),end*Math.cos(a+.21),end*Math.sin(a+.21));
    ctx.lineWidth=i%7===0?1.5:.75;ctx.stroke();
  }
  for(const [p,h,a,b,j] of dust){
    let x,y;
    if(b>.25){
      [x,y]=curve((p+ph*.027)%1,h,b>.625?1:-1);
      y+=(j-.5)*(15+130*a*a);x+=(a-.5)*53;
    }else{
      const r=80+j*102,theta=p*tau+ph*.14;
      x=r*Math.cos(theta);y=r*Math.sin(theta);
    }
    const s=.8+2.8*Math.pow(a,4);
    ctx.globalAlpha=base*(.17+.68*b)*(.73+.27*Math.sin(p*47+ph*3));
    ctx.fillRect(x,y,s,s);
  }
  ctx.globalAlpha=base;
  ctx.globalCompositeOperation='source-over';
  ctx.rotate(.19);
  pupil(ph);
  const fade=ctx.createLinearGradient(-490,0,-250,0);
  fade.addColorStop(0,ink);fade.addColorStop(.36,'#000c');fade.addColorStop(1,'#0000');
  ctx.fillStyle=fade;ctx.fillRect(-580,-350,331,700);
  ctx.restore();
}
function logos(x,y){
  put('logos',[x,y],(u,v)=>{
    ctx.filter='brightness(0) invert(1)';
    ctx.drawImage(art.SNU_logo_240906,u,v-44,85,88);
    ctx.filter='grayscale(1) contrast(210%)';
    ctx.drawImage(art.logo_dark,u+112,v-58,228,117);
  });
}
layers.cover=k=>{
  put('iris',[1215,365,k===2?1.045:1],(x,y,z)=>{
    ctx.translate(x,y);ctx.scale(z,z);
    iris(reduced.matches?0:(performance.now()+artOffset)*.00042);
  });
  tag('event','LVR Workshop  /  WACV 2027',96,92,aqua,'left',23);
  rule('event',527,92,581,92,'#41545a',2);
  tag('track','Non-archival poster',604,92,muted,'left',18);
  label('oddin','Oddin',83,241,k===2?165:155,aqua,755);
  label('title','Latent Visual Reasoning',91,387,68,white,675);
  label('title2','in Unified Multimodal Models',91,463,63,white,675);
  label('subtitle','via Self-Distillation from Image Generation',94,544,39,white,490);
  const firstAuthor='Jaeyong Ko*     ',presenter='Hankyeol Kim';
  label('authors',firstAuthor+presenter+'*     Pilsung Kang†',96,635,30,white,580);
  put('presenterLine',[k===1?1:0],progress=>{
    if(!progress)return;
    ctx.font='580 30px '+face;
    ctx.letterSpacing='-.3px';
    const x=96+ctx.measureText(firstAuthor).width;
    line(x,655,x+ctx.measureText(presenter).width*progress,655,gold,2.5);
  });
  label('affil','DSBA Lab   /   Seoul National University',96,681,24,muted,510);
  label('credit','* Equal contribution      † Corresponding author',96,719,19,muted,450);
  logos(1120,663);
};

// The suite statistics refer to VBVR-Pro, not to Oddin's training split.
// The five Dot to Dot images are reference steps, not model predictions.
layers.vbvr=step=>{
  if(step===0){
    headline('Can we check the answer from one image?');
    photo('input',330,439,375);
    arrow('check',575,439,1005);
    mid('time','3 seconds later',790,384,34,muted);
    photo('answer',1260,439,375);
    tag('input','Input',330,689,muted,'center',21);
    tag('out','Final image',1260,689,aqua,'center',21);
    return;
  }
  if(step===1){
    tag('date','August 2026',95,147,aqua,'left',22);
    label('from','From VBVR',90,249,72,white,675);
    label('to','to VBVR-Pro',90,329,72,white,675);
    rule('suite',94,408,522,408,grid,3);
    for(const [i,change] of ['revised tasks','new tasks'].entries()){
      const y=481+i*84;
      label('count'+i,'150',92,y,52,i?aqua:white,650);
      label('change'+i,change,212,y,39,i?aqua:muted,510);
    }
    paperPlate('#vbvr/2');
    return;
  }
  if(step===2||step===3)overline('VBVR-Pro');
  if(step===2){
    headline('300 visual reasoning tasks');
    label('date','August 2026',1500,157,30,muted,540,'right');
    mid('size','1.25 million training examples across 250 tasks',800,696,32,aqua);
    const samples=[['pipes','Rotation Puzzle'],['unjoined','Dot to Dot'],['dominoes','Domino Chain'],['input','Traffic Light']];
    samples.forEach(([file,title],i)=>{
      const x=247+369*i;
      photo(file,x,411,308,1,.08*i);
      mid('sample'+i,title,x,616,31,white);
    });
    return;
  }
  const k=step-2;
  headline(k===1?'Did the lines appear in order?':'We score Oddin’s final drawing');
  const xs=[220,510,800,1090,1380];
  for(let i=0;i<5;i++){
    const x=xs[i],dim=k===2&&i!==4;
    tag('progress'+i,i===4?'Final target':'Step '+(i+1),x,265,dim?subtle:i===4?aqua:white,'center',19);
    photo('dots'+(i+1),x,433,250,dim?.23:1,k===1?.138*i:0);
    if(i<4)arrow('link'+i,x+130,433,x+159,subtle,dim?.34:1);
  }
  if(k===1){
    rule('focusPath',95,591,1505,591,gold,3);
    mid('taskRule','Dot to Dot    ·    One reference image after each new line',800,656,34,gold);
  }else{
    rule('focusPath',1255,591,1505,591,aqua,3);
    mid('taskRule','7 selected tasks    ·    Interleaved accuracy above 20% on each',800,656,33,aqua);
  }
};

layers.visual=k=>{
  if(k===0)overline('Text-output vision-language model (VLM)',blue);
  if(k===2)overline('Unified multimodal model');
  headline(['A verbal answer','The whole intersection','Use the drawing for the next step'][k]);
  const y=432;
  photo('input',327,y,363);
  tag('visIn','Input',327,667,muted,'center',19);
  if(k<2){
    arrow('read',586,y,927,blue);
    mid('read',k===0?'Predict at +3 s':'Update four timers',756,y-58,29,blue);
    if(!k){
      mid('said','“Two seconds.”',1211,y,65,white,497);
      tag('visOut','Example text',1208,667,muted,'center',19);
    }else{
      photo('target',1208,y,363);
      tag('visOut','Target image',1208,667,gold,'center',19);
    }
  }else{
    arrow('read',555,y,686,aqua);
    mid('read','Draw',621,y-50,27,aqua);
    photo('inter1',907,y,363);
    tag('visOut','Generated   /   +1 s',907,667,gold,'center',19);
    arrow('reuse',1132,y,1280,aqua);
    mid('reuse','Read back',1206,y-50,27,aqua);
    mid('step','Next',1407,y-21,40,white);
    mid('step2','step',1407,y+25,40,white);
  }
};

// Both models mix text and images. Only the second diagram has two branches.
layers.model=k=>{
  overline('Unified multimodal models');
  const ref=k?'#model/2':'#model';
  headline(paperRefs[ref].title);
  paperPlate(ref);
  const cx=340;
  put('backbone',[k],t=>{
    // The shared Transformer splits into two branches.
    if(!t){
      rect(94,247,492,360,blue+'14',0,13);
      rect(94,247,492,360,blue,2.4,13);
      return;
    }
    for(const [i,col] of [aqua,gold].entries()){
      const height=180-38*t,top=i?427+54*t:247-16*t;
      rect(94,top,492,height,col+'14',0,13);
      rect(94,top,492,height,col,2.4,13);
    }
  });
  if(!k){
    mid('joint','One Transformer',cx,316,46,blue);
    rule('joint',148,371,532,371,blue,2,.5);
    mid('textMode','Predict the next token',cx,427,33,white);
    mid('plus','+',cx,479,32,blue);
    mid('genMode','Denoise an image',cx,532,33,white);
  }else{
    mid('u','Understanding branch',cx,279,38,aqua);
    mid('textMode','Read images and predict text',cx,330,28,white,450,1,510);
    mid('g','Generation branch',cx,529,38,gold);
    mid('genMode','Generate images',cx,580,28,white,450,1,510);
    put('join',[],()=>{
      line(cx,373,cx,399,aqua,3);
      line(cx,455,cx,481,gold,3);
      node(cx,373,aqua,6);node(cx,481,gold,6);
      textAt('Shared attention',cx,427,30,white,590,'center');
    },1,.36);
  }
};

layers.crossing=k=>{
  photo('input',400,395,578);
  if(k>=1)west('input',400,395,578);
  label('q','Three seconds',813,301,83,white,680);
  label('q2','later?',813,389,83,gold,680);
  if(k>0){
    put('lamp',[847,549],(x,y)=>{
      circle(x,y,24,'#05c029');textAt('1 s',x+48,y,46,white,660);
    });
  }
  if(k>=2){
    arrow('turn',997,549,1074);
    put('yellow',[1140,549],(x,y)=>{
      circle(x,y,24,'#ffca09');textAt('4 s',x+48,y,46,white,660);
    });
    arrow('ask',1285,549,1362);
    label('guess','?',1410,550,64,gold,640);
    label('rule','Each color lasts four seconds.',818,642,30,muted,480);
  }
};

const lanes=[224,604,984,1364];
function timeline(){
  for(const [i,x] of lanes.entries()){
    tag('time'+i,i?'Second '+i:'Input',x,249,i===3?gold:muted,'center',21);
    if(i)arrow('lane'+i,x-220,443,x-160,subtle);
  }
  photo('input',lanes[0],443,276);
}
layers.draw=k=>{
  overline('SenseNova-U1.5',blue);
  headline('Interleaved reasoning');
  timeline();
  for(let i=1;i<=3;i++){
    const x=lanes[i],dim=k===3&&i!==3,show=k>0||i===1;
    if(show)photo('inter'+i,x,443,276,dim?.3:1,k===1?(i-1)*.29:0);
    else put('outline'+i,[x],u=>rect(u-138,305,276,276,grid,2,3));
    if(k===1){
      put('timer'+i,[x,646],(u,v)=>{
        circle(u-29,v,13,'#ffce12');textAt((5-i)+' s',u+18,v,36,white,630,'center');
      },1,(i-1)*.29);
    }
    if(k===3&&i<3)mid('skip'+i,'?',x,443,105,gold,150);
  }
  if(k===0){
    mid('readAgain','Understanding',lanes[0],663,30,aqua);
    mid('draw','Generation',lanes[1],663,30,gold);
    mid('alternate','Text   →   Image   →   Text   →   …',1172,663,30,blue);
  }
  if(k===2){
    for(let i=1;i<4;i++){
      const x=lanes[i];
      put('denoise'+i,[x],u=>{
        for(let j=0;j<50;j++)rect(u-136+5.5*j,616,3.5,15,j<50*reveal?gold:grid);
        textAt('50 steps',u,674,32,gold,620,'center');
      },1,(i-1)*.15);
    }
  }
  if(k===3)mid('ask','Do we need the first two images?',796,665,42,gold);
};
// The same four independently learned inputs appear in each block. H denotes
// the resulting hidden states, not another set of learned input embeddings.
function learnedBlock(key,x,y,width,boundaries=true){
  block(key,x,y,width,boundaries,1,0,true);
}
function explainTokens(){
  headline('Inside a latent block');
  learnedBlock('step1',800,420,972);
  mid('definition','One learned vector',596,262,34,white);
  rule('definition',596,294,596,358,white,2.5);
  for(const [i,x] of [392,1208].entries()){
    rule('mark'+i,x,471,x,554,aqua,2);
    mid('mark'+i,i?'End token':'Start token',x,602,32,aqua);
  }
  put('span',[],()=>{
    graph([[542,509],[542,532],[1058,532],[1058,509]],white,2.5);
    line(800,532,800,554,white,2.5);
  });
  mid('four','4 latent tokens',800,602,37,white);
}
function explainContext(){
  headline('Same input vectors, different context');
  mid('past','Earlier inputs',487,242,29,muted);
  mid('same','Shared embeddings',944,242,29,aqua);
  mid('states','Hidden states',1385,242,29,white);
  rule('separator',94,481,1506,481,grid);
  for(const [i,y] of [365,596].entries()){
    const n=i+1;
    label('row'+i,'Block '+n,94,y,32,white);
    photo('input',308,y,116,1,0,'ctx'+i);
    textSymbol('context'+i,442,y-8);
    if(i){
      block('previous',579,y-8,220,false);
      mid('previous','Block 1',579,y+42,21,aqua);
      textSymbol('later',707,y-8);
    }
    learnedBlock('step'+n,944,y,525,false);
    arrow('read'+n,1114,y,1274,muted);
    mid('read'+n,'Attention',1194,y-37,24,muted);
    eq('state'+n,'H_{'+n+'}',1385,y,67,white);
  }
}
layers.blocks=k=>{
  overline('Oddin',aqua);
  if(k===1)return explainTokens();
  if(k===2)return explainContext();
  headline(k===0?'One block per intermediate image':'Interleaved latent reasoning');
  timeline();
  for(const i of [1,2]){
    block('step'+i,lanes[i],443,255,true,1,(i-1)*.22);
    mid('step'+i,'Latent block '+i,lanes[i],528,26,aqua);
  }
  if(k<4){
    put('outline3',[lanes[3]],u=>rect(u-138,305,276,276,grid,2,3));
    eq('img','<img>',lanes[3],443,43,gold);
    mid('out','Final image',lanes[3],528,26,gold);
  }else{
    photo('answer',lanes[3],443,276);
    west('answer',lanes[3],443,276);
  }
  if(k===0)mid('detail','The understanding branch reads text and latent blocks.',800,661,34,white);
  if(k===3){
    rule('und',461,610,1127,610,aqua,3);
    rule('gen',1225,610,1503,610,gold,3);
    mid('und','<lnt>   Add another block',794,664,31,aqua);
    mid('gen','<img>   Draw',1364,664,30,gold);
  }
  if(k===4)mid('summary','2 latent blocks    ·    1 generated image',800,661,39,aqua);
};

function textSymbol(id,x,y,opacity=1){
  put('text/'+id,[x,y],(u,v)=>{
    for(let j=-1;j<=1;j++) line(u-26,v+j*13,u+(j===1?7:26),v+j*13,white,5);
    textAt('Text',u,v+50,21,muted,550,'center');
  },opacity);
}
layers.teacher=k=>{
  if(k===0){
    mid('how','How do the tokens learn?',800,294,81,white,1420);
    block('step1',800,481,638);
    return;
  }
  overline('SenseNova-U1.5');
  headline('Offline self-distillation');
  tag('sample','Sequence illustration',1503,156,muted,'right',16);
  const y=k<3?376:313;
  const xs=[383,555,735,907,1087,1300];
  label('teacher','Teacher',94,y,39,blue,615);
  xs.forEach((x,i)=>{
    if(i%2===0)textSymbol('teach'+i,x,y);
    else photo('inter'+((i+1)/2),x,y,151,1,.05*i);
    if(i<5)arrow('t'+i,x+(i%2?94:56),y,x+(i%2?121:81),subtle);
  });
  if(k>=2){
    put('check',[1300,y],(x,v)=>{
      rect(x-81,v-81,162,162,aqua,3,2);
      circle(x+87,v-70,26,aqua);
      graph([[x+76,v-70],[x+84,v-62],[x+99,v-79]],ink,5);
    });
    if(k===2){
      mid('keep','17,051',800,583,95,aqua);
      mid('pass','traces with a verified final image',800,670,35,white);
    }
  }else mid('teacherNote','The teacher must match the number of reference images.',800,600,36,blue);
  if(k===3){
    const y2=552;
    rule('split',92,431,1505,431,grid);
    label('student','Student',94,y2,39,aqua,615);
    xs.forEach((x,i)=>{
      if(i%2===0)textSymbol('student'+i,x,y2);
      else if(i<5)block('student'+i,x,y2,206,false,1,.065*i);
      else photo('inter3',x,y2,151,1,.25,'target');
    });
    mid('change1','Latent block',555,673,25,aqua);
    mid('change2','Latent block',907,673,25,aqua);
    mid('keepTarget','Training target',1300,673,25,gold);
  }
};

layers.loss=step=>{
  if(step===0){
    headline('Where is LoRA active?');
    label('fixed','Frozen SenseNova-U1.5 backbone',1505,158,29,muted,520,'right');
    label('branch','Understanding branch',93,283,35,aqua,620);
    label('gen','Generation branch',1096,283,35,gold,620);
    rule('b1',94,329,942,329,aqua);
    rule('b2',1100,329,1502,329,gold);
    textSymbol('T1',177,432);
    arrow('T1',252,432,322);
    block('train',538,432,378);
    arrow('T2',753,432,823);
    textSymbol('T2',889,432);
    arrow('T3',965,432,1060);
    mid('img','<img>',1177,432,33,gold);
    arrow('T4',1255,432,1302);
    photo('answer',1412,432,176);
    put('bracket',[],()=>graph([[337,489],[337,511],[739,511],[739,489]],aqua,3));
    mid('trainable','LoRA on',538,563,34,aqua);
    mid('off1','LoRA off',177,563,28,muted);
    mid('off2','LoRA off',889,563,28,muted);
    mid('frozen','Frozen image generator',1300,563,29,muted);
    mid('adapt','Low-rank adaptation    ·    Rank 16    ·    α = 32',800,682,32,white);
    return;
  }
  if(step===1){
    headline('What else do we train?');
    label('fixed','Frozen SenseNova-U1.5 backbone',1505,158,29,muted,520,'right');
    mid('inputs','Block embeddings',438,278,39,aqua);
    mid('output','Output layer',1182,278,39,white);
    rule('divide',815,248,815,653,grid);
    learnedBlock('train',438,456,645);
    mid('inputs2','4 latent tokens + 2 boundary tokens',438,638,30,white);
    put('rows',[],()=>{
      for(let i=0;i<10;i++){
        const y=359+21*i;
        const col=i===2?aqua:i===7?gold:grid;
        rect(936,y,166,15,col,0,2);
        if(i===2||i===7){
          const first=i===2;
          line(1107,y+7,1152,y+7,col,2.5);
          textAt(first?'<lnt>':'<img>',1176,y+7,29,col,550,'left',130,mono);
          textAt(first?'Next block':'Final image',1306,y+7,30,white,530);
        }
      }
    });
    mid('output2','2 trainable rows',1182,638,30,white);
    return;
  }
  if(step===5){
    // Only the image and text gradients reach the blocks. The special-token
    // cross-entropy gradient stops at the two output rows.
    headline('How gradients reach the blocks');
    label('imgLoss','Final image loss',96,316,38,aqua,610);
    label('textLoss','Text distillation loss',96,484,38,blue,610);
    put('merge',[],()=>{
      graph([[397,316],[490,316],[564,400]],aqua,3);
      graph([[456,484],[490,484],[564,400]],blue,3);
      node(564,400,white,6);
    });
    arrow('gradient1',575,400,654,white);
    put('fixed',[],()=>{
      rect(680,319,322,162,'#121920',0,12);
      rect(680,319,322,162,subtle,2,12);
      textAt('Frozen layers',841,377,37,white,630,'center');
      textAt('Weights stay fixed',841,431,26,muted,520,'center');
    });
    arrow('gradient2',1026,400,1115,white);
    block('train',1324,358,345,true,1,.25);
    mid('emb','Block embeddings',1324,447,34,aqua);
    mid('lora','+ LoRA adapters',1324,493,32,aqua);
    rule('grad',94,586,1505,586,grid);
    mid('no','No intermediate image targets',800,658,44,white);
    return;
  }
  const k=step-1;
  headline('Three training signals');
  const ids=['gen','kl','ce'],xs=[415,851,1285],colors=[aqua,blue,gold];
  const terms=['λ_{gen} ℒ_{gen}','λ_{KL} T^{2} ℒ_{KL}','λ_{CE} ℒ_{CE}'];
  const names=['Final image','Text distillation','Block or image'];
  eq('sum','ℒ =',141,296,64,white);
  for(let j=0;j<3;j++){
    const hot=j===k-1;
    const c=hot?colors[j]:muted;
    const x=xs[j];
    eq(ids[j],terms[j],x,296,hot?64:57,c);
    mid('term'+j,names[j],x,382,29,c);
    if(j<2)eq('plus'+j,'+',x+218,296,55,muted);
  }
  rule('hot',xs[k-1]-151,422,xs[k-1]+151,422,colors[k-1],3);
  if(k===1){
    photo('input',222,581,197);
    arrow('edit',346,581,413);
    photo('inter3',540,581,197);
    west('target',540,581,197);
    label('mse','Reconstruct the final image',751,548,44,white,620);
    label('mse2','Give changed pixels extra weight.',752,614,34,aqua);
    mid('input','Input',222,712,21,muted);
    mid('target','Teacher target',540,712,21,muted);
  }else if(k===2){
    label('dist','Teacher',166,520,30,blue);
    label('dist2','Student',166,645,30,aqua);
    photo('inter1',476,520,96);
    block('train',476,645,190,false);
    arrow('p',578,520,688);
    arrow('q',578,645,688);
    eq('dist','p_{teacher}',812,517,50,blue);
    eq('dist2','p_{student}',812,641,50,aqua);
    rule('div',991,485,991,686,grid);
    label('kl','Match next-token',1064,539,42,white);
    label('kl2','distributions',1064,592,42,white);
    label('kl3','KL divergence',1064,653,29,blue);
  }else{
    label('event','Next action',155,556,47,white,620);
    label('ce','Cross-entropy',156,611,29,gold,550);
    put('fork',[],()=>{
      graph([[460,580],[535,580],[613,519],[676,519]],aqua,3);
      graph([[535,580],[613,641],[676,641]],gold,3);
      node(535,580,white,7);
    });
    mid('more','<lnt>',791,519,40,aqua);
    mid('done','<img>',791,641,40,gold);
    label('more','Add a latent block',959,519,39,aqua);
    label('done','Draw the final image',959,641,39,gold);
    mid('rows','This loss updates only the two output rows.',800,719,28,muted);
  }
};

// Table 1. The same backbone under three reasoning strategies.
const modes=['Text CoT','Interleaved','Oddin'];
const modeColors=[purple,blue,aqua];
const tasks=[
  ['Traffic Light',52,68],['Separate Object Spinning',70,80],['Dot to Dot',63,49],
  ['Rotation Puzzle',64,97],['Track Object Movement',37,44],['Domino Chain',53,76],['Sliding Puzzle',25,43]
];
layers.accuracy=k=>{
  overline('VBVR-Pro-RL   /   SenseNova-U1.5');
  headline('How often is the answer correct?');
  if(!k){
    for(const [i,[name]] of tasks.entries()){
      const x=i>3?1152:632,y=322+(i%4)*91;
      put('bullet'+i,[x,y],(u,v)=>circle(u,v,6,aqua),1,i*.06);
      label('task'+i,name,x+25,y,33,white,530);
    }
    label('count','700',88,409,148,aqua,730);
    label('problems','test problems',97,526,42,white,550);
    label('each','100 per task',98,600,30,muted);
    rule('sep',526,278,526,650,grid);
    return;
  }
  tag('mean','Poster results    /    Mean accuracy on 700 problems',94,244,muted,'left',19);
  const x=414;
  for(const num of [0,25,50,75,100]){
    const u=x+num*10.12;
    rule('tick'+num,u,299,u,642,grid,1.5);
    mid('tick'+num,num+'%',u,682,24,muted);
  }
  [39,52,65].forEach((n,i)=>{
    const y=352+i*116,col=modeColors[i];
    label('mode'+i,modes[i],94,y,38,i<k?col:subtle,615);
    if(k<=i)return;
    put('bar'+i,[x,y,n],(a,v,b)=>rect(a,v-22,b*10.12*reveal,44,col,0,3));
    label('value'+i,n+'%',x+n*10.12+27,y,52,col,675,'left',154,1,.32);
  });
};
layers.tasks=k=>{
  headline('Higher accuracy on six of seven tasks');
  const left=560,scale=6.9;
  const rowY=i=>300+i*52;
  put('legend',[],()=>{
    textAt('Poster results  ·  100 problems per task',94,239,26,muted,550);
    circle(632,239,9,blue,false,4);textAt('Interleaved',653,239,26,blue,600);
    rect(857,230,18,18,aqua,0,3);textAt('Oddin',889,239,26,aqua,600);
    textAt('Change (pp)',1491,239,25,muted,550,'right');
  });
  [0,25,50,75,100].forEach(n=>{
    const x=left+scale*n;
    rule('tick'+n,x,275,x,640,grid,1);
    mid('tick'+n,n+'%',x,666,22,muted);
  });
  if(k){
    const y=rowY(k===1?3:2);
    put('focus',[y],v=>rect(75,v-25,1440,50,k===1?'#0e2925':'#2f2110',0,6));
  }
  tasks.forEach(([name,a,b],i)=>{
    const selected=k===1?i===3:k===2?i===2:false;
    const alpha=!k||selected?1:.48;
    const y=rowY(i);
    const x1=left+a*scale,x2=left+b*scale;
    label('task'+i,name+(i===4?'*':''),94,y,29,white,selected?665:515,'left',434,alpha);
    put('pair'+i,[x1,x2,y],(x,u,v)=>{
      line(x,v,u,v,b<a?gold:'#758595',3);
      circle(x,v,8,ink);circle(x,v,8,blue,false,4);
      rect(u-8,v-8,16,16,aqua,0,2);
      textAt(String(a),x+(a<b?-20:20),v,24,blue,590,a<b?'right':'left');
      textAt(String(b),u+(a<b?20:-20),v,24,aqua,650,a<b?'left':'right');
    },alpha,i*.045);
    label('change'+i,(b>a?'+':'−')+Math.abs(b-a),1457,y,32,b>a?aqua:gold,660,'right',110,alpha);
  });
  label('scorer','* For object tracking, the scorer also uses the first image generated by Interleaved.',94,720,24,muted,495);
};
layers.cost=k=>{
  overline('VBVR-Pro-RL');
  headline(k?'Average generated tokens per problem':'How many tokens per step?');
  if(!k){
    mid('image','Intermediate image',427,238,34,blue);
    mid('block','Latent block',1173,238,34,aqua);
    rule('split',800,224,800,700,grid);
    photo('inter1',427,420,258);
    block('unit',1173,420,568);
    mid('nImg','1,026 tokens',427,616,55,blue);
    mid('nBlk','6 tokens',1173,616,55,aqua);
    mid('u','1,024 image tokens + 2 boundary tokens',427,688,28,muted);
    mid('v','4 latent tokens + 2 boundary tokens',1173,688,28,muted);
    return;
  }
  const x=401,s=.109;
  const colors=[purple,aqua,blue];
  ['Text','Blocks','Image'].forEach((name,i)=>{
    const u=403+169*i;
    put('key'+i,[u],a=>rect(a,226,19,19,colors[i],0,2));
    label('key'+i,name,u+36,236,26,colors[i]);
  });
  for(const [i,row] of [[725,0,8135],[371,24,1026]].entries()){
    if(i>=k)break;
    const y=333+i*178;
    label('mode'+(i+1),modes[i+1],94,y,37,modeColors[i+1],640);
    put('stack'+i,[y],v=>{
      let start=x;
      row.forEach((n,m)=>{
        if(n)rect(start,v-26,n*s*reveal,52,colors[m]);
        start+=n*s*reveal;
      });
    });
    const n=row.reduce((a,b)=>a+b,0);
    label('total'+i,n.toLocaleString('en-US'),x+n*s+24,y,45,white,650,'left',158,1,.3);
    label('break'+i,i?'371 text  +  24 in blocks  +  1,026 image':'725 text  +  8,135 image',x,y+66,26,muted,495);
    label('summary'+i,i?'4 blocks + 1 image':'7.9 images',94,y+58,25,muted,500);
  }
  if(k===1)mid('unit','Image tokens account for most of the total.',800,601,41,blue);
  if(k===3){
    rule('last',94,627,1503,627,grid);
    label('saving','84% fewer',94,690,62,aqua,695);
    label('what','generated tokens per problem',454,694,37,white,540);
  }
};

// Ground truth is shown above the actual attention tiles from the paper.
// Coordinates are the newly connected dots on the 1024 × 1024 reference.
const points=[[325,861],[746,810],[493,464],[831,283]];
layers.attention=k=>{
  if(!k){
    label('qatt','Where do the',92,330,78,white,670);
    label('qatt2','blocks look?',92,427,78,aqua,670);
    photo('dots1',1157,391,520);
    return;
  }
  label('scale','Attention relative to uniform',1488,84,23,muted,500,'right',465,k>=2?1:0);
  const size=247, top=k===1?423:297, bottom=564;
  label('ref','Ground truth',89,top,28,white,600);
  if(k>=2){
    label('attn','Block',89,bottom-17,28,aqua,600);
    label('attn2','attention',89,bottom+17,28,aqua,600);
    put('scale',[],()=>{
      ctx.drawImage(art.scale,1416,440,20,248);
      for(const [v,y] of [['2.0',448],['1.0',567],['0.0',683]])textAt(v,1451,y,23,muted);
    });
  }
  for(let i=0;i<4;i++){
    const x=419+i*267;
    tag('dotstep'+i,'Step '+(i+1),x,top-155,white,'center',19);
    photo('dots'+(i+1),x,top,size,1,i*.07);
    if(k>=2)photo('attention'+(i+1),x,bottom,size,1,i*.07);
    if(k>=3){
      put('focus'+i,[x],u=>{
        const [a,b]=points[i];
        const xx=u+size*(a/1024-.5);
        for(const y of [top,bottom]){
          const yy=y+size*(b/1024-.5);
          circle(xx,yy,22,ink,false,5);
          circle(xx,yy,22,gold,false,2.7);
        }
      },1,i*.241);
    }
  }
};
function tally(id,x,y,n,col){
  // Aggregate icon counts only. Position does not denote a specific sample.
  put(id,[x,y],(u,v)=>{
    for(let i=0;i<30;i++){
      const a=u+(i%10)*49,b=v+Math.floor(i/10)*49;
      if(i<n)circle(a,b,14,col);
      else circle(a,b,13,'#515966',false,2.8);
    }
  });
}
layers.mask=k=>{
  if(!k){
    mid('qmask','Do the blocks affect the answer?',800,282,77,white);
    for(let i=0;i<4;i++)block('mask'+i,343+i*304,469,319,false);
    return;
  }
  headline('Correct answers on 30 Dot to Dot problems');
  tag('orig','Blocks visible',148,290,blue,'left',22);
  tally('visible',164,380,17,blue);
  label('orig','17',138,603,116,blue,700);
  label('origtot','/ 30',297,623,52,muted,500);
  rule('half',783,276,783,686,grid);
  if(k===1){
    label('what','What if we hide',925,424,53,white,610);
    label('what2','all the blocks?',925,490,53,gold,610);
  }
  if(k>=2)tag('hide','All blocks masked',931,290,gold,'left',22);
  if(k===2){
    for(let i=0;i<2;i++){
      const u=1038+i*281;
      block('masked'+i,u,434,298,false,.53);
      put('slash'+i,[u],a=>graph([[a-96,485],[a+96,383]],gold,5),1,.28);
    }
    mid('same','Same text, masked blocks',1174,604,34,white);
  }
  if(k===3){
    tally('masked',946,380,1,gold);
    label('masked','1',922,603,116,gold,700);
    label('maskedtot','/ 30',1019,623,52,muted,500);
  }
};
layers.close=k=>{
  if(k===0){
    photo('answer',400,395,578);
    west('answer',400,395,578);
    label('after','Three seconds later',812,334,66,white,660);
    put('answer',[],()=>{
      circle(855,479,36,'#ffda00');
      textAt('2 s',933,484,96,white,690);
    });
    return;
  }
  label('oddin','Oddin',87,140,102,aqua,710);
  label('motto','Latent visual reasoning',95,238,54,white,625);
  label('model','in unified multimodal models',95,299,54,white,625);
  photo('input',205,470,191);
  arrow('a',323,470,383);
  block('a',465,470,236,false);
  block('b',618,470,236,false);
  arrow('b',704,470,761);
  photo('answer',876,470,191);
  label('authors','Jaeyong Ko*     Hankyeol Kim*     Pilsung Kang†',96,659,30,white,580);
  label('affil','DSBA Lab   /   Seoul National University',96,707,24,muted,510);
  if(k>=2)mid('more','Explore more of our work',1267,165,35,aqua,510);
  const authors=[
    ['jaeyong','Jaeyong Ko','jaeyongko.github.io'],
    ['contact','Hankyeol Kim','uye01.github.io']
  ];
  authors.forEach(([id,name,site],i)=>{
    const x=1130+i*274;
    put('qr/'+id,[],()=>{
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(art[id],x-116,230,232,232);
    },1,.21);
    tag('contact'+i,name,x,511,white,'center',21);
    mid('site'+i,site,x,550,26,aqua,254);
  });
};

layers.mistake=k=>{
  headline(k?'An extra line from 4 to 1':'Which dots connect to 4?');
  ['problem','pass','extra'].forEach((file,i)=>{
    const x=304+i*495;
    mid('case'+i,['Input','Interleaved','Oddin'][i],x,240,31,[muted,blue,aqua][i]);
    photo(file,x,500,427);
    put('dot4'+i,[x],u=>{
      circle(u+10,403,27,ink,false,4);
      circle(u+10,403,27,gold,false,2);
    });
  });
  if(k){
    put('diagonal',[],()=>{
      // Offset the guide so that the original red stroke remains visible.
      const a=[1336,416],b=[1427,523];
      line(...a,mix(a[0],b[0],reveal),mix(a[1],b[1],reveal),'#b74a00',4,[7,5]);
      circle(1440,558,27,ink,false,4);
      circle(1440,558,27,gold,false,2);
    });
  }
};
