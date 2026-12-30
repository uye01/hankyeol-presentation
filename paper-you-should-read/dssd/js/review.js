// Review only. The player, captions and recording script read the same current lines.
// Stable cue IDs let a comparison refer to the same click as the film.
const priorLines={
  "cover": {
    "2": "Our paper, *Dynamical State-Space Diffusion for Spatiotemporal Prediction*,",
    "3": "was accepted at ICLR 2027."
  },
  "question": {
    "1": "Here’s a single frame of a robot arm.",
    "2": "Where might the arm be a few frames later?",
    "4": "Here’s one possible path. It’s the one the camera recorded.",
    "5": "The same questions apply to a moving fluid.",
    "6": "In our robot experiments, DSSD predicted *how much the image changes* more accurately."
  },
  "diffusion": {
    "1": "How can we generate several futures? Start with one image.",
    "3": "As the noise level rises, the arm disappears.",
    "4": "During training, we know *exactly which noise* we added.",
    "6": "To generate an image, we start from fresh noise",
    "7": "and use that network to denoise it step by step."
  },
  "clocks": {
    "1": "We’ve been moving through *noise levels*. We’ll call the diffusion step t.",
    "2": "Now we’re moving through *video frames*. We’ll use k for the frame number.",
    "5": "and add noise to all three future frames at the same level.",
    "6": "Let’s draw the noise again. The level is the same, but the pattern changes.",
    "7": "Different draws let us generate different futures from the same observations."
  },
  "independence": {
    "3": "Knowing the noise in one frame tells you nothing about the noise in the others.",
    "4": "Their denoisers can still look across frames to learn motion.",
    "5": "Could we also connect frames *when we add the noise?*"
  },
  "ema": {
    "3": "They apply this moving average separately to signal and noise.",
    "4": "At this noise level, for example, correlation falls from about a half between neighbors",
    "5": "to a quarter two frames apart.",
    "6": "It stays positive and decays at a single rate."
  },
  "correlations": {
    "1": "What if the correlation could *change sign*?",
    "2": "Each square shows the noise correlation between a pair of frames.",
    "3": "Move two squares away from the diagonal. That’s a *lag of two*.",
    "4": "In standard diffusion, labeled DPM here, the correlation is zero.",
    "5": "With DyDiff, it’s positive.",
    "6": "On the SEVIR radar dataset, DSSD learned a correlation of about *minus point two three*.",
    "7": "Positive noise at one spot tends to be followed by negative noise there two frames later."
  },
  "bridge": {
    "1": "How do we learn that pattern? Look at diffusion step t.",
    "3": "DSSD keeps the scales. The tildes mark where we mix frames.",
    "4": "One state-space model tells us how to mix the signal and how to mix the noise."
  },
  "coordinate": {
    "1": "We add noise to the grid of features our encoder produces for each frame.",
    "2": "For example, take five future frames. Fix one channel and one location, A.",
    "3": "We draw one independent noise value there for each frame.",
    "5": "Notice that *point six* passes straight through. Keep that first row in mind.",
    "6": "We use the same W at every location."
  },
  "state": {
    "1": "To build W, ask how long one input should affect later frames.",
    "4": "At each frame, the transition matrix A carries that memory forward.",
    "5": "Even after the input stops, the response changes sign and fades.",
    "6": "This fading wave is one *mode*."
  },
  "complex-mode": {
    "2": "At each frame, multiply this mode’s state by a complex number, the *pole* p.",
    "3": "The decay rate controls how much it shrinks. The frequency controls how far it turns.",
    "6": "Pair it with its mirror image.",
    "7": "When we average the two points, their vertical components cancel.",
    "8": "The gold dot’s horizontal position becomes the *height* of the wave on the right.",
    "9": "Watch it go negative, then positive again. That’s the wave we just saw."
  },
  "pole-map": {
    "1": "Here’s a separate example from the paper, with six pairs of poles.",
    "4": "Mode one is close to the edge. Its wave lasts."
  },
  "modes": {
    "1": "Our video experiments use six modes.",
    "2": "Back in our first example, the wave we followed is the second one here.",
    "5": "and how much it contributes to the mixture.",
    "6": "That’s *eighteen parameters*, shared across clips, locations and diffusion steps.",
    "7": "We rescale the weighted sum so its squared values add up to one.",
    "8": "That gives us our memory kernel, u.",
    "6b": "The schedule changes the step size of the state-space model,",
    "6c": "so the same modes behave differently at each noise level."
  },
  "memory": {
    "1": "In our filter, w, we use this kernel for past inputs, starting one frame back.",
    "3": "Imagine filtering a long sequence of independent noise draws, each with variance one.",
    "4": "Each weight contributes its square to the variance. For example, set gamma to one half.",
    "6": "As we denoise, the current input contributes more."
  },
  "lag": {
    "1": "With gamma at one half, how are two frames connected?",
    "2": "Each column shows the weights that two frames give to the same noise input.",
    "3": "Products of independent, zero-mean draws average to zero. Sum the weight products for shared draws.",
    "4": "At lag zero, the rows line up exactly. The sum of squares is one.",
    "5": "Shift the filter by one frame. The correlation is positive.",
    "6": "Shift by two. The first two positive weights now line up with negative ones.",
    "7": "Here the sum turns *negative*, about minus point three two.",
    "8": "J records the correlation for each pair of frames."
  },
  "cholesky": {
    "1": "What happens when the filter runs out of history?",
    "3": "Set the missing inputs to zero, and the first frame gets *only half the noise variance*.",
    "4": "Can we reproduce J using only the eight noise draws in this clip?",
    "5": "Yes. A Cholesky factorization of J gives us W.",
    "6": "Remember *point six*? The first row has just one weight, and it’s one.",
    "8": "The rows have unit length, and their dot products reproduce the correlations in J."
  },
  "branches": {
    "1": "Which inputs have a history when we’ve already seen part of the clip?",
    "3": "On the signal side, the first future frame sits in row three, after two observations.",
    "5": "For noise, that same frame is *row one*. Only future frames get noise.",
    "6": "Using G alone would leave only two thirds of the required variance.",
    "8": "So we build B from the future window alone. Its first weight is one."
  },
  "process": {
    "1": "Now we can fill in those two tildes.",
    "3": "B correlates the noise across frames, keeping each frame’s variance at one.",
    "4": "Now scale the signal and the noise, then add them."
  },
  "training": {
    "1": "We train the denoiser to predict the *mixed noise* before scaling.",
    "4": "Gradients flow through both paths. Could the model shrink its own target?",
    "5": "No. The mixed noise always has unit variance, so the model can’t shrink the target."
  },
  "sampling": {
    "1": "To start a forecast, draw independent noise once and mix it with B.",
    "2": "Our DDIM sampler needs *no more random draws*.",
    "5": "Two triangular solves estimate the clean future and the original noise.",
    "6": "Why undo the mixing? The next noise level uses different weights.",
    "8": "At the clean endpoint, mixing stops and we decode the forecast."
  },
  "consistency": {
    "1": "For example, suppose two equally likely paths",
    "2": "explain the same noisy clip given the same observations.",
    "3": "Along each path, keep the clean future and the noise draw fixed.",
    "6": "One DDIM step lands at the *midpoint* between the two possible next states.",
    "7": "Start from a different noise draw, and that average can change."
  },
  "information": {
    "1": "Does mixing tell us more about the future at a given noise level? Fix the observations.",
    "2": "We can reproduce the distribution of DSSD’s noisy input",
    "3": "by combining a standard noisy sample",
    "4": "with the observations and independent noise.",
    "5": "That extra draw is only for this proof.",
    "7": "Mixing adds no information at this step. It changes the denoising task and the sampling path."
  },
  "learned": {
    "1": "So what did DSSD learn? Compare two datasets at the same diffusion step.",
    "2": "On SEVIR we see that familiar dip at lag two, about *minus point two three*.",
    "3": "The purple curve keeps swinging above and below zero.",
    "4": "For turbulent flow, the turquoise curve settles near zero.",
    "5": "These curves show the noise correlations each learned filter implies over a longer sequence.",
    "6": "Did that help us forecast? Let’s look."
  },
  "turbulence": {
    "2": "We trained for fifty thousand updates and sampled in fifty DDIM steps.",
    "3": "Learning rate schedules differ in the public code, so we’re comparing complete setups.",
    "4": "We selected clips where DSSD scored particularly well against both baselines.",
    "7": "These are the errors at frame nine. Brighter means larger.",
    "8": "The bright patch at the upper right is smaller for DSSD than for DPM."
  },
  "sevir": {
    "5": "Just left of that bend,",
    "7": "DPM and DSSD both keep more of that band together here."
  },
  "bair": {
    "1": "We’re back to the robot arm from the opening.",
    "2": "In the BAIR experiment, we see just *one frame* and forecast the next fifteen.",
    "3": "Here’s the seventh predicted frame.",
    "6": "That difference lights up in the error map.",
    "8": "We’ll come back to compare scores across all fifteen frames."
  },
  "robonet": {
    "6": "Even in a clip where DSSD scored well, we missed part of the motion.",
    "7": "What happens when we look beyond these clips?"
  },
  "results": {
    "1": "For the continuous ranked probability score, or CRPS, we use every draw on every test case.",
    "2": "That’s eight samples per input for radar and flow,",
    "4": "Think about the arm’s position. Pick a pixel it might cover.",
    "6": "Lower is better. DSSD had the lowest average on all four datasets.",
    "7": "Against the better baseline on each dataset, CRPS fell by about *31 percent* on Turbulence",
    "8": "and by three to five percent on the others.",
    "9": "What can we miss by scoring each time separately?"
  },
  "trajectory": {
    "4": "We still have a zero and a one at each time. *CRPS hasn’t changed.*",
    "5": "But now both paths jump. Suppose the true value stayed at zero."
  },
  "video-scores": {
    "5": "Fréchet Video Distance compares distributions of features from whole clips.",
    "6": "DSSD scored lower on that measure too.",
    "7b": "For each metric, we took the best of a hundred videos."
  },
  "horizons": {
    "1": "Remember frame seven on BAIR?",
    "3": "Here we compute CRPS on the maximum in each eight-by-eight patch.",
    "6": "Both scores generally rise as we predict further ahead."
  },
  "backbone": {
    "1": "Would the result hold with a different denoiser?"
  },
  "mode-weights": {
    "1": "What did the six modes learn on each dataset?",
    "2": "On SEVIR, one mode carried about a quarter of the weight after ten thousand updates.",
    "3": "By fifty thousand updates, it carried two thirds.",
    "4": "The weights also concentrated on fewer modes on both robot datasets.",
    "6": "On Turbulence, the weights barely changed. With gamma fixed at 0.5, the first pole moved inward.",
    "8": "Its amplitude now halves in about six frames, down from about eleven."
  },
  "cost": {
    "1": "During training, median update times were close."
  },
  "time-series": {
    "1": "We also tried multivariate time series, using three modes and a single training seed.",
    "3": "For the temporal variogram, it ranked first only on Exchange.",
    "4": "A good score at each time doesn’t guarantee a good score for changes over time."
  },
  "close": {
    "1": "Think back to the robot arm. Where might it be in each frame?",
    "3": "DSSD learns to mix signal and noise across frames while preserving each frame’s noise level.",
    "4": "On both robot datasets, DSSD had the lowest *average pixelwise CRPS*.",
    "5": "It also captured the *size of changes* between frames more accurately.",
    "6": "",
    "6b": "You’ll find the paper, code and demos on our project page.",
    "7": "Thank you."
  }
};

// First and last cue IDs for the excerpt shown above the full comparison.
const excerpts={
  "cover": ["2","3","자기소개 다음에 In this video로 발표 내용을 소개한다. our paper 뒤에서 한 박자 쉬고 제목을 읽는다. Prediction 뒤에서는 짧게만 쉬고 which was accepted까지 한 문장으로 잇는다."],
  "question": ["4","4","one이 잇따라 나오는 설명을 줄였다. 두 질문을 던진 뒤 실제로 일어난 일을 짧게 보여주고 나머지 가능성은 영상에 맡긴다."],
  "diffusion": ["4","4","which는 몇 가지 후보에서 하나를 고르는 어감이 있다. 여기서는 학습할 때 실제로 더한 잡음을 정확히 안다는 뜻을 바로 들려준다."],
  "clocks": ["1","2","두 장면을 처음 보는 사람은 t와 k가 왜 모두 필요한지 모른다. 두 종류의 시간이 있다는 안내를 먼저 하고, 각 기호가 답하는 질문을 나눈다."],
  "independence": ["5","5","earlier를 넣으면 바로 앞 denoiser에서 순방향 과정으로 관심을 옮기는 이유가 들린다. earlier 뒤에서 짧게 쉰다."],
  "ema": ["6","6","같은 확산 단계에서 EMA의 감쇠율은 하나다. 여기서는 시차가 한 프레임 늘 때마다 상관이 절반 정도로 줄어든다. 스케줄이 그 비율을 정한다."],
  "correlations": ["1","2","두 데이터셋에 같은 감쇠 곡선을 써야 하는지 묻는다. 두 곡선이 갈라질 때 multiple time scales를 강조한다. 7장 여섯 번째 구절에서 시차 1과 4의 상관을 함께 짚으면 양수 두 값만으로도 단조 감쇠와의 차이가 보인다."],
  "bridge": ["3","4","scales가 영상의 공간 크기로도 들릴 수 있다. scale factors는 수식 앞의 계수를 가리킨다. 앞 문장에서 두 항을 이미 말했으므로 how to mix의 반복도 덜어냈다."],
  "coordinate": ["5","5","같은 숫자를 같은 박자로 두 번 읽는다. 숫자가 그대로 통과하는 화면과 맞고 16장에서 다시 떠올리기 쉽다. 위치 B에서는 W만 강조한다."],
  "state": ["1","1","how long one input should affect later frames는 설계 기준부터 떠올리게 한다. 펄스 하나를 시간에 따라 추적하자고 먼저 제안하면 바로 다음 그림을 따라가기 쉽다."],
  "complex-mode": ["6","6","그림 속 p와 p*가 무엇인지 한 번은 이름을 붙여 준다. complex conjugate 뒤에 짧게 쉬고 바로 실수축을 기준으로 한 대칭이라고 풀어 준다."],
  "pole-map": ["4","4","Its wave lasts는 끝맺음이 막연하다. 6번 모드의 빠른 감쇠와 직접 비교할 수 있도록 slowly를 쓴다."],
  "modes": ["6b","6c","두 곡선이 화면에 함께 나오므로 these two waves라고 가리킨다. 하나의 모드를 다른 잡음 수준에서 그렸다는 점이 곧 파라미터 공유의 의미다."],
  "memory": ["6","6","앞에서 보여준 분산 막대에서 무엇이 더 커지는지 분명하게 한다. share는 현재 입력이 기여하는 분산의 비율을 가리킨다."],
  "lag": ["3","3","가중치의 곱을 합산한다는 명사구를 두 동작으로 풀었다. multiply에서 같은 열을, add에서 여러 열의 합을 가리킨다. 서로 독립이고 평균이 0이라는 조건은 남긴다."],
  "cholesky": ["1","1","필터가 처음부터 과거의 입력을 필요로 한다는 점을 청중이 스스로 발견하게 하는 질문이다. 질문 뒤에 한 박자 쉰 뒤 여덟 프레임 예시로 넘어간다."],
  "branches": ["1","1","원문은 inputs, history, part of the clip을 한 번에 기억해야 한다. signal과 noise를 한 호흡씩 나누면 다음 행렬에서 무엇을 비교할지 바로 알 수 있다."],
  "process": ["1","1","fill in those two tildes는 물결표 자체를 빈칸처럼 들리게 한다. 두 기호가 어떤 연산을 뜻하는지 설명하는 흐름으로 다듬었다."],
  "training": ["4","5","왜 목표를 줄이려 하는지 손실과 연결한다. 직전 장의 σ²와 혼동되지 않도록 분산이 1인 대상은 학습 목표라고 명시한다."],
  "sampling": ["5","5","triangular solves는 글에서 간결하지만 귀로는 낯설다. solve를 동사로 두고 두 삼각 연립방정식을 푸는 목적을 차례로 말한다."],
  "consistency": ["1","2","20장 마지막에 예측을 이미 완성했는데 갑자기 예시로 되돌아간다. 한 단계가 무엇을 추정하는지 먼저 물으면 두 경로를 따져 보는 이유가 생긴다. 중점 결론의 전제인 동일 입력과 같은 확률은 유지한다."],
  "information": ["2","4","가장 중요한 without seeing the clean future를 먼저 들려준다. 설명을 두 문장으로 나눠 어느 분포를 재현하는지와 필요한 재료를 구분한다. 실제 샘플러가 잡음을 추가로 뽑는다는 오해를 막기 위해 다음 구절을 유지한다."],
  "learned": ["4","5","같은 잡음 수준에서 필터가 만드는 상관을 비교한다. 실선은 각 예측 구간에 실제로 존재하는 시차다. 점선은 필터를 더 긴 수열에 적용했을 때의 상관이다. 레이더 영상 자체의 주기를 추정한 수치로 해석하지 않는다."],
  "turbulence": ["7","7","두 비교급에 각각 대상을 붙였다. 밝은 부분이 큰 오차를 뜻한다는 점을 오차 지도를 처음 보는 사람도 바로 알 수 있다."],
  "sevir": ["5","7","storm band가 끊긴다는 맥락에서 keep … intact가 더 간결하다. 손가락으로 위치를 짚듯 bend에서 잠시 쉬고 gap을 강조한다. DPM도 함께 남긴다."],
  "bair": ["1","2","도입에서 본 로봇을 the robot arm we started with로 다시 불러온다. one과 fifteen을 강조하면 과제의 난도가 전달된다."],
  "robonet": ["6","7","앞 구절에서 짚은 밝은 부분을 That’s where로 받아 놓친 움직임을 설명한다. 다음 질문에서 full test set을 명시해 개별 사례에서 전체 평가로 넘어간다."],
  "results": ["7","8","퍼센트와 비교 기준을 같은 문장 앞뒤에 멀리 놓으면 어느 기준에서 줄었는지 놓치기 쉽다. 먼저 비교 방법을 말하고 숫자를 읽는다."],
  "trajectory": ["4","4","가장 추천하는 한 줄이다. 끝점이 바뀐 다음 양쪽에 여전히 0과 1이 있음을 확인한다. Same CRPS 뒤에 조금 쉬고 Different movie를 담담하게 읽는다. 강연 분위기를 더 차분하게 유지하고 싶으면 원문도 정확하다."],
  "video-scores": ["7b","7b","100개 영상의 범위를 per input으로 고정한다. For each metric은 SSIM과 LPIPS가 서로 다른 영상을 선택할 수 있다는 의미이므로 생략하지 않는다."],
  "horizons": ["3","3","maximum만 빠르게 읽지 말고 eight-by-eight patch까지 한 묶음으로 말한다. 28장의 픽셀별 평균과 31장의 시점별 풀링 결과를 구분하는 대목이다."],
  "backbone": ["1","1","실험자가 직접 바꾼 대상을 먼저 말하면 다음 그림의 두 백본을 자연스럽게 비교하게 된다. 순위는 SEVIR에서 각 백본 안의 세 방법을 비교한 결과다."],
  "mode-weights": ["8","8","Its amplitude가 바로 앞 pole을 가리키는 듯 들린다. 실제로 반으로 줄어드는 것은 파동의 감쇠 포락선이다. 화면의 Decay envelope와 같은 말을 쓴다."],
  "cost": ["1","1","close만으로는 무엇끼리 가까운지 모호하다. 비교 단위가 훈련 업데이트 1회이고 대상이 세 방법이라는 뜻을 명시한다."],
  "time-series": ["4","4","a good score … a good score의 반복을 풀었다. 29장의 작은 예시가 실제 시계열에서도 왜 중요한지 떠올리게 한다. 세 모드와 단일 시드 조건은 그대로 둔다."],
  "close": ["5","6","로봇 팔이 어떻게 움직이는지 묻고 프레임 사이의 시간적 상관으로 연결한다. 최초라는 주장은 시공간 예측을 위해 순방향 확산 과정에 학습 가능한 상태공간 모델을 도입한 점으로 한정한다. 기여를 설명한 뒤 프로젝트 페이지에서 논문과 코드, 데모를 볼 수 있다고 안내한다. 인사를 마칠 때까지 QR 코드를 보여 준다."]
};

const revisions=sceneList.map(scene=>{
  const [from,to,reason]=excerpts[scene.id];
  const start=scene.ids.indexOf(from),end=scene.ids.indexOf(to);
  if(start<0||end<start)throw Error('Check review excerpt for '+scene.id);
  const previous=priorLines[scene.id]||{};
  const before=scene.lines.map((line,k)=>previous[scene.ids[k]]??line);
  return {scene,before,start,end,reason};
});
