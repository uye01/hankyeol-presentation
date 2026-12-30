// The worked example uses the illustrative six-mode filter throughout.
layers.memory=k=>{
  const g=.5;
  const v=impulse(g).slice(0,16);
  if(k===0)v[0]=0;
  if(k<3){
    eq('past','w_{k} = √{1 − γ} u_{k−1}     (k ≥ 1)',k?1054:800,153,56,aqua);
    if(k)eq('now','w_{0} = √{γ}',377,153,60,gold);
    stems('filter',v,174,480,1252,304);
    if(k)mid('now','Now',213,562,29,gold);
    mid('older','←  One frame back',459,562,27,aqua);
    if(k===2)tag('steady','Independent inputs   /   Unit variance   /   Long sequence',800,699,muted,'center',17);
    return;
  }

  if(k===5){
    tag('schedule','During denoising',800,133,muted,'center');
    mid('share','The current input contributes more',800,279,70);
    put('trend',[],()=>{
      const end=292+1016*reveal;
      line(292,453,1308,453,grid,6);
      line(292,453,end,453,gold,7);
      graph([[end-25,428],[end,453],[end-25,478]],gold,7);
    });
    mid('noisy','Noisier',292,553,36,muted);
    mid('clean','Cleaner',1308,553,36,white);
    eq('current','w_{0}² = γ',800,553,49,gold);
    return;
  }
  tag('ex','Example    /    Variance from the current frame',800,90,gold,'center');
  put('share',[g],v=>{
    textAt(fix(100*v,0)+'%',800,291,184,gold,690,'center');
    rect(244,440,1112,22,'#17212e');
    rect(244,440,1112*v,22,gold);
    if(k>3)rect(244+1112*v,440,1112*(1-v),22,aqua);
    node(244+1112*v,451,white,9);
  });
  // The upper bar accounts for all inputs. Each lower bar is a squared
  // coefficient, so the sign colors used by the preceding filter no longer apply.
  eq('new','w_{0}² = γ = '+fix(g),471,536,48,gold);
  if(k===3)eq('weight','w_{0} = √{0.50} ≈ '+fix(v[0]),1116,536,48,white);
  else eq('rest','1 − γ = '+fix(1-g),1160,536,48,aqua);
  put('contributions',v.map(x=>x*x),(...terms)=>{
    line(244,682,1356,682,grid);
    terms.forEach((value,i)=>{
      const h=value*83*reveal;
      if(h>.01)rect(266+i*69,682-h,25,h,i?aqua:gold);
    });
  });
  tag('contributions','Variance contributions   /   First 16 inputs',800,719,muted,'center',15);
};
layers.lag=k=>{
  const lag=k<4?0:k===4?1:2;
  if(k===7){
    matrix('J',J,1128,385,542,-1,-1,true);
    label('map','Correlation',122,300,87);
    eq('J','J_{ij} = κ_{|i−j|}',414,438,76,aqua);
    tag('ex','Example    /    γ = 0.5',127,560,muted);
    return;
  }
  tag('ex','Example   /   γ = 0.5',121,84,muted);
  if(k>1)eq('corr','κ_{d} = ∑ w_{k} w_{k+d}',800,95,56);
  const n=12,dx=90,left=308;
  tag('shown','First terms shown',1488,85,muted,'right',16);
  put('slideFilter',[lag],shift=>{
    for(let j=0;j<n;j++)line(left+(j+.5)*dx,166,left+(j+.5)*dx,523,'#1b242e',1.6,[7,7]);
    const draw=(base,slide)=>{
      line(left,base,left+n*dx,base,subtle);
      for(let j=0;j<n+2;j++){
        const v=w[j],x=left+(j+.5-slide)*dx;
        if(x<left||x>left+n*dx)continue;
        const c=v<0?gold:aqua;
        rect(x-17,Math.min(base,base-v*145),34,Math.abs(v*145),c);
      }
    };
    draw(291,0);
    if(k)draw(462,shift);
    if(k>=2)for(let j=0;j<n;j++){
      const product=w[j]*w[j+Math.round(shift)];
      if(Math.abs(product)<.005)continue;
      const x=left+(j+.5)*dx;
      textAt(fix(product),x,555,24,product<0?gold:aqua,600,'center');
      if(k>=5&&j<2)rect(x-39,173,78,414,gold,2,6);
    }
  });
  eq('w','w_{k}',195,282,46);
  if(k)eq('w2',lag?'w_{k+'+lag+'}':'w_{k}',195,449,46);
  if(k>1)mid('prod','Products',197,554,27,muted);
  if(k>=3){
    const result=lag===1?'+0.35':lag===2?'−0.32':'1.00';
    mid('lag','Lag   '+lag,615,664,47);
    mid('c',k===5?'?':result,969,665,82,lag===2?gold:aqua);
  }
};
layers.cholesky=k=>{
  if(!k){midway('boundary','What about','the first frame?',gold);return;}
  if(k===3){
    matrix('J',J,470,385,530,-1,-1,true);
    label('goal','Unit variance',858,314,78);
    label('goal2','from frame one',858,414,76,aqua);
    return;
  }
  const correct=k>=4;
  const A=correct?W:seq(8,i=>seq(8,j=>i>=j?w[i-j]:0));
  tag('method',correct?'Cholesky factor   /   W':'Zero initial state   /   γ = 0.5',433,83,correct?aqua:gold,'center',18);
  matrix('finite',A,433,386,480,k===2||k===5?0:k===6?4:-1,-1,true);
  if(k===5){
    tag('A','Location A    /    First frame',1114,216,gold,'center');
    eq('pass','1 × 0.60',1114,360,90);
    mid('out','= 0.60',1114,501,98,aqua);
  }else if(k===4||k===6){
    eq('chol',k===4?'W = chol(J)':'W_{ij} = 0   for   j > i',1107,320,69,white,696);
    mid('lower',k===4?'Lower triangular':'Current and past inputs',1107,468,42,aqua);
  }else{
    tag('var','Noise variance  /  Frame',1125,83,muted,'center',18);
    A.forEach((row,j)=>{
      const y=176+j*60,v=row.reduce((sum,x)=>sum+x*x,0),c=correct?aqua:j?muted:gold;
      mid('index'+j,''+(j+1),823,y,25,muted);
      rule('bound'+j,881,y,1300,y,grid,16);
      rule('var'+j,881,y,881+419*v,y,c,16);
      mid('num'+j,fix(v),1381,y,30,c);
    });
  }
  if(k===2){
    rule('first',818,205,1450,205,gold,3);
    eq('firstVar','w_{0}² = γ = 0.50',1114,688,46,gold);
  }
  if(k===7)eq('factor','J = W W^{T}',800,694,52,aqua);
};
layers.branches=k=>{
  if(!k){midway('observed','The signal has a history.','What about the noise?',purple);return;}
  if(k===1){
    tag('ex','Example',800,98,gold,'center');
    range(5).forEach(i=>{
      noisy('hist'+i,i+1,264+268*i,365,248,0);
      mid('k'+i,i<2?'Observed '+(i+1):'Future '+(i-1),264+i*268,546,30,i<2?aqua:purple);
    });
    rule('sep',666,156,666,605,white,2);
    return;
  }
  const cx=k<=3?800:438,x=cx-250;
  matrix('whole',block(W,5),cx,390,500,2,k===5?2:-1,true);
  tag('whole','Signal    /    Row 3',cx,81,aqua,'center');
  if(k>=3){
    rule('split',x+200,140,x+200,640,white,3);
    rule('split2',x,340,x+500,340,white,3);
    mid('H','H  ·  History',x+100,686,27,aqua);
    mid('G','G  ·  Future',x+350,686,27,purple);
  }
  if(k<4)return;
  if(k===5){
    tag('G0','If we used G for noise',1136,216,gold,'center');
    mid('weight','0.81² ≈ 0.66',1136,358,94,gold);
    mid('meaning','Variance in frame one',1136,491,43);
  }else{
    tag('future','Noise    /    Row 1',1150,81,purple,'center');
    matrix('B',block(W,3),1150,490,300,0,k===6?0:-1,true);
    rule('same',716,390,966,390,gold,2);
    mid('time','Same frame',841,351,29,gold);
    mid('B','B  ·  Future only',1150,686,27,purple);
    if(k===6)mid('unit','1² = 1',1150,226,70,purple);
  }
};
layers.process=k=>{
  if(!k){branchesFormula(2);return;}
  if(k===5){
    tag('sample','Training    /    Randomly chosen noise level',800,104,muted,'center',18);
    noisy('clean',3,384,385,418,0);
    noisy('mixed',3,1216,385,418,.59,42);
    mid('one','→',800,366,124,aqua);
    eq('t','t',800,297,58);
    mid('ex','One draw from the conditional Gaussian',800,683,43);
    return;
  }
  const merge=k>=3;
  const x=merge?686:804,y=merge?265:232;
  if(merge){
    eq('z','z_{t} = s_{t}',364,y,74);
    eq('plus','+ σ_{t}',1011,y,74);
  }else eq('xt','x̃  =',530,y,82);
  eq('Hx',merge?'(Ho + Gx)':'Ho + Gx',x,y,78,aqua);
  if(k>=2){
    if(!merge)eq('et','ε̃  =',530,486,82);
    eq('Be','Bε',merge?1212:735,merge?y:486,78,purple);
  }
  if(k===2)eq('variance','Var[(Bε)_{k}] = 1',1183,486,47,purple);
  if(k===3){
    mid('s','Mixed signal',686,398,32,aqua);
    mid('n','Mixed noise',1214,398,32,purple);
  }else if(k===4){
    eq('normal','z_{t} | o, x  ∼  N( s_{t}(Ho + Gx),  σ_{t}^{2} B B^{T} )',800,468,57);
    eq('variance','Var[σ_{t} (Bε)_{k}] = σ_{t}²',800,630,48,purple);
  }
};
layers.training=k=>{
  if(k===0){
    noisy('noisy',3,394,389,510,.47);
    tag('training','Denoiser',1060,186,muted,'center');
    eq('denoise','f_{θ}(z_{t}, o, t)',1060,325,82);
    eq('target','Target   Bε',1060,515,70,purple);
    return;
  }
  if(k<=2){
    tag('shared','18 shared parameters',800,113,gold,'center');
    const targets=[415,1185];
    targets.forEach((x,i)=>{
      const col=i?purple:aqua;
      put('grad'+i,[k===2?1:0],f=>{
        line(800,170,x,332,col,2.5);
        if(f)node(mix(x,800,f),mix(332,170,f),gold,11);
      });
      mid('role'+i,i?'Target':'Input',x,386,34,col);
      eq('val'+i,i?'Bε':'z_{t}',x,462,65,col);
    });
  }else{
    eq('unit','Var[(Bε)_{k}] = 1',800,323,102,purple);
    tag('all','Every future frame',800,173,white,'center');
  }
  eq('loss','L = E ‖ f_{θ}(z_{t}, o, t) − Bε ‖^{2}',800,k===3?541:636,k===3?77:65);
};
layers.sampling=k=>{
  if(k===7){
    filmStrip('sample','bair',8,-1,377,1432,0,3);
    mid('clean','Decode the clean forecast',800,138,68,aqua);
    tag('example','BAIR    /    Selected DSSD forecast',800,646,muted,'center',16);
    return;
  }
  const step=sevirSteps[[20,20,20,20,20,14,5][k]];
  tag('grid','SEVIR     /     B at step '+step[0],1182,97,purple,'center',18);
  matrix('schedule',cholesky(covariance(step[1].slice(0,6))),1182,384,453);
  tag('id','DDIM    /    Sampling',114,123,aqua);
  if(k<2){
    label('once',k?'No fresh':'One initial',103,300,93);
    label('draw',k?'noise':'draw',103,414,93,purple);
    eq('start','ε ∼ N(0, I)',285,582,52);
    if(!k)eq('initial','→   Bε',562,582,57,purple);
  }else if(k<5){
    eq('noise','ε̂_{c} = f_{θ}(z_{t}, o, t)',485,245,62,purple);
    eq('signal',k===2?'z_{t} − σ_{t} ε̂_{c}':'G x̂ = (z_{t} − σ_{t} ε̂_{c}) / s_{t} − Ho',485,395,56,aqua,792);
    if(k===4)eq('solve','B ε̂ = ε̂_{c}',485,534,61,purple);
  }else{
    eq('recombine','s′ ( H′o + G′x̂ )',470,325,71,aqua);
    eq('noise2','+  σ′ B′ ε̂',470,450,71,purple);
    mid('next','Next step',470,600,36,muted);
  }
  tag('caption','Illustrative transition',1182,683,muted,'center',16);
};
layers.consistency=k=>{
  tag('sample','One ideal step   /   Two equally likely possibilities',800,91,muted,'center',18);
  if(k===1||k===2)mid('shared','Same noisy input',241,286,31,white);
  if(k===4)mid('avg','Conditional mean',1155,353,30,gold);
  put('paths',[k?1:0,k===5?75:0,k>=4?1:0,k>=2?1:0],(joined,d,show,labeled)=>{
    const start=391+d;
    [aqua,purple].forEach((col,i)=>{
      const sign=i*2-1,sy=start+sign*(1-joined)*140,y=351+sign*159+d;
      graph([[241,sy],[1369,y]],col,4);
      node(241,sy,white,10);node(1369,y,col,10);
      if(labeled)mathAt(i?'x₂, ε₂':'x₁, ε₁',825,(sy+y)/2+sign*46,36*labeled,col);
    });
    if(show){
      line(1369,192+d,1369,510+d,subtle,2,[7,7]);
      ctx.save();ctx.translate(1369,351+d);ctx.rotate(show*Math.PI/4);ctx.scale(show,show);
      rect(-14,-14,28,28,gold);ctx.restore();
    }
  });
  mid('start','Current',241,637,32,muted);
  mid('next','Next step',1369,637,32,muted);
  if(k>=3)eq('means',k===3?'E[Bε | z_{t}, o]':'E[z_{t′} | z_{t}, o]',800,657,48,gold);
};
layers.information=k=>{
  if(!k){midway('info','Does mixing reveal','more information?');return;}
  if(k===5){
    tag('proof','Fixed history and noise level',800,105,muted,'center',18);
    mid('result','No extra information.',800,250,97);
    rule('split',737,397,737,647,grid,2);
    mid('task','Denoising target',404,436,42,aqua);
    eq('task','ε   →   Bε',404,562,70,white);
    mid('path','Sampling path',1127,436,42,purple);
    eq('path','(H, G, B)   →   (H′, G′, B′)',1127,562,51,white,670);
    return;
  }
  tag('proof','Thought experiment   /   Fixed history and noise level',800,119,muted,'center',18);
  if(k===1){
    mid('target','Match the distribution',800,312,80);
    eq('condition','q(z_{t} | x, o)',800,486,81,aqua);
    return;
  }
  eq('standard','G z_{t}^{std}',k>2?488:800,315,79,aqua);
  if(k>=3)eq('extra','+ H (s_{t} o + σ_{t} ξ)',971,315,79,purple);
  if(k===2)mid('std','Standard noisy sample',800,492,44,muted);
  if(k===3)mid('source','Observations and independent noise',973,490,38,purple);
  if(k===4){
    eq('cov','GG^{T} + HH^{T} = BB^{T}',800,491,60,white);
    mid('xi','ξ    ·    Independent noise for this proof only',800,636,38,purple);
  }
};
layers.learned=k=>{
  if(k===5){
    label('ask','Better',113,315,114);
    label('what','forecasts?',113,448,114,aqua);
    for(const [j,id] of ['sevir','turbulence'].entries()){
      const x=949+j*374;
      sprite('preview'+id,id,0,3,x,355,353,1,1,[.5,.5],.12*j);
      mid('dataset'+id,datasets[id].name,x,594,37,j?aqua:purple);
    }
    return;
  }
  if(k===0){
    midway('patterns','Six modes.','Two noise patterns.');
    return;
  }
  tag('step','Learned noise correlation    /    Step 477',133,92,muted,'left',18);
  const t=[0,4,4,10,12][k];
  const curves=['sevir','turbulence'].map(id=>{
    const last=datasets[id].future-1,radar=id==='sevir';
    const end=k===1&&!radar?0:k===4?t:Math.min(t,last);
    return [learned[id],radar?purple:aqua,last,end];
  });
  seriesChart('learned',curves,205,195,1217,341,-.4,1,t,0,[-.4,0,.5,1]);
  mid('sevir','SEVIR',1173,98,31,purple);
  if(k>=2)mid('turbulence','Turbulence',1383,98,31,aqua);
  tag('lag','Frame lag',815,620,muted,'center',17);
  if(k<3){
    const x=205+1217/3,v=learned[k===1?'sevir':'turbulence'][4];
    mid('four',k===1?'+'+fix(v):'≈ 0',x,195+341*(1-v)/1.4+(k===1?-49:47),39,k===1?purple:aqua);
    return;
  }
  rule('solid',204,699,272,699,white,4);
  label('in','Within forecast window',299,699,30,white,490);
  if(k===4){
    put('dashed',[],()=>line(777,699,845,699,white,4,[13,11]));
    label('beyond','Filter beyond forecast window',869,699,30,white,490);
  }
};
