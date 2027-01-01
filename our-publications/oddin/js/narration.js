// Each line is one click. *...* marks a spoken emphasis. ~ is silent.
const chapters = `
#cover|Oddin|학회명과 전체 제목은 화면으로 보여 준다. 이름과 소속을 말한 뒤 질문을 던지고, Oddin은 Odin처럼 발음한다.
Hi, I’m Hankyeol Kim from the DSBA Lab at Seoul National University.
Can a model reason visually without drawing every step?
Our method, *Oddin*, draws only the final answer.

#crossing|Three seconds at a crossroads|왼쪽 초록불로 시선을 유도한다. 초록불 다음은 노란불이고 각 색이 4초씩 유지된다. 3초 뒤 숫자를 짐작할 시간을 준다.
Take this intersection. What will it look like in *three seconds*?
The light on the left turns yellow in one second.
Yellow lasts four seconds. What will the timer say?
~왼쪽 신호등의 숫자를 예측하도록 1.5초간 기다린다.

#draw|Drawing the intermediate steps|입력과 모델이 그린 세 장을 구분한다. 신호등 아래 숫자를 따라가며 four, three, two를 끊어 읽는다. 세 장은 추론 구간에서 생성한 이미지다.
Here, *SenseNova-U1.5* alternates between text and images.
Watch the yellow light count down. Four, three, *two*.
It redraws the whole road each time.
Can we skip the first two drawings?

#blocks|Four tokens per step|같은 위치에 중간 이미지 대신 블록이 나타난다. 4개는 학습 토큰 수이며 양쪽 경계 토큰은 따로 센다. 마지막에 실제 Oddin 출력을 보여 준다.
Oddin replaces each intermediate image with *four learned tokens*.
Its understanding branch processes these tokens alongside the text.
It chooses whether to add another block or draw the answer.
Two blocks, *one image*. The timer still reads two.

#teacher|Learning from verified traces|신호등은 교사와 학생 시퀀스의 구조를 설명하는 예다. 이 평가 문제 자체가 훈련에 들어갔다는 뜻은 아니다. 검증 대상은 마지막 그림이다.
How do we train those tokens?
We use SenseNova as both teacher and student.
We collect the teacher’s reasoning traces and keep *17,051* with verified final images.
The student keeps the teacher’s text and replaces intermediate images with blocks.

#loss|Three training signals|먼저 고정된 생성부와 블록 전용 LoRA를 보여 준다. 수식은 읽지 않고 각 항이 가르치는 행동을 말한다. 중간 이미지 복원 손실은 없다.
We freeze the backbone and use LoRA adapters only inside latent blocks.
The student reconstructs the teacher’s *final image*, with extra weight on edited regions.
It also learns to match the teacher’s next-token predictions.
A third loss teaches when to generate the final image.
The blocks never have to reconstruct the intermediate images.

#cost|Generated tokens per problem|이 값은 입력을 제외한 문제당 평균 생성 토큰 수다. 시간이나 FLOPs 절감률로 읽지 않는다. 블록 하나에 경계 토큰 2개도 포함된다.
How many tokens do we save at inference?
Interleaved reasoning averages nearly eight images per problem.
Oddin averages four latent blocks and one image.
That’s *84 percent fewer* generated tokens overall.

#accuracy|Accuracy on seven tasks|비교하는 세 방식은 모두 SenseNova-U1.5 기반이다. Text CoT도 마지막에는 이미지를 생성한다. 700문제 평균치로 소수점 둘째 자리까지 반올림한 값이다. 포스터와 같은 채점에서 Interleaved는 52%다.
We tested on *700 problems* across seven VBVR-Pro tasks.
With text reasoning, SenseNova gets 39 percent right.
Our poster reports 52 percent for interleaved reasoning.
Oddin reaches *65 percent*.

#tasks|Where the gains come from|색과 기호를 함께 사용한다. 두 수치의 차이는 퍼센트포인트다. 포스터 기준 Dot to Dot의 예외를 말한다.
In this comparison, Oddin improves on *six of seven tasks*.
Rotation Puzzle jumps from 64 to 97 percent.
On *Dot to Dot*, accuracy falls from 63 to 49 percent.

#mistake|An extra line|왼쪽부터 원본, Interleaved의 최종 이미지, Oddin의 최종 이미지다. 두 결과의 4번 점을 비교한다. 연결을 강조하는 점선은 실제 픽셀 위의 설명 표시다.
Watch dot four in this example. It should connect only to three and five.
Oddin adds an *extra line* to dot one.

#attention|Following the dots|위쪽은 정답 단계, 아래쪽은 입력에 대한 attention이다. 빨간 영역이 새로 연결된 점 근처로 이동하는지 본다. 한 문제에서 관찰한 패턴이다.
So what do the blocks pay attention to?
Here are the correct steps for another example.
Below, warmer colors indicate stronger attention to the input.
In this example, attention follows the *newly connected dot*.
~네 열을 왼쪽부터 오른쪽까지 살펴볼 시간을 2초 준다.

#mask|Hiding the blocks|별도의 30문제 분석이다. 같은 텍스트를 재생하며 이후 단계와 최종 이미지 생성에서 가려진 블록을 보지 못하게 한다. 주 평가의 100문제와 표본이 다르다.
Do those blocks actually affect the answer?
We tested 30 Dot to Dot problems. Oddin solved 17.
We replayed the same text, masking all blocks from later attention.
Oddin then solved just *one*.

#close|One final image|처음의 왼쪽 신호등으로 돌아간다. 마지막 QR은 포스터의 발표자 홈페이지로 연결된다. 인사한 뒤 3초 정도 멈춘다.
Back at the intersection, the yellow light has *two seconds* left.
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
const acts=[[0,'Question'],[3,'Method'],[6,'Results'],[10,'Analysis'],[12,'Closing']];
const actName=i=>acts.filter(a=>i>=a[0]).at(-1)[1];
const cuts=sceneList.flatMap((scene,i)=>scene.lines.map((line,k)=>({scene,i,k,line,pause:scene.pauses[k]})));
const address=({scene,k})=>'#'+scene.id+(k?'/'+(k+1):'');
const cueIndex=(scene,n)=>Math.max(0,Math.min(scene.lines.length-1,(parseInt(n,10)||1)-1));
const lineHTML=line=>line.replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/\*([^*]+)\*/g,'<em>$1</em>');
