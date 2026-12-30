// A shared clock keeps the wave in phase across clicks and presenter windows.
let waveOffset=0;
const dust=(()=>{
  const rand=seeded(8679);
  return seq(14000,()=>{
    const t=rand(),h=rand(),spread=5+Math.pow(rand(),4)*165;
    const size=.65+Math.pow(rand(),6)*2.9;
    const opacity=(.18+rand()*.68)*clamp(t*8);
    return {t,h,size,opacity,dx:spread*(rand()-.5),dy:spread*(rand()-.5)};
  });
})();
const waveBuffer=(()=>{
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=720;
  const pen=canvas.getContext('2d',{alpha:false});
  pen.setTransform(.75,0,0,.75,480,360);
  return pen;
})();
function paintWave(ctx,ph,live){
  const grad=ctx.createLinearGradient(-500,280,435,-120);
  for(const [offset,color] of [[0,'#292577'],[.26,'#7754ff'],[.49,'#116ede'],[.69,'#1eeacc'],[.86,'#bcffeb'],[1,'#2e9cfe']])grad.addColorStop(offset,color);
  const a=ctx.globalAlpha;
  function surfacePoint(t,h){
    const v=h-.5, u=t+.165*v*Math.sin(5*t+ph*.44);
    const twist=5.1*u+2.1*v+ph*.39;
    const radius=145+68*Math.cos(7.1*u+ph*.65);
    const xx=-570+1200*t+v*170*Math.sin(twist)+42*Math.cos(u*10+v*4+ph);
    const yy=140-333*t+162*Math.sin(2.9*Math.PI*u-1.5+ph*.45)+radius*v*Math.cos(twist)*1.8
      +45*Math.sin(u*15+5.6*h+ph)+21*Math.sin(h*11+u*8);
    return [xx,yy];
  }
  ctx.strokeStyle=grad;ctx.fillStyle=grad;
  const lines=live?50:140;
  for(let j=0;j<lines;j++){
    const h=j/(lines-1),bright=j%(lines/10)===0;
    ctx.beginPath();
    for(let i=0;i<=192;i+=live?2:1){
      const t=i/192,[px,py]=surfacePoint(t,h);
      if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.lineWidth=bright?1.6:live?1.25:.78;
    ctx.globalAlpha=a*(bright?.68:(live?.29:.14)+Math.cos(h*4)*.055);ctx.stroke();
  }
  for(let i=0;i<dust.length;i+=live?5:1){
    const {t,h,size,opacity,dx,dy}=dust[i],d=live?size*1.55:size;
    const [px,py]=surfacePoint(t,h);
    ctx.globalAlpha=a*opacity;
    ctx.fillRect(px+dx,py+dy,d,d);
  }
  ctx.globalAlpha=a;
}
function aurora(phase,x=1170,y=382,scale=1,flow=false){
  put('field',[phase,x,y,scale],(ph,cx,cy,z)=>{
    if(flow&&!reduced.matches)ph+=(performance.now()+waveOffset)*.00046;
    ctx.translate(cx,cy);ctx.scale(z,z);
    ctx.globalCompositeOperation='lighter';
    glow(14,4,320,'#06234c55');glow(195,-78,266,'#04635e42');
    if(flow&&!reduced.matches){
      // Keep the titles full resolution and bound the cost of the moving layer.
      const pen=waveBuffer;
      pen.globalCompositeOperation='source-over';
      pen.fillStyle='#000';pen.fillRect(-640,-480,1280,960);
      pen.globalCompositeOperation='lighter';
      paintWave(pen,ph,true);
      ctx.drawImage(pen.canvas,-640,-480,1280,960);
    }else paintWave(ctx,ph,false);
    ctx.globalCompositeOperation='source-over';
    const fade=ctx.createLinearGradient(-610,0,-277,0);
    fade.addColorStop(0,'#000');fade.addColorStop(.4,'#000d');fade.addColorStop(1,'#0000');
    ctx.fillStyle=fade;ctx.fillRect(-730,-675,470,1350);
  });
}

layers.cover=k=>{
  const end=k===3;
  aurora(0,end?1110:1184,end?407:398,end?.92:1,true);
  if(end){
    label('acronym','DSSD',103,302,169,aqua,760);
    label('concept','A forward process',112,450,56);
    label('concept2','with memory',112,516,56);
    return;
  }
  tag('venue','ICLR 2027',111,98,k===2?gold:aqua);
  rule('top-hair',268,98,324,98,'#42615c',2);
  tag('school','DSBA Lab  /  Seoul National University',350,98,muted,'left',17);
  const d=k===1?12:0;
  label('title1','Dynamical',99,218,121+d,white,705);
  label('title2','State-Space',99,344,121+d,white,705);
  label('title3','Diffusion',99,470,121+d,aqua,705);
  label('full','for Spatiotemporal Prediction',107,578,46,white,490);
  label('authors','Woojun Lee*      Hankyeol Kim*      Pilsung Kang†',109,678,27,white,540);
  label('aff','* Equal contribution          † Corresponding author',110,719,19,muted,475);
  if(k===2)rule('accept',111,123,235,123,gold,3);
};

function filmStrip(key,dataset,count,frame,y,w,start=0,row=0){
  const side=(w-12*(count-1))/count;
  tag('stripAxis','Forecast frame',800,y+side/2+86,muted,'center',16);
  for(let j=0;j<count;j++){
    const x=800-w/2+side/2+j*(side+12);
    sprite(key+j,dataset,row,j+start,x,y,side,frame<0||j===frame?1:.54,1,[.5,.5],.26*j/count);
    if(frame===j)put('pointer',[x,y,side],(u,v,b)=>rect(u-b/2-3,v-b/2-3,b+6,b+6,gold,3,2));
    mid('ft'+j,'+'+datasets[dataset].frames[j+start],x,y+side/2+34,21,frame===j?gold:muted);
  }
}
layers.question=k=>{
  if(k<3){
    sprite('heroArm','bair',0,0,1131,387,608);
    tag('bair','BAIR    /    Robot pushing',112,218,aqua);
    label('prompt',k===0?'One frame.':k===1?'Where?':'How?',104,350,124,white,710,'left',660);
    label('follow',k===0?'Many possible futures.':k===1?'Position at each step':'Motion between steps',112,467,46,k===2?gold:aqua,530);
  }else if(k<5){
    const key=k===3?'bair':'turbulence';
    mid('actual',k===3?'One path the arm took':'A fluid in motion',800,171,72);
    filmStrip('course',key,8,-1,401,1450);
    tag('source',datasets[key].name+'   /   Ground truth',800,636,aqua,'center');
  }else{
    sprite('test','bair',0,3,1160,375,478,.8);
    tag('q1','BAIR   +   RoboNet',107,181,aqua);
    label('q2','Changes between',100,321,84);
    label('q3','frames',100,422,84,gold);
  }
};
layers.diffusion=k=>{
  const levels=[0,.44,1,.48,.48,1,0], split=k===3||k===4;
  const cx=split?417:800,cy=345,w=split?422:500;
  noisy('one',3,cx,cy,w,levels[k],k>=5?495:441);
  if(split){
    noisy('target',3,1175,cy,335,1,441);
    tag('inp','Noisy image',cx,81,white,'center');
    tag('tar',k===3?'Known noise':'Denoising target',1175,81,purple,'center');
    if(k===4){eq('denoiser','f_{θ}(z_{t}, t)',800,cy-49,46,aqua);rule('pred',668,cy+18,942,cy+18,aqua,3);}
    else mid('eq','↔',800,cy,64,purple);
  }else{
    tag('concept',k<5?'Forward diffusion':'Generation',105,310,k<5?purple:aqua);
    label('level',k===0?'Image':k===1?'Add noise':k===2?'Noise':k===5?'New draw':'Denoise',100,385,66,white,610,'left',425);
    tag('ref','DDPM   /   Ho et al. 2020',1497,86,muted,'right',17);
  }
  levelRail(levels[k],666);
};
function levelRail(t,y=675){
  rule('track',349,y,1251,y,grid,5);
  rule('noise',349,y,349+902*t,y,purple,5);
  put('knob',[349+902*t,y],(x,v)=>node(x,v,purple,11));
  label('clear','Clean',306,y,25,muted,490,'right');
  label('noisy','Noise',1298,y,25,muted,490);
}
layers.clocks=k=>{
  if(k===0){
    mid('axis','Diffusion step  ·  t',800,168,63,purple);
    range(6).forEach(i=>noisy('ramp'+i,3,200+i*240,373,215,i/5));
    levelRail(.5,628);return;
  }
  const level=[0,0,0,0,.47,.47,.86][k];
  for(let j=0;j<6;j++){
    const future=j>=3,x=195+j*230+(future?60:0);
    noisy('frame'+j,j,x,372,212,future?level:0,204+j+(future&&k>=5?107:0),future&&k===3?.4:1);
    mid('frame'+j,['k−2','k−1','k','k+1','k+2','k+3'][j],x,530,30,muted);
  }
  if(k===1)mid('axisX','Video time  ·  k',800,168,63);
  else{
    tag('example','Example',800,84,gold,'center');
    mid('seen','3 observed frames',425,174,48,aqua);
    mid('next','3 future frames',1175,174,48,purple);
    rule('part',800,143,800,572,grid,2);
  }
  if(k>=4){levelRail(level,687);mid('draw',k===4?'Draw 1':k===5?'Draw 2':'One possible starting point',800,615,28,purple);}
};
layers.independence=k=>{
  const join=k>=3;
  range(3).forEach(j=>{
    const x=335+465*j;
    noisy('frame'+(3+j),3+j,x,join?256:376,join?244:330,k===0?.47:1,314+j,1,k===0?1:10);
    mid('index'+j,'k+'+(j+1),x,join?90:152,28,purple);
    if(k===0)put('zoom'+j,[x],u=>rect(u-24,352,48,48,gold,4));
    if(k===2&&j>0)mid('ask'+j,'?',x,374,142,white);
    if(join)rule('attend'+j,x,392,800,550,aqua,3);
  });
  if(join){
    mid('denoise','Video denoiser',800,591,64,aqua);
    mid('denoise-sub',k===3?'Temporal attention':'Could we connect the noise, too?',800,670,31,muted);
    if(k===4){rule('link1',460,255,676,255,purple,5);rule('link2',924,255,1140,255,purple,5);}
  }else mid('independent',k===0?'One location in three frames':'DPM   ·   Independent draws',800,654,50);
  tag('works','MCVD   /   PreDiff',1490,55,muted,'right',16);
};
layers.ema=k=>{
  const values=emaCorrelations(), q=values[1],f=Math.sqrt(1-q*q);
  if(k===0){
    tag('guo','Guo et al.    /    ICLR 2025',800,175,muted,'center');
    mid('dy','DyDiff',800,366,178,aqua);
    mid('dy2','Dynamical Diffusion',800,520,48);
  }else if(k<3){
    mid('dy','DyDiff',800,114,59,aqua);
    ['Previous mix','New input','Current mix'].forEach((s,j)=>{
      const x=306+494*j;
      const a=gauss(430),b=gauss(119);
      put('input'+j,[x],u=>{
        const opacity=ctx.globalAlpha;
        for(let i=0;i<400;i++){
          const v=j===0?a[i]:j===1?b[i]:q*a[i]+f*b[i];
          ctx.fillStyle=v>0?purple:blue;ctx.globalAlpha=opacity*clamp(Math.abs(v)*.48,.07,1);
          ctx.fillRect(u-139+(i%20)*14,214+Math.floor(i/20)*14,13,13);
        }
      });
      mid('coef'+j,(j===0?fix(q)+' × ':j===1?fix(f)+' × ':'')+s,x,555,32,j===2?aqua:white);
    });
    mid('pl','+',551,350,72);mid('eq','=',1050,350,72);
    if(k===2)mid('branch','Separate moving averages for signal and noise',800,673,34,muted);
  }else{
    const f=[1,2,4][k-3];
    tag('noise','DyDiff     /     Noise correlation',133,128,aqua);
    label('value',fix(values[f]),120,350,145,white,680);
    label('lag',f===1?'1 frame apart':f+' frames apart',130,478,37,muted);
    if(k===5){
      label('decay','One decay rate',131,583,32,aqua);
      label('factor','× '+fix(q)+' per frame',131,633,30,muted);
    }
    seriesChart('ema',[[values.slice(0,6),aqua]],601,161,864,410,0,1,f,0,[0,.5,1]);
    tag('s','Frame lag    /    Diffusion step 477',1030,690,muted,'center',17);
  }
};
// Compare the same five nonzero lags, all inside both forecast windows.
// The matrix includes lag zero. Its main diagonal stays at one in both models.
function noiseProfile(id,corr,color,detail,lag){
  const y=id==='sevir'?249:566;
  const left=detail?163:461,top=detail?198:y-108,w=detail?723:612,h=detail?392:192;
  const mx=detail?1259:1345,my=detail?387:y,side=detail?410:223;
  const row=corr.slice(0,6);
  // Interpolate the actual ordinates when changing from a shared EMA to DSSD.
  put('profile/'+id,[left,top,w,h,...row.slice(1)],(x,b,width,height,...v)=>{
    const X=i=>x+i*width/(v.length-1), Y=a=>b+height*(.55-a)/.85;
    for(const tick of (detail?[.5,.25,0,-.25]:[.5,0,-.25])){
      line(x,Y(tick),x+width,Y(tick),tick?grid:subtle,1.6);
      textAt(String(tick).replace('-','−'),x-22,Y(tick),detail?25:22,muted,510,'right');
    }
    for(let i=0;i<v.length;i++)textAt(String(i+1),X(i),b+height+27,detail?26:22,muted,530,'center');
    const stroke=(values,col,size)=>{
      const pts=values.map((a,i)=>[X(i),Y(a)]);
      graph(pts,col,size);
      for(const p of pts)circle(...p,size+1,col);
    };
    if(detail)stroke(emaCorrelations().slice(1,6),subtle,3);
    stroke(v,color,5);
  });
  matrix('pattern/'+id,covariance(row),mx,my,side);
  if(!lag)return;
  const point=d=>[left+(d-1)*w/4,top+h*(.55-row[d])/.85];
  const val=d=>Math.abs(row[d])<.005?'≈ 0':(row[d]>0?'+':'')+fix(row[d]);
  put('focus/'+id,[left,top,w,h,lag,mx,my,side],(u,v,width,height,d,cx,cy,s)=>{
    const i=Math.floor(d),value=mix(row[i],row[i+1],d-i);
    node(u+(d-1)*width/4,v+height*(.55-value)/.85,color,10);
    // Each upper diagonal has the same lag. Track it alongside the plot.
    const cell=s/6;
    for(let r=0;r<6-d;r++){
      const x0=cx-s/2+(r+d)*cell,y0=cy-s/2+r*cell;
      rect(x0,y0,Math.min(cell,cx+s/2-x0),cell,white,detail?3:2);
    }
  });
  const [x,b]=point(lag),dx=lag===1?49:lag===2?16:0;
  mid('value'+id,val(lag),x+dx,b-(detail?53:40),detail?46:32,white);
  if(detail&&lag===4){
    const [x1,y1]=point(1);
    mid('near',val(1),x1+49,y1-53,39,muted);
    put('neighbor',[x1,y1,x],(a,b,end)=>{
      line(a,b,mix(a,end,reveal),b,muted,1.7,[6,7]);
      node(a,b,color,7);
    });
  }
}
layers.correlations=k=>{
  const detail=k>=2&&k<=5,lag=[0,0,0,1,2,4,4][k];
  const title=k===0?'DyDiff    /    One fixed decay rate':detail?'DSSD    /    SEVIR':'DSSD    /    Learned per dataset';
  label('pattern',title,100,69,45);
  tag('step','Noise correlation    /    Step 477',1503,70,muted,'right',18);
  for(const id of ['sevir','turbulence']){
    const radar=id==='sevir',color=k&&radar?purple:aqua;
    if(detail&&!radar)continue;
    if(!detail){
      const y=radar?249:566;
      sprite('field'+id,id,0,3,216,y-11,200);
      mid('field'+id,datasets[id].name,216,y+127,31,color);
    }
    noiseProfile(id,k?learned[id]:emaCorrelations(),color,detail,lag);
  }
  if(detail){
    for(const [x,s,c] of [[177,'DyDiff',subtle],[375,'DSSD',purple]]){
      rule('color'+s,x,148,x+51,148,c,5);
      label('legend'+s,s,x+67,148,26,c);
    }
    tag('pairs','Frame pairs',1259,137,muted,'center',17);
    mid('lag',lag?'Lag '+lag:'Frame lag',525,699,36,white);
  }else{
    rule('split',99,410,1501,410,grid,1);
    tag('gap','Frame lag',767,718,muted,'center',16);
  }
  const x=detail?1259:1345,y=detail?663:717;
  mid('pos','+  Positive',x-82,y,23,aqua);
  mid('neg','−  Negative',x+80,y,23,gold);
};
