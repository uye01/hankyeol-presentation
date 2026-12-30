const resultsScript = `
#turbulence|Tracking the shear|공통 설정과 학습률 스케줄 차이를 밝힌다. 네 데이터셋을 소개하고 각 방법에서 클립 전체의 MAE가 가장 작은 예측 표본을 보여 준다고 설명한다. E로 오차 지도를 전환한다.
Within each dataset, all three methods used the same encoder and U-Net architecture.
We trained for fifty thousand updates and used fifty DDIM steps per forecast.
Learning rate schedules differ in the public code, so we’re comparing complete training setups.
Here’s one clip from each dataset.
For each method, we show the sample with the lowest mean absolute error over the clip.
Let’s start with Turbulence. Follow the dark blue region.
Here are the errors at frame nine. Brighter areas mean larger errors.
The bright patch in the upper right is smaller for DSSD than for DPM.
~마지막 프레임에서 세 예측을 비교할 시간을 둔다.

#sevir|Following storm cells|SEVIR에서는 7장을 관측하고 6장을 예측한다. 띠가 꺾이는 곳을 한 번만 짚고, 마지막 프레임에 원이 나타날 때 DyDiff의 빈 곳을 말한다. DPM과 DSSD를 함께 비교한다.
On SEVIR, we use seven radar frames to forecast the next six.
Follow the band of storm cells
to the bend on the right.
~띠가 꺾이는 곳을 한 박자 보여준다.
Just to the left of that bend,
a gap opens in DyDiff’s forecast.
DPM and DSSD both keep more of the band intact.

#bair|Predicting a push|BAIR 실험은 1장으로 15장을 예측한다. 일곱 번째 예측에서 실제 팔, DyDiff의 팔, 오차 지도 순서로 시선을 옮긴다. 시점별 점수에서 돌아올 장면이다.
Here’s the robot arm we started with.
On BAIR, we get just *one frame* to predict the next fifteen.
This is the seventh predicted frame.
In the real video, the red arm has moved down.
In DyDiff’s sample, it’s still higher up.
That difference lights up on the error map.
~실제 팔과 예측한 팔의 움직임을 나란히 보여준다.
We’ll come back to the scores across all fifteen frames.

#robonet|Where we still miss|집게의 움직임과 오차 지도 전환을 먼저 보여준다. 원이 나타날 때 DSSD도 움직임 일부를 놓쳤다고 설명한다. 전체 평가로 넘어간다.
On RoboNet, we see two frames and predict ten.
~집게가 이동하는 모습을 보여준다.
~마지막 예측 프레임을 보여준다.
~오차 지도로 전환하고 잠시 쉰다.
See that bright patch at the top of DSSD’s map?
That’s where DSSD missed part of the motion.
How do the methods compare across the full test set?

#results|Scores across all samples|모든 테스트 사례의 모든 표본을 평가한다. 팔이 지나갈 픽셀 하나를 짚는다. 데이터셋별로 더 우수한 기준 방법과 비교한다고 말한 뒤 31%와 3~5%를 나눠 읽는다.
For the continuous ranked probability score, or CRPS, we use every sample for every test case.
That’s eight samples per input for radar and fluid flow,
and a hundred for the robot videos.
Pick a pixel the arm might cover.
CRPS compares the predicted distribution at that pixel and time with the observed value.
Lower is better. DSSD had the lowest average CRPS on all four datasets.
We use the stronger baseline for each dataset. On Turbulence, DSSD cut CRPS by about *31 percent*.
On the others, the reduction ranged from three to five percent.
What can we miss by scoring each time step separately?

#trajectory|An invisible swap|끝점을 먼저 바꾸고 두 시점에 0과 1이 남아 있음을 확인한다. “Same CRPS.” 뒤에 한 박자 쉬고 “Different movie.”를 담담하게 말한다. 절댓값은 한 쌍의 변화 크기다.
For example, take two forecasts for a single pixel.
One stays at zero. The other stays at one.
Swap just the endpoints.
We still have a zero and a one at each time. *Same CRPS. Different movie.*
Both paths now jump. Suppose the actual value stayed at zero.
The temporal variogram score asks how well we predict the *size* of the change.
A jump of one counts the same in either direction.
Here, the flat paths score zero. The jumping paths score one.

#video-scores|Measuring motion|시차 1~4의 변화량과 영상 전체의 특징을 구분한다. RoboNet에서는 입력마다 생성한 영상 100개 중 SSIM과 LPIPS 각각에 대해 최적의 영상을 고른다. per input까지 또렷하게 읽는다.
In our video experiments, we compare frames one to four steps apart.
On both robot datasets, DSSD reduced the temporal variogram score
by *more than twenty percent* compared with DPM, the stronger baseline.
Fréchet Video Distance compares feature distributions across real and generated clips.
DSSD scored lowest on that measure too.
On RoboNet, DPM still led on SSIM and LPIPS.
For each metric, we took the best of a hundred videos per input.

#horizons|Through the last frame|이미 본 전체 평균에서 BAIR의 시점별 비교로 옮긴다. 이번 CRPS는 8×8 최대 풀링을 쓰고 variogram은 인접한 미래 프레임만 비교한다. 같은 시점에서 금색 선의 위치를 확인한다.
Remember that seventh predicted frame on BAIR?
Do the gains hold up all the way to frame fifteen?
Here, we compute CRPS using the maximum in each eight-by-eight patch.
For the variogram, we compare only consecutive future frames.
That’s why this curve starts at frame two.
Both scores tend to rise as we predict further ahead.
DSSD’s gold lines stay below both baselines through frame fifteen.

#backbone|A different denoiser|SEVIR에서 같은 백본을 쓴 세 방법끼리 비교한다. 두 가지 백본 모두 7개 지표에서 1위다. 세부 표는 숫자를 읽지 않고 잠시 보여준다.
What happens if we change the denoiser?
On SEVIR, DSSD ranked first on all seven metrics with the U-Net
and again with a transformer.
~세 가지 지표를 표에서 직접 비교할 시간을 둔다.

#mode-weights|What changes during training?|SEVIR와 로봇 실험에서 가중치가 일부 모드로 집중된다. Turbulence에서는 γ를 0.5로 고정해 극점의 반지름을 비교한다. 포락선이 절반으로 줄어드는 시간은 약 11프레임에서 6프레임으로 짧아진다.
How did the six modes change during training?
On SEVIR, one mode had about a quarter of the total weight after ten thousand updates.
By fifty thousand updates, its share was two thirds.
On both robot datasets, the weights also shifted toward fewer modes.
On Turbulence, the weights barely changed. With gamma held at one half, the first pole moved inward.
Remember the unit circle? A smaller radius means faster decay.
The wave’s envelope now shrinks by half in about six frames, down from eleven.

#cost|Training cost|훈련 중 업데이트 시간의 중앙값과 예약 GPU 메모리만 비교한다. 시간은 데이터셋 안에서 비교하고 추론 비용으로 확대하지 않는다.
Median training time per update was similar across methods.
Within each dataset, all three methods reserved the same amount of GPU memory.

#time-series|Time-Series Forecasting|세 모드와 단일 시드 조건을 말하고 두 순위만 비교한다. 모드 수에 따른 성능 실험으로 해석하지 않는다. 각 시점의 값과 시점 사이의 변화로 돌아간다.
We also tested DSSD on multivariate time series with three modes and one training seed.
DSSD had the lowest CRPS on five of the six datasets.
For the temporal variogram score, DSSD ranked first only on Exchange.
A model can score well at individual time steps and still miss how much values change.

#close|A state-space model in forward diffusion|도입의 두 질문으로 돌아간다. 로봇 팔의 움직임을 따라가며 temporal correlations를 강조한다. To our knowledge 뒤에서 살짝 쉬고, spatiotemporal prediction에서 문장을 끊지 않는다. forward diffusion process를 강조한 뒤 프로젝트 페이지에서 논문과 코드, 데모를 볼 수 있다고 안내한다. QR 코드를 화면에 남기고 인사한다.
Back to our robot arm. Where might it be a few frames from now?
And how does it get there?
To follow that motion, we need to capture *temporal correlations* across frames.
In DSSD, that starts the moment we *add noise*.
To our knowledge, DSSD is the first algorithm for *spatiotemporal prediction*
to build a *learnable state-space model* into the *forward diffusion process*.
You’ll find the paper, code, and demos on our project page.
Thanks for watching.
`;

// Preserve links used for rehearsal. New beats use a letter suffix, merged
// beats resolve to the preceding cue and the renderer uses the dense index k.
const cueIds={
  state:[1,2,3,4,'4b',5,6],
  modes:[1,2,3,4,5,6,'6b','6c',7,8],
  branches:[1,2,3,4,5,6,8],
  training:[1,3,4,5],
  consistency:[1,2,3,4,6,7],
  information:[1,2,3,4,5,7],
  'video-scores':[1,3,4,5,6,7,'7b'],
  'mode-weights':[1,2,3,4,6,7,8],
  cost:[1,4],
  close:[1,2,3,4,5,6,'6b',7]
};
const sceneList=(chapters+resultsScript).trim().split(/^#/m).filter(Boolean).map(chunk=>{
  const [meta,...rows]=chunk.trim().split('\n');
  const [id,title,direction]=meta.split('|');
  const lines=rows.map(row=>row.startsWith('~')?'':row);
  const pauses=rows.map(row=>row.startsWith('~')?row.slice(1):'');
  const ids=(cueIds[id]||rows.map((_,k)=>k+1)).map(String);
  if(ids.length!==rows.length)throw Error('Check cue links for '+id);
  return {id,title,direction,lines,pauses,ids};
});
const acts=[[0,'Opening'],[2,'Diffusion'],[7,'State space'],[13,'Correlation'],[18,'Learning'],[23,'Forecasts'],[27,'Evidence'],[31,'Analysis'],[35,'Closing']];
const actName=i=>acts.filter(a=>i>=a[0]).at(-1)[1];
const cuts=sceneList.flatMap((scene,i)=>scene.lines.map((line,k)=>({scene,i,k,line,pause:scene.pauses[k]})));
const address=({scene,k})=>'#'+scene.id+(k?'/'+scene.ids[k]:'');
function cueIndex(scene,n='1'){
  const k=scene.ids.indexOf(n);
  if(k>=0)return k;
  const target=parseInt(n,10)||1;
  return Math.max(0,scene.ids.findLastIndex(id=>parseInt(id,10)<=target));
}
const lineHTML=line=>line.replace(/\*([^*]+)\*/g,'<em>$1</em>');
