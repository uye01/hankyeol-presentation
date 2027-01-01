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
But the task asks for a picture with *all four timers* in place.
A *unified multimodal model* can draw each update and use it to predict the next.

#model|One model, two branches|Transfusion은 단일 Transformer에 언어 모델링과 이미지 확산을 결합했다. SenseNova-U1.5에서는 두 브랜치가 attention을 공유한다. 이미지 한 장을 만드는 반복 비용은 다음 장면에서 설명한다.
How does that work? *Transfusion* combines text prediction and image denoising in one Transformer.
We use *SenseNova-U1.5*. Its understanding and generation branches share attention.

#draw|Drawing the intermediate steps|첫 장의 왼쪽 신호등을 가리킨다. 각 그림을 다시 읽어 다음 장면을 만든다. 50은 이번 실험에서 그림 한 장에 사용한 denoising step 수다.
One reads the scene. The other draws it a second later.
With each update, the timer counts down. Four, three, *two*.
In our setup, each image takes *50 denoising steps*, even for the unchanged road.
Could we track those changes without drawing every step?

#blocks|Four tokens per step|같은 위치에 중간 이미지 대신 블록이 나타난다. 4개는 학습 토큰 수이며 양쪽 경계 토큰은 따로 센다. 마지막에 실제 Oddin 출력을 보여 준다.
Oddin replaces each intermediate image with a block of *four learned tokens*.
The understanding branch reads these blocks alongside the text.
It decides when to keep reasoning and when to draw.
Here, *two blocks* and one image give us the right answer.

#vbvr|Why we chose VBVR-Pro|최종 그림만으로 채점할 수 있어야 중간 그림을 생략한 모델도 평가할 수 있다. 2026년 8월 발표된 VBVR-Pro는 VBVR 150개 과제를 개편하고 150개를 추가했다. 125만 개는 250개 훈련 과제의 전체 예시 수다. 교사 성공률이 20%를 넘고 최종 그림을 자동 채점할 수 있는 7개 과제를 골랐다.
To test Oddin, we needed tasks we could score from the *final image alone*.
We chose *VBVR-Pro*, introduced in August 2026 as a follow-up to VBVR.
It covers *300 tasks* and includes 1.25 million training examples.
Some tasks also score intermediate images. *Dot to Dot* checks the drawing order.
We picked *seven tasks* where we could automatically score just the final picture.

#teacher|Learning from verified traces|신호등은 교사와 학생 시퀀스의 구조를 설명하는 예다. 이 평가 문제 자체가 훈련에 들어갔다는 뜻은 아니다. 검증 대상은 마지막 그림이다.
How do we train on those seven tasks?
In *self-distillation*, SenseNova serves as both teacher and student.
We kept *17,051* teacher solutions with correct final images.
The student keeps the text and replaces intermediate images with blocks.

#loss|Three training signals|먼저 고정된 생성부와 블록 전용 LoRA를 보여 준다. 수식은 읽지 않고 각 항이 가르치는 행동을 말한다. 중간 이미지 복원 손실은 없다.
We freeze the backbone and use LoRA only inside blocks.
The student learns to draw the *final image*, emphasizing changed regions.
It also matches the teacher’s next-token predictions.
A third objective teaches it when to draw.
The blocks never have to reconstruct intermediate images.

#cost|Generated tokens per problem|이 값은 입력을 제외한 문제당 평균 생성 토큰 수다. 시간이나 FLOPs 절감률로 읽지 않는다. 블록 하나에 경계 토큰 2개도 포함된다.
The savings add up. Each image costs over a thousand tokens.
Interleaved reasoning uses nearly eight images per problem.
Oddin averages four blocks and one image.
That’s *84 percent fewer* generated tokens overall.

#accuracy|Accuracy on seven tasks|비교하는 세 방식은 모두 SenseNova-U1.5 기반이다. Text CoT도 마지막에는 이미지를 생성한다. 700문제 평균치로 소수점 둘째 자리까지 반올림한 값이다. 포스터와 같은 채점에서 Interleaved는 52%다.
What about accuracy? We scored final images on *700 test problems*.
When SenseNova reasons in text first, it gets 39 percent right.
Drawing intermediate steps raises that to 52 percent.
Oddin reaches *65 percent*.

#tasks|Where the gains come from|색과 기호를 함께 사용한다. 두 수치의 차이는 퍼센트포인트다. 포스터 기준 Dot to Dot의 예외를 말한다.
Oddin beats interleaved reasoning on *six of seven tasks*.
Rotation Puzzle improves from 64 to 97 percent.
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

#mask|Hiding the blocks|별도의 30문제 분석이다. 같은 텍스트를 재생하며 이후 단계와 최종 이미지 생성에서 가려진 블록을 보지 못하게 한다. 주 평가의 100문제와 표본이 다르다.
Does that information affect the answer?
Oddin solved 17 of 30 Dot to Dot problems.
We replayed the same text but hid the blocks from later steps.
With the blocks hidden, it solved just *one*.

#close|One final image|처음의 왼쪽 신호등으로 돌아간다. 마지막 두 QR 코드는 왼쪽부터 Jaeyong Ko와 Hankyeol Kim의 홈페이지로 연결된다. 인사한 뒤 3초 정도 멈춘다.
Back at the intersection, *two seconds* remain.
Oddin tracks the changes in a few tokens and draws the scene just once.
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
