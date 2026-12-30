// Appendix D.2, Table 8. Columns follow the original rounding.
const backbones=[
  ['Video U-Net',[[4.174,.5518,2.339],[4.642,.3911,4.492],[3.975,.5707,2.129]]],
  ['DiT-S/4',[[5.425,.4314,3.559],[5.260,.4383,3.326],[5.211,.5118,2.784]]]
];
layers.backbone=k=>{
  if(!k){midway('change','What if we change','the denoiser?');return;}
  if(k<3){
    tag('back','SEVIR    /    Metrics where DSSD ranked first',800,116,muted,'center',18);
    backbones.forEach(([name],i)=>{
      if(k===1&&i)return;
      const x=k===1?800:457+i*686;
      mid('best'+i,'7 / 7',x,363,182,i?purple:aqua);
      mid('name'+i,name,x,556,49);
    });
    return;
  }
  label('table','SEVIR',131,91,53);
  tag('scope','Table 8   /   Three of seven metrics',1464,94,muted,'right',17);
  const xs=[800,1069,1355];
  ['CRPS ↓','CSI w5 ↑','Variogram ↓'].forEach((word,i)=>mid('metric'+i,word,xs[i],196,32,muted));
  backbones.forEach(([name,rows],b)=>{
    const y=281+235*b;
    rule('rule'+b,130,y-48,1471,y-48,grid);
    label('name'+b,name,130,y+69,36,b?purple:aqua);
    rows.forEach((row,j)=>{
      label('method'+b+j,methods[j],463,y+69*j,31,j===2?gold:muted);
      row.forEach((v,i)=>{
        const focus=j===2;
        mid('value'+b+j+i,fix(v,i===1?4:3),xs[i],y+69*j,focus?43:32,focus?gold:muted,220,focus?1:.77);
      });
    });
  });
};
const entropy=[
  ['SEVIR',purple,[.878,.656,.573,.514,.478]],
  ['Turbulence',aqua,[.979,.976,.978,.980,.981]],
  ['BAIR',blue,[.948,.798,.655,.572,.533]],
  ['RoboNet',gold,[.944,.817,.713,.627,.582]]
];
layers['mode-weights']=k=>{
  if(!k){
    modes.forEach((mode,j)=>wave('m'+j,t=>response(t,mode),131,112+101*j,473,40,palette[j]));
    label('change','How did the',736,279,82);
    label('six','six modes',736,383,93,aqua);
    label('learn','change?',736,487,82);return;
  }
  if(k<3){
    tag('dataset','SEVIR   /   Mode 1 weight',124,211,purple);
    label('updates',k===1?'10,000':'50,000',116,359,144);
    label('training','training updates',125,495,48,muted);
    put('arc',[k===1?.255:.664],p=>{
      const x=1154,y=384,r=218;
      circle(x,y,r,grid,false,34);
      ctx.beginPath();ctx.arc(x,y,r,-tau/4,tau*(p-.25));
      ctx.lineWidth=34;ctx.strokeStyle=purple;ctx.stroke();
      node(x+r*Math.sin(tau*p),y-r*Math.cos(tau*p),white,10);
      textAt(fix(100*p,1)+'%',x,y,100,white,645,'center');
    });
  }else if(k===3){
    label('entropy','Mode weights',119,100,57);
    tag('norm','Normalized entropy',120,175,muted,'left',16);
    mid('meaning','Lower values mean more weight on fewer modes',800,702,35,aqua);
    const rows=entropy;
    rows.forEach(([name,col,values],j)=>{
      label('ds'+name,name,128,296+89*j,35,col);
      label('end'+name,fix(values.at(-1),3),435,296+89*j,34,white,540,'right');
    });
    seriesChart('entropy',rows.map(([,c,v])=>[v,c]),630,156,786,415,.4,1,4,10,[.4,.6,.8,1],10);
    tag('axis','Training updates  /  Thousands',1023,647,muted,'center',16);
  }else{
    const R=k===4?.937:.889;
    tag('pole','Turbulence   /   Mode 1 radius',414,84,aqua,'center',17);
    eq('fixed','γ = 0.5',412,695,38,muted);
    put('radius',[R],r=>{
      circle(412,390,240,grid,false,4);
      circle(412,390,240*.937,subtle,false,1);
      circle(412,390,240*r,aqua,false,3);
      line(412,390,412+240*r,390,aqua,3);
      node(412+240*r,390,aqua,11);
      textAt(fix(r,3),412,321,65,white,624,'center');
    });
    tag('ex','Decay envelope',1145,112,muted,'center');
    for(const [i,r] of [.937,.889].entries()){
      const c=i?gold:aqua,alpha=i===0||k>=5?1:.32;
      wave('env'+i,t=>r**(t*2),827,515,624,275,c,12,alpha);
      mid('info'+i,(i?'50k':'10k')+'   ·   '+fix(r,3),981+i*322,618,34,c,305,alpha);
    }
    if(k===6){
      // Number of steps for the envelope R^lag to reach half its value.
      const half=r=>Math.log(.5)/Math.log(r);
      for(const r of [.937,.889]){
        const x=827+624*half(r)/24;
        rule('half'+r,x,378,x,519,r===.937?aqua:gold,3);
      }
      mid('half','Half-life    '+fix(half(.937),1)+' → '+fix(half(.889),1)+' frames',1144,696,32,gold);
    }else tag('lag','Lag 0 – 24',1144,698,muted,'center',16);
  }
};
const costRows=[
  ['SEVIR',2.22,2.19,2.22,48.8],['Turbulence',1.06,1.07,1.02,18.4],
  ['BAIR',.98,.98,1,11.5],['RoboNet',.82,.83,.86,9.2]
];
layers.cost=k=>{
  const memory=k===1;
  label('cost',memory?'Reserved GPU memory':'Training time',121,110,62);
  tag('units',memory?'All three methods   /   GiB':'Median seconds per update',1475,116,muted,'right',18);
  if(!memory)legend(963,218,252);
  costRows.forEach(([name,...values],i)=>{
    const y=304+92*i;
    label('set'+i,name,127,y,38,white,580,'left',390);
    if(memory){
      rule('mem'+i,543,y,543+values[3]*14.2,y,aqua,24);
      mid('ram'+i,fix(values[3],1),1377,y,43,aqua);
    }else values.slice(0,3).forEach((v,j)=>mid('num'+i+j,fix(v),711+252*j,y,48,methodColors[j],217));
  });
  tag('only','Training only    /    Compare methods within each dataset',800,695,gold,'center',17);
};
layers['time-series']=k=>{
  if(!k){
    seq(3,j=>wave('trace'+j,x=>.6*Math.cos(1.05*x+j*2.2)+.25*Math.sin(x*4.7-j*1.3),162,267,1276,107,palette[j]));
    mid('ts','Time-Series Forecasting',800,496,92);
    tag('seed','3 modes    /    1 training seed',800,625,muted,'center');return;
  }
  const tasks=['Exchange','Solar','Electricity','Traffic','Taxi','Wikipedia'];
  const ranks=[[1,1,1,1,1,2],[1,2,3,3,3,3]];
  tag('rank','DSSD rank among three methods   /   Table 9',800,102,muted,'center',19);
  tasks.forEach((name,j)=>mid('task'+j,name,428+191*j,231,29,white,181));
  ranks.forEach((arr,i)=>{
    if(i&&k===1)return;
    const y=353+i*145;
    label('metric'+i,i?'Variogram':'CRPS',96,y,36);
    arr.forEach((v,j)=>{
      const x=428+191*j;
      put('rank'+i+j,[x,y],(x,y)=>{
        circle(x,y,50,v===1?'#0d3731':'#141922');
        textAt(['','1st','2nd','3rd'][v],x,y,34,v===1?aqua:muted,640,'center');
      });
    });
  });
  mid('summary',['','CRPS     5 of 6','Temporal variogram     1 of 6','Position and change tell different stories.'][k],800,657,44,k===3?gold:aqua);
};
layers.close=k=>{
  if(k<2){
    sprite('heroArm','bair',0,k?7:3,1131,387,608);
    label('prompt',k?'How?':'Where?',104,350,124,white,710);
    label('follow',k?'Motion between steps':'Position at each step',112,467,46,k?gold:aqua,530);
  }else if(k===2){
    mid('time','Temporal correlations',800,164,76);
    filmStrip('course','bair',8,-1,398,1450);
    tag('source','BAIR   /   Ground truth',800,637,aqua,'center');
  }else if(k===3){
    // Recall the two mixed terms and the shared state-space model from the method.
    mid('forward','Forward diffusion',800,69,48,aqua);
    branchesFormula(3);
  }else if(k===4){
    aurora(2.86,1111,404,.91);
    label('acronym','DSSD',105,312,157,aqua,750);
    label('task','Spatiotemporal prediction',112,458,57,white,560);
  }else{
    tag('venue','ICLR 2027     /     DSBA Lab',114,k===5?124:162,aqua);
    if(k===5){
      label('acronym','DSSD',106,242,119,aqua,750);
      label('model','A learnable state-space model',112,363,54,white,600,'left',835);
      label('forward','in forward diffusion',112,430,54,white,600);
    }else if(k===6){
      label('acronym','DSSD',106,336,161,white,707,'left',795);
    }else{
      label('thanks','Thanks for',106,273,109,white,707,'left',795);
      label('watching','watching.',106,378,109,aqua,707,'left',795);
    }
    label('link','Paper, code, and demos',115,k===5?552:495,k===5?39:49,k===5?muted:white);
    label('url','dsba-lab.github.io/DSSD/',115,k===5?614:563,42,aqua,490);
    put('qr',[],()=>{
      rect(1010,175,425,425,white,0,5);
      ctx.drawImage(art.qr,1025,190,395,395);
    });
  }
};
