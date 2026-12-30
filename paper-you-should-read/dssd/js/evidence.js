// One-based indices into the official strips. Negative values start on the
// corresponding absolute-error image. Manual comparison keeps time fixed.
const forecastMap={
  turbulence:[1,1,1,1,2,5,-7,-7,8],
  sevir:[1,2,3,4,5,6,6],
  bair:[1,2,4,4,4,-4,6,8],
  robonet:[1,4,8,-8,-8,-8,-8]
};
const methods=['DPM','DyDiff','DSSD'],methodColors=[blue,purple,gold];
function forecast(id,k,errors){
  const data=datasets[id],idx=Math.abs(forecastMap[id][k])-1,t=data.frames[idx];
  if(id==='turbulence'&&k<4&&!errors){
    if(k===0||k===2){
      const words=k?['Learning rate','schedules vary']:['Shared encoder','& video U-Net'];
      tag('expt','Training   /   Within each dataset',115,142,muted);
      words.forEach((s,i)=>label('setup'+i,s,109,304+108*i,89,i?aqua:white));
      methods.forEach((m,j)=>mid('method'+m,m,200+j*246,590,39,methodColors[j]));
      sprite('background','turbulence',0,k,1190,388,556);
    }else if(k===1){
      mid('count','50,000',470,366,168,aqua);
      mid('sampling','50',1171,366,168,purple);
      mid('count1','Training updates',470,532,46);
      mid('count2','DDIM steps',1171,532,46);
      rule('compare',858,200,858,625,grid,2);
    }else{
      const ids=['turbulence','sevir','bair','robonet'];
      ids.forEach((name,i)=>{
        const x=209+i*394;
        sprite('sample'+i,name,0,3,x,338,376);
        mid('dataset'+i,datasets[name].name,x,595,39);
      });
    }
    return;
  }
  if(id==='robonet'&&k===6&&errors){midway('included','How do they compare','on the full test set?',gold);return;}
  const zoom=id==='bair'&&[3,4].includes(k)?1.25:id==='sevir'&&k>=4?1.32:id==='turbulence'&&k===7?1.24:id==='robonet'&&k>=4?1.2:1;
  const center={turbulence:[.68,.34],bair:[.58,.51],sevir:[.6,.61],robonet:[.52,.3]}[id];
  const focus=id==='bair'&&k===3?[0]:id==='bair'&&k===4?[0,2]:id==='sevir'&&k===5?[0,2]:id==='sevir'&&k===6?[0,1,3]:
    id==='turbulence'&&k===7?[1,3]:id==='robonet'&&k>=4?[0,3]:null;
  label('dataset',data.name,80,92,54,white,640);
  tag('task',data.observed+' observed    /    '+data.future+' future',800,98,muted,'center',18);
  label('time','Forecast frame '+t,1515,95,40,gold,640,'right');
  ['Ground truth',...methods].forEach((name,j)=>{
    const x=223+385*j,alpha=focus&&!focus.includes(j)?.33:1;
    sprite('forecast'+j,id,errors&&j?j+3:j,idx,x,377,367,errors?1:alpha,zoom,center,errors?0:j*.045);
    mid('method'+j,name,x,616,37,j?methodColors[j-1]:white,360,alpha);
    if(errors&&focus?.includes(j)){
      put('frame/'+id+'/'+j,[x],u=>rect(u-187,190,374,374,methodColors[j-1]||white,3));
    }
    // Locations in the enlarged crops. Keep error magnitudes unobstructed.
    function ring(dx,dy,r){
      put('focus/'+id+'/'+j,[x+dx,377+dy,r],(u,v,a)=>{
        circle(u,v,a*(1.28-.28*reveal),'#030609aa',false,8);
        circle(u,v,a*(1.28-.28*reveal),white,false,3);
      },1,.22);
    }
    if(id==='turbulence'&&k===7&&errors&&[1,3].includes(j))ring(72,-66,45);
    if(id==='sevir'&&k===5&&!errors&&[0,2].includes(j))ring(-58,-19,40);
    if(id==='robonet'&&k===4&&errors&&j===3)ring(-78,-131,49);
    if(id==='bair'&&k===4&&!errors&&[0,2].includes(j)){
      const y=j===0?329:228;
      rule('arm-shadow'+j,x-20,y+47,x+155,y+47,ink,9);
      rule('arm'+j,x-20,y+47,x+155,y+47,white,4);
    }
  });
  const note=errors?'Absolute error    /    Brighter means more error':id==='turbulence'&&k===4?'Lowest clip MAE per method':'Forecast';
  tag('detail',note,80,707,errors?gold:muted,'left',16);
  if(zoom!==1)tag('crop','Detail',1518,706,muted,'right',16);
  put('scrubber'+id,[idx],f=>{
    line(694,704,1354,704,grid,3);
    const at=i=>694+660*(data.frames[i]-1)/(data.future-1);
    const a=Math.floor(f),x=mix(at(a),at(Math.min(a+1,data.frames.length-1)),f-a);
    line(694,704,x,704,gold,3);
    for(let i=0;i<data.frames.length;i++)circle(at(i),704,4,i<=f?gold:subtle);
    node(x,704,gold,8);
  });
}
for(const id in forecastMap)layers[id]=(k,errors)=>forecast(id,k,errors);
const improvement=xs=>100*(1-xs[2]/Math.min(...xs.slice(0,2)));
function legend(cx,y,gap=212){
  methods.forEach((s,j)=>mid('key'+j,s,cx+(j-1)*gap,y,31,methodColors[j]));
}
layers.results=k=>{
  if(k<3){
    const count=[0,8,100][k];
    put('samples',[count],n=>{
      for(let j=0;j<100;j++){
        const x=857+j%10*58,y=125+Math.floor(j/10)*58;
        circle(x,y,13,j<n?gold:'#262d39');
        if(j<n)glow(x,y,30,gold+'36');
      }
    });
    if(!k){
      tag('score','CRPS    /    Full test set',124,191,gold);
      label('all','Every case.',115,315,96);
      label('all2','Every draw.',115,424,96,aqua);
    }else{
      label('n',String(count),117,309,226,gold,680);
      label('type',k===1?'SEVIR & Turbulence':'BAIR & RoboNet',126,498,51);
      tag('per','Samples per input',130,585,muted);
    }
    return;
  }
  // Follow the selected pixel into the observation marker. The density
  // remains an illustration, independent of the selected BAIR clip.
  if(k===3){
    sprite('heroArm','bair',0,3,1131,387,608);
    put('pixel',[1357,317,31],(x,y,r)=>{
      const d=r+(1-reveal)*77;
      circle(x,y,d,ink,false,8);circle(x,y,d,aqua,false,4);
      node(x,y,aqua,6);
    },1,.17);
    label('prompt','Where?',104,350,124,white,710);
    label('follow','One pixel at a time',112,467,46,aqua,530);return;
  }
  if(k===4){
    label('crps','CRPS',113,288,143,gold,690);
    label('one','One pixel',122,444,58);
    label('two','One time step',122,514,58);
    put('dist',[],()=>{
      const seed=seeded(4);
      line(711,513,1482,513,subtle);
      const gauss=x=>Math.exp(-((x-1025)**2)/44700);
      graph(seq(121,i=>[711+i*6.4,513-273*gauss(711+i*6.4)]),purple,4);
      for(let i=0;i<68;i++){
        const v=724+721*seed();
        if(seed()<=gauss(v))circle(v,500-74*seed(),5,purple);
      }
      line(1155,191,1155,532,aqua,4);
      textAt('Observed',1155,146,32,aqua,600,'center');
    });
    put('pixel',[1155,513,0],(x,y,r)=>{
      if(r>1)circle(x,y,r,aqua,false,4);
      node(x,y,aqua,9);
    });
    mid('density','Illustrative predictive distribution',1100,618,32,muted);return;
  }
  if(k===8){midway('miss','What does','CRPS miss?',gold);return;}
  const rows=['sevir','turbulence','bair','robonet'];
  label('score','CRPS',123,103,64,white,680);
  tag('raw','Original resolution    /    Lower is better',1488,107,muted,'right',17);
  legend(814,223,234);
  if(k>5)mid('gain','Reduction',1336,222,29,muted);
  rows.forEach((id,i)=>{
    const d=datasets[id],y=307+98*i,hit=k===5||(k===6)===(i===1),a=hit?1:.27;
    rule('row'+i,127,y-49,1477,y-49,grid,1);
    label('rowname'+i,d.name,128,y,38,white,540,'left',339,a);
    d.crps.forEach((v,j)=>mid('crps'+i+j,v,580+j*234,y,43,j===2?gold:white,220,a));
    if(k>5)mid('gain'+i,fix(improvement(d.crps),1)+'%',1336,y,51,aqua,241,a);
  });
  if(k>5)tag('rel','Reduction from the lower of the two baseline scores',800,704,muted,'center',16);
};
function paths(id,cx,cy,w,h,swap,truth=false){
  put('swap'+id,[cx,cy,w,h,swap],(x,y,d,a,t)=>{
    const l=x-d/2,r=x+d/2;
    [aqua,purple].forEach((col,j)=>{
      const left=y+(j-.5)*a,right=y+mix(j-.5,.5-j,t)*a;
      line(l,left,r,right,col,6);
      node(l,left,col,13);node(r,right,col,13);
      textAt(1-j,l-47,left,36,white,570,'center');
      textAt(1-j,r+47,left,36,white,570,'center');
    });
    if(truth)line(l,y+a*.5+17,r,y+a*.5+17,gold,3,[9,9]);
    textAt('Now',l,y+a*.5+67,25,muted,540,'center');
    textAt('Next',r,y+a*.5+67,25,muted,540,'center');
  });
}
layers.trajectory=k=>{
  const both=k>=3;
  tag('example','Example     /     One pixel, two forecasts',800,77,muted,'center',17);
  if(both)paths('flat',414,356,447,239,0,k>=4);
  paths('mov',both?1186:800,356,both?447:739,239,+(k>=2),k>=4);
  if(k<3)mid('verb',['Two paths','Both stay put','Swap the endpoints'][k],800,670,60,k===2?gold:white);
  else{
    mid('flat','Flat',414,164,42);
    mid('jump','Jumping',1186,164,42);
    if(k===3)mid('same','Same values at each time     →     Same CRPS',800,669,46,gold);
    if(k===4)mid('truth','Ground truth     0 → 0',800,667,45,gold);
    if(k===5){
      mid('jumpLabel','Jump size',613,670,40,muted);
      eq('jump','| x_{2} − x_{1} |',925,670,59,gold);
    }
    if(k===6)mid('abs','| +1 |  =  | −1 |  =  1',800,668,56,gold);
    if(k===7){
      mid('score','0',414,666,85,gold);mid('score2','1',1186,666,85,gold);
      tag('metric','Temporal variogram',800,666,muted,'center',18);
    }
  }
};
layers['video-scores']=k=>{
  if(!k){
    range(5).forEach(i=>{
      const x=272+i*264;
      noisy('lag'+i,i,x,405,250,0);
      mid('time'+i,i?'k + '+i:'k',x,573,29,i?gold:white);
    });
    mid('q','Frame lags 1 to 4',800,147,74,gold);
    rule('span',271,631,1329,631,gold,4);
    return;
  }
  if(k>=5){
    sprite('gripper','robonet',0,7,1153,383,602);
    tag('metric','RoboNet   /   Image quality',113,180,muted);
    label('img','DPM led on',106,328,83);
    label('img1','SSIM & LPIPS',106,438,88,blue);
    if(k===6)label('selection','Best of 100 per metric',112,577,40,gold);
    return;
  }
  const what=k<3?'variogram':'fvd';
  mid('score',k<3?'Temporal variogram':'Fréchet Video Distance',800,107,66);
  ['bair','robonet'].forEach((id,i)=>{
    const d=datasets[id],data=d[what],cx=422+756*i,x0=cx-169;
    mid('task'+id,d.name,cx,223,43);
    data.forEach((v,j)=>{
      const y=326+82*j,col=methodColors[j];
      label('method'+i+j,methods[j],x0-41,y,29,col,590,'right');
      const end=x0+340*(v/Math.max(...data));
      rule('score'+i+j,x0,y,end,y,col,23);
      label('number'+i+j,v,end+25,y,30,white);
    });
    if(k%2===0)mid('gain'+id,'↓ '+fix(improvement(data),1)+'%',cx,607,63,aqua);
  });
  tag('basis',k%2===0?'Relative to DPM    /    Lower is better':'Lower is better    /    Compare within each dataset',800,703,muted,'center',16);
};
layers.horizons=k=>{
  if(!k){
    sprite('callback','bair',0,3,453,392,604);
    label('time','BAIR',896,315,113);
    label('frame','Frame 7',900,449,88,gold);return;
  }
  if(k===1){
    filmStrip('strip','bair',8,-1,371,1421);
    mid('through','15 future frames',800,175,71,white);mid('whole','Across the test set',800,611,46,gold);return;
  }
  tag('paper','BAIR    /    Figure 3b',148,89,muted);
  legend(1205,87,165);
  const n=k===2?1:2,frame=[0,0,7,7,2,10,15][k];
  for(let j=0;j<n;j++){
    const x=n===1?286:165+730*j,w=n===1?1028:547;
    const title=j?'Temporal variogram  ·  Lag 1':'CRPS  ·  8 × 8 max pooling';
    mid('title'+j,title,x+w/2,197,36,white);
    seriesChart('horizon'+n+j,scores[j].map((row,m)=>[row,methodColors[m]]),x,270,w,312,4,13,frame-1-j,1+j,[4,7,10,13]);
  }
  tag('axis','Forecast frame    /    Lower is better    /    Curves redrawn from the paper',800,707,muted,'center',16);
};
