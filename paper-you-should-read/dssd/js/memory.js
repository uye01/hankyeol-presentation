// Charts are functions of the same quantities used by the narration.
// Objects that keep their key move continuously between successive cues.
function seriesChart(id,series,x,y,w,h,lo,hi,cursor,start,ticks,step=1){
  const n=series[0][0].length, X=t=>x+w*t/(n-1), Y=v=>y+h*(hi-v)/(hi-lo);
  // A separate endpoint lets each filter extend from its own forecast window.
  const ends=series.map(([,,,end=cursor])=>end);
  put('chart/'+id,[cursor,...ends],(t,...limits)=>{
    for(const tick of ticks){
      line(x,Y(tick),x+w,Y(tick),tick===0?subtle:grid);
      textAt(tick+'',x-24,Y(tick),24,muted,470,'right');
    }
    for(let i=0;i<n;i++){
      if(n>10&&i%2===1&&i!==n-1)continue;
      textAt(String(start+i*step),X(i),y+h+37,23,muted,510,'center');
    }
    line(X(t),y,X(t),y+h,subtle,1.6,[6,6]);
    for(const [s,[row,col,last=n-1,stop]] of series.entries()){
      const end=limits[s]*(stop===undefined?1:reveal);
      if(stop!==undefined&&end===0)continue;
      // Only the lags inside the forecast window occur in the actual noise draw.
      const stroke=(pts,color,size)=>{
        graph(pts.slice(0,last+1),color,size);
        if(pts.length>last+1)graph(pts.slice(last),color,size,[13,11]);
      };
      const pts=row.map((v,i)=>[X(i),Y(v)]);
      if(stop===undefined)stroke(pts,col+'56',3);
      const j=Math.floor(end),top=[X(end),Y(mix(row[j],row[j+1]??row[j],end-j))];
      stroke([...pts.slice(0,j+1),top],col,5);
      pts.forEach(([a,b],i)=>{if(i<=end&&i<=last)circle(a,b,4,col);});
      node(...top,col,8);
    }
  });
}
function matrix(id,values,cx,cy,side,row=-1,col=-1,withNumbers=false,alpha=1){
  const n=values.length;
  put('matrix/'+id,[cx,cy,side,...values.flat()],(x,y,d,...cells)=>{
    const w=d/n,left=x-d/2,top=y-d/2,opacity=ctx.globalAlpha;
    cells.forEach((v,i)=>{
      const r=Math.floor(i/n),c=i%n,u=left+c*w,vv=top+r*w;
      ctx.globalAlpha=opacity*clamp(reveal*2-(r+c)/(2*n));
      rect(u+1,vv+1,w-2,w-2,'#10151c');
      const color=v<0?gold:aqua;
      rect(u+1,vv+1,w-2,w-2,color+aligned(Math.round(235*Math.pow(clamp(Math.abs(v)),.68)).toString(16)));
      if(withNumbers&&Math.abs(v)>.0049){
        textAt(fix(v),u+w/2,vv+w*.52,w*.285,Math.abs(v)>.42?ink:white,635,'center',w*.91);
      }
    });
    ctx.globalAlpha=opacity;
    if(row>=0)rect(left+Math.max(0,col)*w,top+row*w,col>=0?w:d,w,white,4,1);
  },alpha);
}
function stems(id,vals,x,y,width,h,focus=-1,alpha=1){
  put('stems/'+id,[x,y,width,h,...vals],(left,base,span,height,...data)=>{
    const spacing=span/data.length;
    line(left,base,left+span,base,subtle);
    data.forEach((v,j)=>{
      const u=left+(j+.5)*spacing,c=v<0?gold:aqua;
      const a=ctx.globalAlpha;
      if(focus>=0&&j!==focus)ctx.globalAlpha*=.36;
      const end=base-height*v*clamp(1.45*reveal-.45*j/data.length);
      line(u,base,u,end,c,Math.min(27,spacing*.45));
      if(Math.abs(v)>.003)circle(u,end,3,c);
      ctx.globalAlpha=a;
    });
  },alpha);
}
function wave(id,fn,x,y,width,h,col=aqua,until=12,alpha=1){
  put('wave/'+id,[x,y,width,h,until],(u,v,w,a,end)=>{
    line(u,v,u+w,v,grid);
    const at=t=>[u+w*t/12,v-a*fn(t)];
    end*=reveal;
    graph(seq(241,i=>at(i*end/240)),col,4);
    for(let i=0;i<=end;i++)circle(...at(i),4.3,col);
    node(...at(end),col,6);
  },alpha);
}
function branchesFormula(k){
  const show=k>=2;
  tag('step','Diffusion step    /    t',800,133,muted,'center');
  eq('z','z_{t} =',403,332,99);
  eq('s','s_{t}',634,332,99);
  eq('x',show?'x̃':'x',729,332,109,aqua);
  eq('plus','+',870,332,86);
  eq('sigma','σ_{t}',1030,332,99);
  eq('epsilon',show?'ε̃':'ε',1140,332,109,purple);
  if(k===1){
    eq('sdef','s_{t}² = ᾱ_{t}',615,493,53,muted);
    eq('sigdef','σ_{t}² = 1 − ᾱ_{t}',1103,493,53,muted);
    return;
  }
  for(const [x,col,str] of [[733,aqua,'Mixed signal'],[1146,purple,'Mixed noise']]){
    rule('mark'+x,x-33,413,x+33,413,col,4);
    if(k===2)mid(str,str,x,480,36,col);
    else rule('path'+x,x,428,940,565,col,3);
  }
  if(k>=3){
    mid('ssm','One state-space model',940,615,48,white);
    if(k===4)mid('joint','Trained jointly with the denoiser',940,691,31,muted);
  }
}
layers.bridge=k=>{
  if(!k)midway('bridge','How do we learn','these patterns?');
  else if(k<5)branchesFormula(k);
  else{
    tag('all','Mixed noise variance   /   Every frame',800,157,purple,'center');
    range(8).forEach(j=>{
      const x=240+160*j;
      rule('base'+j,x,570,x,280,j?purple:gold,28);
      mid('var'+j,'1',x,236,41,j?purple:gold);
      mid('frame'+j,j?'k = '+(j+1):'First',x,630,30,j?muted:gold);
    });
  }
};
const block=(a,n)=>a.slice(0,n).map(row=>row.slice(0,n));
layers.coordinate=k=>{
  if(k<=2){
    if(!k)noisy('encode',3,363,368,460,0);
    else if(k===1)tag('toy','Example     /     Five future frames',800,129,gold,'center');
    else{
      tag('loc','Feature grid    /    A',967,92,gold,'center');
      tag('draws','Independent noise',1255,92,purple,'center');
      label('draws','Five frames.',130,312,80);
      label('draws2','Five draws.',130,410,80,purple);
      tag('toy','Example    /    One channel',137,526,muted,'left',17);
    }
    for(let j=0;j<(k?5:1);j++){
      const seed=seeded(5345+j),cells=seq(100,()=>seed());
      put('latents'+j,k===2?[967,195+j*96,82]:[k?250+275*j:1155,377,k?240:460],(cx,y,w)=>{
        const d=w/10;
        cells.forEach((v,i)=>rect(cx-w/2+(i%10)*d,y-w/2+Math.floor(i/10)*d,d-2,d-2,blue+aligned(Math.round(20+v*191).toString(16))));
        if(k)rect(cx-2*d,y-d,d-1,d-1,gold,Math.min(4,d*.32));
      });
    }
    if(!k)mid('enc','Encoder  →',756,380,41,muted);
    if(k<2){
      mid('loc',k?'Same channel, same location A':'Feature grid',k?800:1155,666,44,k?gold:aqua);
      return;
    }
  }
  const B=k===5,nums=B?[-.30,.90,.50,-.25,.40]:[.60,-.40,.10,.55,-.80], firstOnly=k===4;
  const x=k===2?1255:395;
  if(k>2)tag('input','Location '+(B?'B':'A'),x,92,gold,'center');
  if(k>=3){
    tag('wm','Temporal mixing    /    W',833,92,aqua,'center');
    matrix('W5',block(W,5),833,387,480,firstOnly?0:-1,-1,true);
    tag('out','Output',1290,92,purple,'center');
    for(const [j,x] of [524,1163].entries()){
      put('flow'+j,[x,firstOnly?195:387],(cx,y)=>{
        const tip=cx-36+72*reveal;
        line(cx-36,y,tip,y,white,4);
        graph([[tip-12,y-12],[tip,y],[tip-12,y+12]],white,4);
      });
    }
    if(firstOnly)mid('same','1.00 × 0.60  =  0.60',825,700,43,gold);
    else if(B)mid('share','Same W at every location',816,699,36,aqua);
    else eq('apply','W ε = ε̃',825,696,48,white);
  }
  nums.forEach((v,j)=>{
    const y=195+j*96,op=firstOnly&&j?.26:1;
    mid('j'+j,'k = '+(j+1),k===2?769:x-171,y,29,muted,120,op);
    label('in'+j,fix(v),x,y,48,firstOnly?gold:k===2?purple:white,610,'center',165,op,k===2?.34+j*.055:0);
    if(k>=3)mid('out'+j,fix(nums.reduce((s,t,i)=>s+t*W[j][i],0)),1290,y,48,firstOnly?gold:purple,165,op);
  });
};
layers.state=k=>{
  if(!k){midway('trace','Memory','↓   Correlation');return;}
  const vals=seq(13,i=>response(i,pulseMode));
  if(k<4){
    tag('in','Pulse',134,130,gold);stems('pulse',[1,...range(12).fill(0)],375,201,1050,118);
    tag('t','Video frames   →',1420,246,muted,'right',16);
    if(k===1)return;
    eq('state','h_{k} = Ā h_{k−1} + b̄ e_{k}',805,382,70);
    if(k===3){
      rule('carry',676,445,902,445,gold,4);
      mid('car','Carry the previous state',788,500,35,gold);
    }
    tag('read','Response',130,633,aqua);
    stems('res',vals,375,637,1050,100);
  }else if(k===4){
    tag('a','Diagonal transition',411,105,aqua,'center');
    // Schematic. Each diagonal entry updates only its own state component.
    put('diagonal',[],()=>{
      const n=6,d=74;
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const x=411+(j-2.5)*d,y=389+(i-2.5)*d;
        const on=i===j,focus=on&&i===1;
        rect(x-35,y-35,70,70,focus?gold:on?'#19483f':'#10171d');
        if(on)mathAt('p_{'+(i+1)+'}',x,y,35,focus?ink:aqua,'center');
        else textAt('0',x,y,24,'#607083',470,'center');
      }
    });
    tag('focus','One component   /   After the pulse',1115,218,gold,'center',17);
    eq('single','h_{2,k} = p_{2} h_{2,k−1}',1115,362,68,white);
    mid('independent','No mixing between components',1115,484,34,muted);
    tag('diagram','Schematic',411,676,muted,'center',16);
  }else{
    if(k===5)eq('y','y_{k} = c^{T} h_{k}',800,164,66);
    else mid('m','One mode',800,154,90);
    stems('res',vals,167,487,1266,210);
    tag('neg','Negative',800,695,gold,'center');
    tag('pos','Positive',800,322,aqua,'center');
  }
};
// Both rotations and the projected waveform are driven by one fractional lag.
function plane(x,y,r){
  circle(x,y,r,grid,false,3);circle(x,y,r*.5,'#19232c',false,2);
  line(x-r-21,y,x+r+20,y,subtle);line(x,y-r-20,x,y+r+20,subtle);
  textAt('Re',x+r+34,y+1,23,muted);textAt('Im',x+16,y-r-24,23,muted);
  textAt('1',x+r,y+23,21,subtle,550,'center');
}
layers['complex-mode']=k=>{
  const theta=pulseMode[1]*Math.LN2,R=Math.exp(-pulseMode[0]*Math.LN2/2);
  const f=t=>response(t,pulseMode);
  if(!k){
    mid('why','Why does it change sign?',800,189,80);
    wave('response',f,204,475,1192,190,gold);
    return;
  }
  const end=[0,1,0,1,1,1,1,2,12][k],cx=392,cy=367,r=255;
  put('plane',[end,k===2||k===3?0:theta,k===3?R:1],(lag,angle,radius)=>{
    plane(cx,cy,r);
    const pos=(t,s=1)=>[cx+r*R**t*Math.cos(angle*t),cy-s*r*R**t*Math.sin(angle*t)];
    if(k===3)circle(cx,cy,r*radius,gold,false,3);
    if(k===4){
      ctx.beginPath();ctx.arc(cx,cy,90,0,-angle,true);ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.stroke();
    }
    for(const s of k>=5?[1,-1]:[1]){
      const col=s===1?aqua:purple,[x,y]=pos(lag,s);
      graph(seq(121,j=>pos(j*lag/120,s)),col+'99',3);
      line(cx,cy,x,y,col,3);
      if(k>=6)line(x,y,x,cy,gold,2,[7,7]);
      node(x,y,col,11);
      if(k<6&&k!==2)mathAt(k===3?'R':s===1?'p':'p^{∗}',x+18,y+(s===1?-27:34),34,col);
    }
    if(k>=6){
      const rx=pos(lag)[0];
      line(cx,cy,rx,cy,gold,4);
      node(rx,cy,gold,11);
    }
  });
  tag('ex','Example    /    γ = 0.5',cx,694,muted,'center',18);
  if(k<=2){
    tag('pole','One step',1120,187,aqua,'center');
    eq('def','p = exp(Δλ)',1120,307,79);
    if(k===2){
      eq('lambda','λ = −a / 2 + iω',1120,441,63,aqua);
      eq('delta','Δ = −log(1 − γ)',1120,563,46,muted);
    }
  }else if(k<=5){
    const word=['Radius','Angle','Conjugate pair'][k-3];
    tag('label',word,1119,211,muted,'center');
    mid('main',['0.874','57°','p   &   p*'][k-3],1119,356,132,k===5?white:gold);
    eq('param',['R = exp(−aΔ / 2)','θ = ωΔ','p = R exp(iθ)'][k-3],1119,511,52,aqua);
  }else{
    eq('proj','( p^{ℓ} + (p^{∗})^{ℓ} ) / 2  =  R^{ℓ} cos(ℓθ)',1133,154,48,white,738);
    if(k>=7)put('projection',[end],t=>{
      const x=805+669*t/12;
      line(x,cy,x,cy-f(t)*163,gold,3,[6,5]);
    });
    wave('response',f,805,cy,669,163,gold,end);
    put('realLag',[end],t=>textAt('Lag   '+Math.round(t),1136,619,39,gold,610,'center'));
    tag('label','Real component',1136,686,muted,'center',17);
  }
};
layers['pole-map']=k=>{
  const focus=[-1,-1,-1,0,1,5][k],cx=k?392:800,cy=385,r=253;
  tag('paper','Figure 2c    /    Illustrative poles',cx,55,muted,'center',17);
  put('planeFig',[cx],u=>plane(u,cy,r));
  points.forEach(({re,im,R,theta},j)=>{
    const col=palette[j],a=focus===-1||focus===j?1:.18;
    put('pair'+j,[cx],u=>{
      const x=u+r*re,y=cy-r*im;
      if(j===focus)line(u,cy,x,y,col,4);
      node(x,y,col,10);circle(x,2*cy-y,10,col,false,4);
      textAt(j+1,x+(re>0?24:-25),y,24,col,640,'center');
    },a);
    if(!k)return;
    const y=120+104*j;
    mid('m'+j,''+(j+1),815,y,34,col,48,a);
    wave('pole'+j,t=>R**t*Math.cos(t*theta),876,y,434,40,col,12,a);
    mid('rad'+j,fix(R,3),1410,y,32,col,125,a);
  });
  if(k){
    tag('wave','Real response   /   lag 0 – 12',1093,45,muted,'center',16);
    tag('rad','Radius',1410,45,muted,'center',16);
  }
  if(k===2)mid('unit','R < 1',cx,701,40,aqua);
};
layers.modes=k=>{
  if(k<5){
    tag('exm',k?'Illustration':'Video model   /   Six modes',379,64,muted,'center',17);
    modes.forEach((m,i)=>{
      const y=137+i*100,alpha=k===1&&i!==1?.2:1;
      mid('m'+i,String(i+1),108,y,32,palette[i],77,alpha);
      wave('m'+i,t=>response(t,m),157,y,511,42,palette[i],12,alpha);
    });
    if(k<2){
      mid('six',k?'02':'06',1101,340,243,k?gold:white);
      mid('which',k?'The wave we traced':'Damped waves',1101,531,47);
      if(!k)eq('emaCase','DyDiff    ·    1 mode,   a_{1} = 1,   ω_{1} = 0',1101,665,36,muted,722);
    }else{
      const words=['Decay rate','Frequency','Mixing weight'];
      range(3).forEach(i=>{
        const col=i===k-2?gold:i<k-2?white:subtle;
        eq('symbol'+i,['a_{n}','ω_{n}','r_{n}'][i],871,193+112*i,63,col);
        label('param'+i,words[i],958,193+112*i,55,col);
      });
      rule('parameter',792,193+(k-2)*112-37,792,193+(k-2)*112+37,gold,6);
      eq('sum','ũ_{ℓ} = ∑ r_{n} exp(−a_{n}ℓΔ / 2) cos(ω_{n}ℓΔ)',1118,594,42,aqua,775);
      if(k===4)eq('softmax','r = softmax(v)',1118,679,35,muted);
    }
    return;
  }
  if(k===5){
    mid('params','18',800,316,323,aqua);
    mid('group','6 modes   ×   3 learned parameters',800,563,55);
  }else if(k<8){
    tag('ex','Example    /    One mode, fixed parameters',800,85,muted,'center',18);
    eq('step','Δ = −log(1 − γ)',k===6?800:465,k===6?305:225,k===6?110:60,white);
    eq('pole','p = exp(Δλ)',k===6?800:1135,k===6?497:225,k===6?87:60,aqua);
    if(k===6){
      mid('change','Noise level    →    Step size    →    Pole',800,663,37,muted);
      return;
    }
    for(const [j,g] of [.5,.9].entries()){
      const x=465+670*j,dt=-Math.log1p(-g),col=j?gold:aqua;
      wave('level'+j,t=>response(t,pulseMode,dt),x-264,467,528,131,col);
      eq('gamma'+j,'γ = '+fix(g),x,654,45,col);
    }
  }else{
    eq('normalize','u = ũ / ‖ũ‖_{2}',k===8?516:800,141,69,white);
    if(k===8)eq('unit','∑ u_{ℓ}² = 1',1097,141,70,aqua);
    const norm=Math.hypot(...seq(640,i=>mixture(i)));
    if(k===8)wave('weighted',t=>mixture(t)/norm,191,465,1218,235,aqua);
    else stems('u',seq(16,i=>mixture(i)/norm),170,468,1260,248);
    tag('detail','Normalized memory kernel     /     Example',800,695,muted,'center',18);
  }
};
