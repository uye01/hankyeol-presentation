// Each line is one click. *...* marks a spoken emphasis. ~ is silent.
const chapters = `
#cover|Oddin|세 저자와 소속을 함께 소개한다. 한 박자 쉬고 발표자 Hankyeol Kim을 밝힌 뒤 Oddin의 연구 주제를 한 문장으로 소개한다. Oddin은 Odin처럼 발음한다.
Hi, we’re Jaeyong Ko, Hankyeol Kim, and Pilsung Kang from the DSBA Lab at Seoul National University.
I’m *Hankyeol Kim*, and I’ll be presenting today.
*Oddin* is our method for visual reasoning in unified multimodal models.

#crossing|Three seconds at a crossroads|왼쪽 초록불에 시선을 모은다. 노란불의 시작 숫자는 4다. 입력에서 3초가 지난 시점의 숫자를 떠올릴 시간을 준다.
What will this intersection look like in *three seconds*?
On the left, green turns to yellow in one second.
Yellow lasts four seconds. What will the timer show?
~왼쪽 신호등의 숫자를 예측하도록 1.5초간 기다린다.

#visual|Why a picture helps|텍스트 답은 설명용 예시다. 오른쪽 그림은 정답 프레임이다. 마지막에 같은 모델이 그린 장면을 다음 단계의 입력으로 다시 활용하는 이유를 말한다.
A vision-language model might say *“two seconds.”*
The task asks us to draw *all four timers* in place.
A *unified multimodal model* can draw the next state and reason from that image.

#model|One model, two branches|Transfusion은 단일 Transformer에 언어 모델링과 이미지 확산을 결합했다. SenseNova-U1.5에서는 두 브랜치가 attention을 공유한다. 이미지 한 장을 만드는 반복 비용은 다음 장면에서 설명한다.
An early model, *Transfusion*, uses one Transformer to predict text and denoise images.
We use *SenseNova-U1.5*. Its understanding and generation branches share attention.

#draw|Drawing the intermediate steps|첫 장의 왼쪽 신호등을 가리킨다. 각 그림을 다시 읽어 다음 장면을 만든다. 50은 이번 실험에서 그림 한 장에 사용한 denoising step 수다.
One reads the scene. The other draws the next frame.
With each update, the timer counts down. Four, three, *two*.
We spend *50 denoising steps* per image, redrawing the same road.
Could we track those changes without drawing every step?

#blocks|Inside a latent block|청록색 칸 하나가 latent token이다. 블록 안의 네 입력 임베딩은 독립적으로 학습하고 모든 블록에서 같은 순서로 재사용한다. 양쪽 경계 토큰까지 세면 블록당 여섯 자리다. 같은 벡터로 시작해도 입력 그림과 앞선 추론에 attention을 적용한 뒤의 은닉 상태는 달라진다. 블록 수는 모델이 결정한다.
Oddin replaces each intermediate image with a *latent block*.
It contains four *latent tokens*, each with its own learned vector.
We reuse those vectors. Their hidden states depend on the image and the reasoning so far.
The understanding branch decides whether to add another block or draw the answer.
Here, Oddin draws the correct time after *two blocks*.

#vbvr|Why we chose VBVR-Pro|최종 그림만으로 채점할 수 있어야 중간 그림을 생략한 모델도 평가할 수 있다. 2026년 8월 발표된 VBVR-Pro는 VBVR 150개 과제를 개편하고 150개를 추가했다. 125만 개는 250개 훈련 과제의 전체 예시 수다. 교사 성공률이 20%를 넘고 최종 그림을 자동 채점할 수 있는 7개 과제를 골랐다.
Since Oddin draws only once, we need tasks with a verifiable *final image*.
We chose *VBVR-Pro*, the August 2026 follow-up to VBVR.
It covers *300 tasks* and includes 1.25 million training examples.
In *Dot to Dot*, intermediate images let the scorer check the drawing order.
On *seven tasks*, including this one, we can score Oddin from its final image alone.

#teacher|Learning from verified traces|신호등은 교사와 학생 시퀀스의 구조를 설명하는 예다. 이 평가 문제 자체가 훈련에 들어갔다는 뜻은 아니다. 검증 대상은 마지막 그림이다.
How do we train Oddin’s blocks?
In *self-distillation*, SenseNova serves as both teacher and student.
We kept *17,051* teacher solutions with verified final images.
The student keeps the text and replaces intermediate images with blocks.

#loss|Training the latent blocks|기존 모델 가중치는 고정한다. LoRA는 경계 토큰을 포함한 블록 위치에서만 작동한다. rank는 16, α는 32다. 블록 입력 임베딩과 출력층의 두 행도 학습한다. 출력층의 <lnt>는 다음 블록을, <img>는 최종 이미지 생성을 시작한다. 수식은 읽지 않고 세 가지 학습 신호의 역할을 설명한다.
We freeze SenseNova and train small *LoRA adapters* that act only inside latent blocks.
We also train the block embeddings and *two rows* of the output layer.
The student learns to draw the teacher’s *final image*, focusing on changed regions.
It also matches the teacher’s next-token predictions.
A third objective teaches it when to draw.
The blocks never have to reconstruct intermediate images.

#cost|Generated tokens per problem|이 값은 입력을 제외한 문제당 평균 생성 토큰 수다. 시간이나 FLOPs 절감률로 읽지 않는다. 블록 하나에 경계 토큰 2개도 포함된다.
Each image counts as over a thousand tokens.
Interleaved reasoning uses nearly eight images per problem.
Oddin averages four blocks and one image.
Oddin generates *84 percent fewer tokens* than interleaved reasoning.

#accuracy|Accuracy on seven tasks|비교하는 세 방식은 모두 SenseNova-U1.5 기반이다. Text CoT도 마지막에는 이미지를 생성한다. 포스터의 700문제 평균 정답률을 정수 퍼센트로 표시했다. Interleaved의 52%는 물체 이동 과제에서 첫 예측 이미지도 참조하는 채점 방식의 결과다.
We compared accuracy across three methods on *700 test problems*.
SenseNova scores 39 percent when it reasons in text before drawing.
With interleaved reasoning, that rises to 52 percent.
Oddin reaches *65 percent*.

#tasks|Where the gains come from|색과 기호를 함께 사용한다. 두 수치의 차이는 퍼센트포인트다. 포스터 기준 Dot to Dot의 예외를 말한다.
Oddin beats interleaved reasoning on *six of seven tasks*.
On Rotation Puzzle, accuracy rises from 64 to 97 percent.
On *Dot to Dot*, though, accuracy drops from 63 to 49 percent.

#mistake|An extra line|왼쪽부터 원본, Interleaved의 최종 이미지, Oddin의 최종 이미지다. 두 결과의 4번 점을 비교한다. 연결을 강조하는 점선은 실제 픽셀 위의 설명 표시다.
Look at dot four. It should connect only to three and five.
Oddin draws an *extra line* to dot one.

#attention|Following the dots|위쪽은 정답 단계, 아래쪽은 입력에 대한 attention이다. 빨간 영역이 새로 연결된 점 근처로 이동하는지 본다. 한 문제에서 관찰한 패턴이다.
What do the blocks track as the drawing unfolds?
Here’s another Dot to Dot puzzle.
Warmer colors indicate stronger attention to the input.
Here, attention follows each *newly connected dot*.
~네 열을 왼쪽부터 오른쪽까지 살펴볼 시간을 2초 준다.

#mask|Hiding the blocks|별도의 30문제 분석이다. 같은 텍스트를 재생하면서 이후 추론 단계와 최종 이미지 생성 단계 모두에서 블록을 가렸다. 주 평가의 100문제와 표본이 다르다.
Do the blocks affect the answer?
In a separate test, Oddin solved 17 of 30 Dot to Dot problems.
We replayed the same text, hiding each block from later steps.
Oddin then solved just *one*.

#close|One final image|처음의 왼쪽 신호등으로 돌아간다. 마지막 두 QR 코드는 왼쪽부터 Jaeyong Ko와 Hankyeol Kim의 홈페이지로 연결된다. 인사한 뒤 3초 정도 멈춘다.
Back at the intersection, *two seconds* remain.
Oddin tracks the changes with latent blocks and draws the scene just once.
Thanks for watching.
`;

const sceneList=chapters.trim().split(/^#/m).filter(Boolean).map(chunk=>{
  const [meta,...rows]=chunk.trim().split('\n');
  const [id,title,direction]=meta.split('|');
  const lines=rows.map(row=>row.startsWith('~')?'':row);
  const pauses=rows.map(row=>row.startsWith('~')?row.slice(1):'');
  return {id,title,direction,lines,pauses};
});
const acts=[['cover','Opening'],['crossing','Motivation'],['blocks','Method'],['vbvr','Data and training'],['cost','Results'],['attention','Analysis'],['close','Closing']]
  .map(([id,name])=>[sceneList.findIndex(s=>s.id===id),name]);
const actName=i=>acts.filter(a=>i>=a[0]).at(-1)[1];
const cuts=sceneList.flatMap((scene,i)=>scene.lines.map((line,k)=>({scene,i,k,line,pause:scene.pauses[k]})));
const address=({scene,k})=>'#'+scene.id+(k?'/'+(k+1):'');
const cueIndex=(scene,n)=>Math.max(0,Math.min(scene.lines.length-1,(parseInt(n,10)||1)-1));
const lineHTML=line=>line.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replace(/\*([^*]+)\*/g,'<em>$1</em>')
  .replace(/\b(Jaeyong Ko|Hankyeol Kim|Pilsung Kang|from the DSBA Lab)\b/g,'<bdi style="white-space:nowrap">$1</bdi>');
