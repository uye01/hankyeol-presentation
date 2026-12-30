// Frame columns and rows follow the official DSSD project page at 5e57134.
const datasets = {
  turbulence: { name: 'Turbulence', field: 'Vertical velocity', observed: 4, future: 11,
    frames: [1,2,3,5,7,8,9,11], crps: ['0.01148','0.01100','0.00756'] },
  sevir: { name: 'SEVIR', field: 'Radar VIL', observed: 7, future: 6,
    frames: [1,2,3,4,5,6], crps: ['4.174','4.642','3.975'] },
  bair: { name: 'BAIR', field: 'Robot pushing', observed: 1, future: 15,
    frames: [1,3,5,7,9,11,13,15], variogram: ['11.078','11.412','8.548'], fvd: ['1329.2','1417.4','766.0'],
    crps: ['17.788','17.691','16.825'] },
  robonet: { name: 'RoboNet', field: 'Robot manipulation', observed: 2, future: 10,
    frames: [1,2,3,4,6,7,8,10], variogram: ['5.939','6.504','4.409'], fvd: ['659.2','770.6','430.2'],
    crps: ['8.782','8.383','8.108'] }
};

// docs/js/operators.js at 5e57134, zero-based diffusion index 476, lags 0–12.
const learned = {
  sevir: sevirSteps.find(row => row[0] === 477)[1],
  turbulence: [1,.3846,-.0747,-.0157,.0018,.0046,.0191,-.0081,-.0145,.0077,.0059,-.0025,-.0018]
};
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const range=n=>seq(n,i=>i);
const tau=Math.PI*2;
// EMA evaluated at the same noise level as the supplied learned correlations.
function emaCorrelations() {
  const f=x=>Math.cos((x+.008)/1.008 * Math.PI/2)**2;
  const q=Math.sqrt(.5 * (1 - f(.477)/f(0)));
  return range(13).map(i=>q**i);
}
function covariance(corr) {
  return corr.map((_,i)=>corr.map((_,j)=>corr[Math.abs(i-j)]));
}
function cholesky(C) {
  const W=C.map(row=>row.map(()=>0));
  for (let i=0;i<C.length;i++) {
    for (let j=0;j<=i;j++) {
      let value=C[i][j];
      for (let k=0;k<j;k++) value-=W[i][k]*W[j][k];
      W[i][j]=i===j?Math.sqrt(value):value/W[j][j];
    }
  }
  return W;
}

  // The following six modes are an illustration, separate from the trained
  // SEVIR and Turbulence correlations in the analysis section.
  const modes=[[.16,.55,.06],[.39,1.43,.11],[.14,2.16,.42],
    [.24,3.23,.24],[.72,4.18,.12],[1.1,5.3,.05]];
  const pulseMode=modes[1];
  const response=(lag,[a,omega],dt=Math.LN2)=>
    Math.exp(-lag*dt*a/2)*Math.cos(lag*dt*omega);
  const mixture=(lag,dt)=>modes.reduce((sum,m)=>sum+m[2]*response(lag,m,dt),0);

  // For these fixed modes and gamma >= .5, the slowest envelope at lag
  // 640 is below 4e-14. The paper evaluates the infinite sums in closed form.
  function impulse(gamma) {
    if(gamma===1) return [1,...range(640).fill(0)];
    const dt=-Math.log1p(-gamma);
    const raw=range(640).map(l=>mixture(l,dt));
    const scale=Math.sqrt(1-gamma)/Math.hypot(...raw);
    return [Math.sqrt(gamma),...raw.map(x=>x*scale)];
  }
  const w=impulse(.5);
  const kappa=range(8).map(lag=>w.slice(lag).reduce((sum,v,i)=>sum+v*w[i],0));
  const J=covariance(kappa), W=cholesky(J);
  // Figure 3b. Approximate coordinates obtained from the PDF vector paths,
  // rounded to 0.01 for redrawing only. The variogram starts at t+2.
  const scores=[
    [[7.01,9.39,9.60,10.24,10.37,10.89,10.90,11.24,11.34,11.62,11.66,11.90,11.88,11.99,12.04],
     [8.59,9.47,9.61,10.18,10.31,10.81,10.80,11.11,11.19,11.43,11.46,11.70,11.71,11.84,11.90],
     [4.41,6.87,7.10,7.83,7.97,8.46,8.46,8.81,8.89,9.11,9.15,9.36,9.37,9.46,9.56]],
    [[9.55,9.59,10.12,10.10,10.83,10.77,11.31,11.06,11.56,11.36,11.87,11.48,11.99,11.68],
     [10.49,10.31,10.57,10.56,11.14,11.13,11.61,11.43,11.86,11.74,12.22,11.89,12.35,12.17],
     [6.66,6.53,7.56,7.43,8.35,8.08,8.84,8.41,9.13,8.72,9.42,8.88,9.51,9.03]]
  ];
  // Figure 2(c). The manuscript's figure/fig.py gives centers in PDF points.
  // Retain the signed y of each filled point, including the sixth, and reflect
  // across the real axis for its partner. Marker size carries no model weight.
  const centers=[
    [354.373,307.032,'#1f77b4'],[308.928,345.679,'#f47a0a'],
    [223.044,348.816,'#2b9339'],[159.354,293.910,'#d33030'],
    [159.630,235.191,'#8658bb'],[207.254,203.880,'#925448']
  ];
  const points=centers.map(([x,y,color])=>{
    const re=(x-241.92)*2.3/328.32, im=(y-228.96)*2.3/328.32;
    return {re,im,color,R:Math.hypot(re,im),theta:Math.atan2(im,re)};
  });
