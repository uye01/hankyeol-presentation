// Each line advances one visual cue. A leading ~ marks a silent presenter direction.
// Asterisks mark a spoken term. There is no assumed reading rate or audio clock.
const chapters = `
#cover|Dynamical State-Space Diffusion|이름과 소속 다음에 In this video로 논문을 소개한다. our paper 뒤에서 잠깐 쉬고 제목과 which was accepted를 한 문장으로 잇는다. 끝에서 신호와 잡음을 함께 섞는다는 점을 말하고 로봇으로 넘어간다.
Hi, I’m Hankyeol Kim from the DSBA Lab at Seoul National University.
In this video, we introduce our paper, *Dynamical State-Space Diffusion for Spatiotemporal Prediction*,
which was accepted at ICLR 2027.
DSSD is a new *forward diffusion process* that learns to mix signal and noise across frames.

#question|One past, many futures|같은 프레임을 고정해 두 질문을 던진다. 두 번째 질문에서 how를 강조한다. 팔의 실제 경로를 보여준 뒤 움직이는 유체로 시야를 넓힌다. 실험에서 더 잘 맞힌 것은 이미지의 변화 크기다.
Here’s one frame from a video of a robot arm.
Where might the arm be a few frames from now?
And *how does it get there?*
This is the path the arm actually took.
We can ask the same questions about a moving fluid.
In our robot experiments, DSSD was better at predicting *how much the image would change*.

#diffusion|From images to noise and back|여러 미래를 어떻게 만들지 묻고, 원리는 이미지 한 장으로 보여 준다. 역방향은 설명용 예시다. 잡음을 알고 있으므로 예측을 학습할 수 있다고 연결한다.
How can we generate several possible futures? Let’s start with one image.
In the forward process, we add Gaussian noise.
As we add more noise, the arm disappears.
During training, we know *exactly what noise we added*.
We train a network called a denoiser to predict it from the noisy image and the noise level.
To generate an image, we start with fresh noise
and denoise it step by step with that same network.

#clocks|Two kinds of time|두 종류의 시간이 있다는 말을 먼저 한다. t는 확산 단계, k는 영상 프레임이다. 관측 3장과 미래 3장은 예시다. Same level과 new pattern을 나누어 읽는다.
There are two kinds of time here. The *diffusion step*, t, tells us the noise level.
The *frame number*, k, tells us where we are in the video.
For example, suppose we’ve seen three frames and want to predict the next three.
During training, we know the whole clip. We keep the observed frames clean
and add the same level of noise to all three future frames.
Let’s sample the noise again. Same level, new pattern.
Different draws can give us different futures from the same observations.

#independence|Where motion enters|독립적으로 뽑는 것은 순방향 잡음이다. denoiser가 프레임 사이의 움직임을 학습할 수 있다는 점도 짚는다. earlier 뒤에서 잠시 쉬고 when we add the noise를 강조한다.
Look at the same spot in those three future frames.
Many video diffusion models draw noise *independently* for each frame.
The noise in one frame tells us nothing about the noise in the next.
The denoiser can still look across frames to learn motion.
Could we connect frames even earlier, *when we add the noise?*

#ema|DyDiff gives noise a memory|신호와 잡음에 지수이동평균을 따로 적용한다. 같은 확산 단계에서 시차가 한 칸씩 늘 때마다 잡음 상관에 같은 수를 곱한다. 감쇠율 하나를 스케줄이 미리 정한다는 점을 짚는다.
Guo and colleagues did exactly that with Dynamical Diffusion, or *DyDiff*.
They blend each new input with a fraction of the previous mixture.
They apply this exponential moving average separately to the signal and the noise.
For example, at this noise level, neighboring frames have a noise correlation of about one half.
Two frames apart, it’s about a quarter.
The schedule sets *one decay rate*. Here, each extra frame roughly halves the correlation.

#correlations|Learning the shape of noise correlations|위는 SEVIR 레이더, 아래는 난류다. 같은 확산 단계에서 두 곡선이 어떻게 달라지는지 보여 준다. 행렬의 한 칸은 두 프레임에 넣는 잡음의 상관이다. 시차 1과 4의 양수 두 값을 비교하며 더 먼 쪽이 두 배 넘게 크다는 점을 강조한다. 시차 2의 음수는 변화의 한 예다.
Should radar and turbulent flow really share the same decay curve?
DSSD mixes frames across *multiple time scales*. That lets it learn a different curve for each dataset.
Take SEVIR radar data, for example. Each square shows the noise correlation for a pair of frames.
Neighboring frames have a *lag of one*. Here, their noise correlation is about *point zero nine*.
Two frames apart, it even dips below zero.
Four frames apart, it’s *point two two*. That’s more than twice the correlation between neighbors.
For turbulent flow, the curve flattens out. By lag four, the correlation is almost zero.

#bridge|Two tildes in the forward process|물결표가 나타날 때 신호와 잡음을 각각 짚는다. 모든 프레임에서 잡음 분산이 같아야 한다는 조건을 말하고 첫 프레임을 강조한다.
How does DSSD learn such different patterns? Let’s go back to diffusion step t.
We scale the clean future, x, and the noise, epsilon. Then we add them.
DSSD keeps those scale factors. The tildes show where we mix frames.
One state-space model controls both kinds of mixing.
We train it together with the denoiser.
Every frame needs the same noise variance, even the first.

#coordinate|The first value passes through|계산 예시에서 위치 A를 고르고 첫 줄을 가리킨다. “Point six goes in. Point six comes out.”을 같은 박자로 읽는다. B에서는 W가 그대로인 점만 강조한다. 16장에서 0.60을 다시 짚는다.
The encoder maps each frame to a grid of features. That’s where we add noise.
For example, take five future frames. Pick one channel and one location, A.
We draw one independent noise value per frame at that spot.
Each row of the matrix W gives the mixing weights for one frame.
*Point six* goes in. *Point six* comes out. Keep that first row in mind.
At location B, the numbers change, but W stays the same.

#state|A single pulse|잡음 수준을 고정하고 한 번의 펄스에 대한 반응을 본다. 대각행렬의 한 성분을 강조할 때부터 한 모드만 따라간다.
To build W, let’s follow a single input through time.
Hold the noise level fixed. Send in one pulse, then only zeros.
The hidden state, h, remembers the pulse.
The transition matrix A carries that memory from frame to frame.
Since A is *diagonal*, we can follow one component at a time.
The pulse is gone, but the response keeps changing sign as it fades.
We call this fading wave a *mode*.

#complex-mode|From rotation to a real wave|반지름과 회전각은 점의 움직임으로 보여준다. complex conjugate 뒤에서 잠시 쉬고 실수축 대칭이라고 풀어 준다. 금색 점의 가로 위치가 파형의 높이로 이어지는 순간을 보여준다.
Why does the response change sign?
At each frame, we multiply the state by a complex number, the *pole* p.
Decay controls how much the state shrinks. Frequency controls how far it turns.
In this example, the point moves inward
and rotates.
Pair it with its *complex conjugate*, the reflection across the real axis.
Average the two points, and their vertical components cancel.
The gold dot’s horizontal position gives us the *height* of the wave on the right.
Watch the dot cross zero. The wave goes negative, then positive again.

#pole-map|Six pairs in the complex plane|논문 그림 2(c)는 별도 예시다. 같은 색의 극점 쌍과 파형을 연결한다. 1·2번의 회전 속도와 6번의 빠른 감쇠만 비교하고 반경은 모두 읽지 않는다.
Here’s a different example from the paper, with six pairs of poles.
Each pair produces the wave of the same color.
Every pair sits inside the unit circle, so every wave fades.
Mode one is near the edge. Its wave fades slowly.
Mode two has a similar radius. Its larger angle makes it oscillate faster.
Mode six sits close to the center. Its wave fades almost immediately.

#modes|Combining damped waves|감쇠 파라미터 1, 진동수 0인 한 모드로 DyDiff의 EMA를 얻는다. 실제 영상 모델은 여섯 모드의 감쇠율과 진동수, 비중을 학습한다. 시간축 혼합에 쓰는 18개 파라미터를 공유한다. 두 곡선이 같은 모드를 서로 다른 잡음 수준에서 그린 것임을 강조하고 정규화로 넘어간다.
With one mode set just right, we get DyDiff’s moving average. Our video model combines six.
Back in our first example, the wave we followed is mode two.
For each mode, we learn how quickly it fades,
how fast it oscillates,
and how much weight to give it.
That’s *eighteen parameters* for mixing, shared across clips, locations, and diffusion steps.
The noise schedule sets the step size in the state-space model.
These two waves come from the same mode at different noise levels.
We rescale the weighted sum so the squares add up to one.
That’s our memory kernel, u.

#memory|The present and the past|제곱근을 쓰는 이유는 독립적인 단위분산 입력에서 가중치의 제곱이 분산에 기여하기 때문이다. 예시 γ = 0.5를 유지하고 잡음을 제거할수록 현재의 비중이 커진다고만 설명한다.
Our filter, w, uses this kernel for past inputs, starting one frame back.
We weight the current input by *the square root of gamma*. Why a square root?
Imagine a long sequence of independent noise samples, each with variance one.
Each weight contributes its square to the output variance. For example, set gamma to one half.
The current input supplies half the variance. Earlier inputs share the rest.
As we denoise, the current input’s share grows.

#lag|From shared inputs to correlation|γ는 계속 0.5다. multiply에서 같은 열의 두 가중치를, add에서 여러 열의 합을 짚는다. −0.32는 계산 예시다. 같은 계산을 모든 시차에 적용하면 7장에서 본 형태의 행렬이 된다는 점을 짚는다.
With gamma at one half, what connects two frames?
Each column shows how much weight two frames give the same noise sample.
Products of independent, zero-mean draws average to zero. For shared draws, multiply the weights and add.
At lag zero, the rows line up exactly. The squares add up to one.
Shift one row by a frame. The correlation is positive.
Shift it one more frame. Now the first two positive weights line up with negative ones.
In this example, the correlation drops to *minus point three two*.
Repeat this for every lag, and we get the full noise correlation matrix, J.

#cholesky|Getting the first frame right|첫 프레임이 어떤 과거를 돌아볼 수 있을지 물은 뒤 잠시 쉰다. 클립 이전 입력을 0으로 두면 첫 분산이 반으로 줄어든다. “Remember point six?”로 9장을 떠올리게 하고 W의 첫 줄을 보여준다.
But what’s the first frame supposed to look back at?
For example, take eight frames and keep gamma at one half.
With zeros for the missing inputs, the first frame gets *only half the variance* it needs.
Can we match J using just eight independent noise samples?
Yes. The Cholesky factor of J gives us W.
Remember *point six*? The first row just multiplies it by one.
Each row uses only the current input and earlier ones.
Every row has length one, and the dot products give us the correlations in J.

#branches|One frame, two histories|“The signal has a history.” 뒤에서 잠시 쉬고 잡음에 대해 묻는다. 관측 2장과 미래 3장은 예시다. 신호의 3행과 잡음의 1행이 같은 시점이다. G만 쓸 때 필요한 분산의 약 3분의 2가 남는다.
The signal has a history. What about the noise?
For example, suppose we observe two frames and predict the next three.
For the signal, two observations come first. So the first future frame is in row three.
H brings in those observations. G mixes the future frames.
For noise, that same frame is in *row one*. Only future frames get noise.
Using G alone gives us only two thirds of the variance we need.
So we build B using only the future frames. Its first weight is one.

#process|Putting the forward process together|o는 관측, x는 깨끗한 미래다. Bε의 분산은 1이고 σ를 곱한 뒤에는 σ²이다. 원하는 확산 단계의 훈련 입력을 한 번에 뽑을 수 있다고 마무리한다.
Now we can explain those two tildes.
H brings in the observations, o. G mixes the clean future, x.
B correlates the noise across frames, keeping the variance in each frame at one.
We scale the two terms and add them.
Given the clean clip, the result is Gaussian, with noise variance sigma squared in every frame.
So we can sample a training input at any noise level in one shot.

#training|Learning through both paths|before scaling을 강조한다. 18장의 σ²와 구분해 학습 목표 Bε의 분산이 각 프레임에서 1임을 짚는다. 목표를 줄여 손실을 낮출 수 있는지 물은 뒤 답한다.
Our target is the *mixed noise* itself, before scaling by sigma.
The same eighteen parameters shape both the noisy input and the target.
Gradients flow through both paths. Could the model lower its loss just by shrinking the target?
No. The target’s variance stays at one in every frame.

#sampling|Undo the mixing and mix again|난수는 처음 한 번만 뽑는다. 두 삼각 연립방정식을 풀어 깨끗한 미래와 원래 잡음을 추정한다. 다음 잡음 수준에서 달라진 가중치로 다시 섞는다.
To start a forecast, we draw independent noise once and mix it with B.
That’s *all the randomness* our DDIM sampler needs.
We predict the mixed noise and subtract its contribution.
Then we undo the scaling and remove the history term.
We solve two triangular systems to estimate the clean future and the original noise.
Why undo the mixing? The weights change at the next noise level.
We recombine our estimates using those new weights.
At the final step, mixing stops and we decode the forecast.

#consistency|What one DDIM step estimates|첫 질문에서 one ideal step을 강조한다. 같은 관측과 현재 입력에 부합하는 두 가능성을 같은 확률로 두고 각 경로의 미래와 잡음을 고정한다. 마름모가 나타날 때 halfway between을 읽는다.
What does one ideal step estimate? For example, imagine two equally likely paths
that explain the same noisy clip given the same observations.
Keep the clean future and noise draw fixed along each path.
Under squared error, the ideal denoiser averages the two mixed noise values.
One DDIM step lands *halfway between* the two possible next states.
Change the initial noise draw, and that midpoint can move.

#information|How much can the noisy input reveal?|관측과 잡음 수준을 고정한다. 깨끗한 미래를 보지 않고도 분포를 맞출 수 있다는 점을 먼저 말한다. 독립 잡음은 증명에서만 쓰므로 just for the proof에서 한 박자 쉰다.
Does mixing reveal more about the future? Keep the observations and noise level fixed.
We can match the distribution of DSSD’s noisy input without seeing the clean future.
We start with a standard noisy sample,
then mix in the observations and independent noise.
That extra noise is just for the proof.
Mixing adds no information here. It changes the denoiser’s target and the sampling path.

#learned|Two datasets, two noise patterns|7장에서 본 주입 잡음의 상관을 다시 비교한다. SEVIR는 시차 5, Turbulence는 시차 10까지 실선으로 그린다. 점선은 필터를 더 긴 수열에 적용했을 때의 특성이다. 실제 영상의 상관과 구분한다.
Let’s go back to radar and turbulent flow. What did those six modes learn to do?
On SEVIR, the noise correlation dips below zero, then *rebounds* by lag four.
For turbulent flow, it fades to nearly zero in just a few frames.
The solid lines cover all the lags in each forecast window.
The dashed lines show what happens on longer sequences. The radar curve keeps oscillating.
Did that help us forecast? Let’s see.
`;
