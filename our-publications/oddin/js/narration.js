// Each line is one click. *...* marks a spoken emphasis. ~ is silent.
const chapters = `
#cover|Oddin|세 저자와 소속을 함께 소개한다. 한 박자 쉬고 발표자 Hankyeol Kim을 밝힌 뒤 질문을 던진다. Oddin은 Odin처럼 발음한다.
Hi, we’re Jaeyong Ko, Hankyeol Kim, and Pilsung Kang from the DSBA Lab at Seoul National University.
I’m *Hankyeol Kim*, and I’ll present our work today.
Can a model reason visually without drawing every step?
Our method, *Oddin*, draws only the final answer.

#vbvr|Visual reasoning in VBVR-Pro|300개는 전체 과제 유형의 수다. 125만 개는 250개 유형에서 만든 훈련 예시 수다. 점 잇기 원 과제는 선을 하나씩 그리며 순서도 채점한다. 이 발표에서 비교할 지표는 최종 그림의 정답률이다.
*VBVR-Pro* spans 300 visual reasoning tasks, from rotating pipes to tracking falling dominoes.
Dot to Dot requires *intermediate images* so the scorer can check the drawing order.
We focus on seven tasks with a verifiable *final image*.

#crossing|Three seconds at a crossroads|왼쪽 초록불에 시선을 모은다. 노란불의 시작 숫자는 4다. 입력에서 3초가 지난 시점의 숫자를 떠올릴 시간을 준다.
What will this intersection look like in *three seconds*?
The green light turns yellow in one second.
Yellow lasts four seconds. What will the timer say?
~왼쪽 신호등의 숫자를 예측하도록 1.5초간 기다린다.

#visual|Why a picture helps|텍스트 답은 설명용 예시다. 오른쪽 그림은 정답 프레임이다. 마지막에 같은 모델이 그린 장면을 다음 단계의 입력으로 다시 활용하는 이유를 말한다.
A vision-language model that answers in text could say *“two seconds.”*
It can’t draw *all four timers* in the right places.
A *unified multimodal model* can draw each update and read it back to track all four lights.

#model|One model, two branches|Transfusion은 단일 Transformer에 언어 모델링과 이미지 확산을 결합했다. SenseNova-U1.5에서는 두 브랜치가 attention을 공유한다. 이미지 한 장을 만드는 반복 비용은 다음 장면에서 설명한다.
*Transfusion* uses one Transformer to predict text and denoise images.
*SenseNova-U1.5* separates understanding and generation into two branches that share attention.

#draw|Drawing the intermediate steps|첫 장의 왼쪽 신호등을 가리킨다. 각 그림을 다시 읽어 다음 장면을 만든다. 50은 이번 실험에서 그림 한 장에 사용한 denoising step 수다.
One branch reads the scene. The other draws the next second.
Each drawing guides the next. Four, three, *two*.
We spend *50 denoising steps* per image, redrawing even the unchanged road.
Can we skip those first two drawings?

#blocks|Four tokens per step|같은 위치에 중간 이미지 대신 블록이 나타난다. 4개는 학습 토큰 수이며 양쪽 경계 토큰은 따로 센다. 마지막에 실제 Oddin 출력을 보여 준다.
Oddin replaces each intermediate image with *four learned tokens*.
The understanding branch processes them alongside text.
It chooses when to stop and draw.
Two blocks, *one image*. Still two seconds.

#teacher|Learning from verified traces|신호등은 교사와 학생 시퀀스의 구조를 설명하는 예다. 이 평가 문제 자체가 훈련에 들어갔다는 뜻은 아니다. 검증 대상은 마지막 그림이다.
How do we train those tokens?
SenseNova serves as both teacher and student.
We keep *17,051* teacher traces with verified final images.
The student keeps the text and substitutes blocks for intermediate images.

#loss|Three training signals|먼저 고정된 생성부와 블록 전용 LoRA를 보여 준다. 수식은 읽지 않고 각 항이 가르치는 행동을 말한다. 중간 이미지 복원 손실은 없다.
We freeze the backbone. LoRA runs only inside blocks.
The student reconstructs the *final image*, emphasizing edited regions.
It matches the teacher’s next-token predictions.
A third loss teaches when to draw.
No block has to reconstruct an intermediate image.

#cost|Generated tokens per problem|이 값은 입력을 제외한 문제당 평균 생성 토큰 수다. 시간이나 FLOPs 절감률로 읽지 않는다. 블록 하나에 경계 토큰 2개도 포함된다.
How many tokens does that save?
Interleaved reasoning averages nearly eight images per problem.
Oddin averages four latent blocks and one image.
That’s *84 percent fewer* generated tokens overall.

#accuracy|Accuracy on seven tasks|비교하는 세 방식은 모두 SenseNova-U1.5 기반이다. Text CoT도 마지막에는 이미지를 생성한다. 700문제 평균치로 소수점 둘째 자리까지 반올림한 값이다. 포스터와 같은 채점에서 Interleaved는 52%다.
We scored the final images on *700 problems*.
With text reasoning, SenseNova gets 39 percent right.
With interleaved reasoning, that rises to 52 percent.
Oddin reaches *65 percent*.

#tasks|Where the gains come from|색과 기호를 함께 사용한다. 두 수치의 차이는 퍼센트포인트다. 포스터 기준 Dot to Dot의 예외를 말한다.
Oddin beats interleaved reasoning on *six of seven tasks*.
Rotation Puzzle jumps from 64 to 97 percent.
On *Dot to Dot*, accuracy falls from 63 to 49 percent.

#mistake|An extra line|왼쪽부터 원본, Interleaved의 최종 이미지, Oddin의 최종 이미지다. 두 결과의 4번 점을 비교한다. 연결을 강조하는 점선은 실제 픽셀 위의 설명 표시다.
Watch dot four in this example. It should connect only to three and five.
Oddin adds an *extra line* to dot one.

#attention|Following the dots|위쪽은 정답 단계, 아래쪽은 입력에 대한 attention이다. 빨간 영역이 새로 연결된 점 근처로 이동하는지 본다. 한 문제에서 관찰한 패턴이다.
Where do the blocks look?
Here’s a different Dot to Dot puzzle.
Warmer colors show stronger attention to the input.
Attention follows each *newly connected dot*.
~네 열을 왼쪽부터 오른쪽까지 살펴볼 시간을 2초 준다.

#mask|Hiding the blocks|별도의 30문제 분석이다. 같은 텍스트를 재생하며 이후 단계와 최종 이미지 생성에서 가려진 블록을 보지 못하게 한다. 주 평가의 100문제와 표본이 다르다.
Do those blocks actually affect the answer?
Oddin solved 17 of 30 Dot to Dot problems.
We replayed the text but hid the blocks from later attention.
Oddin then solved just *one*.

#close|One final image|처음의 왼쪽 신호등으로 돌아간다. 마지막 두 QR 코드는 왼쪽부터 Jaeyong Ko와 Hankyeol Kim의 홈페이지로 연결된다. 인사한 뒤 3초 정도 멈춘다.
Back at the intersection, *two seconds* remain.
Oddin reasons through the steps and draws only the final answer.
Thanks for watching.
`;

const sceneList=chapters.trim().split(/^#/m).filter(Boolean).map(chunk=>{
  const [meta,...rows]=chunk.trim().split('\n');
  const [id,title,direction]=meta.split('|');
  const lines=rows.map(row=>row.startsWith('~')?'':row);
  const pauses=rows.map(row=>row.startsWith('~')?row.slice(1):'');
  return {id,title,direction,lines,pauses};
});
const acts=[['cover','Opening'],['visual','Motivation'],['blocks','Method'],['cost','Results'],['attention','Analysis'],['close','Closing']]
  .map(([id,name])=>[sceneList.findIndex(s=>s.id===id),name]);
const actName=i=>acts.filter(a=>i>=a[0]).at(-1)[1];
const cuts=sceneList.flatMap((scene,i)=>scene.lines.map((line,k)=>({scene,i,k,line,pause:scene.pauses[k]})));
const address=({scene,k})=>'#'+scene.id+(k?'/'+(k+1):'');
const cueIndex=(scene,n)=>Math.max(0,Math.min(scene.lines.length-1,(parseInt(n,10)||1)-1));
const lineHTML=line=>line.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replace(/\*([^*]+)\*/g,'<em>$1</em>')
  .replace(/\b(Jaeyong Ko|Hankyeol Kim|Pilsung Kang|from the DSBA Lab)\b/g,'<bdi style="white-space:nowrap">$1</bdi>');
