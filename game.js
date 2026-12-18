(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const steps = [
    {id:'clean',name:'Wafer cleaning',sub:'Čistenie kremíkového substrátu',machine:'CLEAN-01',material:'Silicon wafer',desc:'Monokryštalický kremík',title:'Čistenie waferu',kicker:'TECHNOLOGY MODULE 01',body:`<p>Pred začiatkom výroby musí byť povrch kremíkového waferu zbavený častíc, organických zvyškov a nežiaducich iónových nečistôt.</p><h3>Ako proces funguje?</h3><ul><li>Wafer sa vloží do čistiaceho modulu.</li><li>Povrch sa čistí vhodne zvolenou chemickou alebo fyzikálnou metódou.</li><li>Nasleduje oplach ultračistou vodou a sušenie.</li></ul><div class="callout"><b>Prečo je to dôležité?</b><br>Aj mikroskopická častica môže spôsobiť defekt štruktúry alebo znížiť výťažnosť výroby.</div><p><b>Zapamätaj si:</b> Čistota povrchu je základom reprodukovateľného polovodičového procesu.</p>`,question:'Čo je hlavným cieľom čistenia waferu?',answers:['Zvýšiť mechanickú hrúbku waferu','Odstrániť častice a chemické kontaminanty','Vytvoriť kovové kontakty'],correct:1,success:'Správne. Čistý povrch je nevyhnutný pre ďalšie procesy.'},
    {id:'coat',name:'Photoresist coating',sub:'Nanesenie fotorezistu',machine:'COAT-02',material:'Photoresist',desc:'Svetlocitlivý polymér',title:'Nanesenie fotorezistu',kicker:'TECHNOLOGY MODULE 02',body:`<p>Fotorezist je svetlocitlivý materiál, ktorý umožňuje preniesť geometrický vzor na povrch waferu.</p><h3>Spin coating – nanášanie odstredivou silou</h3><ul><li>Na stred waferu sa dávkuje malé množstvo fotorezistu.</li><li>Wafer sa roztočí vysokou rýchlosťou.</li><li>Odstredivá sila rozprestrie materiál do tenkej vrstvy.</li><li>Pred ďalším krokom sa vrstva stabilizuje predpečením (soft bake).</li></ul><div class="callout"><b>Kľúčový parameter:</b><br>Rovnomernosť a hrúbka vrstvy závisia najmä od vlastností rezistu, otáčok a času nanášania.</div>`,question:'Aký princíp sa využíva pri spin coatingu?',answers:['Magnetická indukcia','Odstredivá sila pri rotácii waferu','Iónová implantácia'],correct:1,success:'Správne. Rotácia rozprestrie fotorezist do tenkej vrstvy.'},
    {id:'litho',name:'Photolithography',sub:'Expozícia vzoru',machine:'LITHO-03',material:'Patterned wafer',desc:'Wafer s fotorezistom',title:'Fotolitografia',kicker:'TECHNOLOGY MODULE 03',body:`<p>Fotolitografia prenáša požadovaný geometrický vzor z fotomasky do svetlocitlivej vrstvy fotorezistu pomocou žiarenia.</p><h3>Základný postup</h3><ul><li>Wafer s fotorezistom sa zarovná voči maske.</li><li>Expozícia UV žiarením zmení rozpustnosť exponovaných oblastí rezistu.</li><li>Po vyvolaní vznikne rezistový obrazec.</li><li>Obrazec slúži ako dočasná maska pre leptanie alebo ďalší proces.</li></ul><div class="callout"><b>Pozitívny vs. negatívny rezist</b><br>Pri pozitívnom reziste sa exponované oblasti spravidla odstránia. Pri negatívnom reziste sa exponované oblasti stanú menej rozpustnými.</div>`,question:'Čo je výsledkom vyvolania fotorezistu?',answers:['Geometrický obrazec v reziste','Hotový zapuzdrený čip','Kremíkový monokryštál'],correct:0,success:'Správne. Vytvoril sa obrazec, ktorý možno použiť pri prenose štruktúry do vrstiev.'}
  ];
  const machines = [
    {x:.22,y:.32,w:118,h:100,step:0,label:'WAFER CLEAN',type:'clean'},
    {x:.76,y:.30,w:118,h:100,step:1,label:'SPIN COATER',type:'coat'},
    {x:.74,y:.73,w:138,h:112,step:2,label:'LITHOGRAPHY',type:'litho'}
  ];
  let W=800,H=560,player={x:400,y:440,r:13,speed:2.6},keys={},completed=[],near=null,modalStep=null,xp=0,toastTimer;
  let decor=[];
  function resize(){const rect=canvas.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,2);W=rect.width;H=rect.height;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);machines.forEach(m=>{m.px=m.x*W;m.py=m.y*H;m.pw=m.w*Math.min(W/800,1.1);m.ph=m.h*Math.min(H/560,1.1)});}
  function roundRect(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke()}}
  function drawRoom(){
    ctx.fillStyle='#dce9e8';ctx.fillRect(0,0,W,H);
    // subtle cleanroom floor grid
    ctx.strokeStyle='#c6d9d9';ctx.lineWidth=1;for(let x=0;x<W;x+=42){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    // perimeter walls
    roundRect(18,18,W-36,H-36,10,'#edf5f2','#a9c5c6');
    // wall panels and airflow ducts
    for(let i=0;i<6;i++){roundRect(42+i*(W-100)/6,25,(W-130)/7,15,3,'#c7dcdb','#b3cccb');ctx.fillStyle='#8eb5b7';for(let j=0;j<5;j++)ctx.fillRect(52+i*(W-100)/6+j*10,30,5,4)}
    // walkway
    ctx.fillStyle='#c6dddc';ctx.fillRect(45,H*.48,W-90,35);ctx.strokeStyle='#a5c4c4';ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(45,H*.655);ctx.lineTo(W-45,H*.655);ctx.stroke();ctx.setLineDash([]);
    // zones
    ctx.fillStyle='#799fa0';ctx.font='9px monospace';ctx.fillText('PROCESSING BAY  /  A-01',48,62);ctx.fillText('AUTHORIZED PERSONNEL ONLY',W-230,62);
    // floor drain circles
    for(let i=0;i<5;i++){ctx.strokeStyle='#bfd3d1';ctx.beginPath();ctx.arc(90+i*150,H-65,13,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(80+i*150,H-65);ctx.lineTo(100+i*150,H-65);ctx.stroke()}
    // air flow arrows
    ctx.strokeStyle='#a3c6c3';ctx.lineWidth=2;for(let i=0;i<7;i++){let x=90+i*(W-180)/6;ctx.beginPath();ctx.moveTo(x,H*.18);ctx.lineTo(x,H*.24);ctx.moveTo(x-4,H*.21);ctx.lineTo(x,H*.24);ctx.lineTo(x+4,H*.21);ctx.stroke()}
  }
  function drawMachine(m,i){
    const x=m.px,y=m.py,w=m.pw,h=m.ph,done=completed.includes(m.step),active=m.step===completed.length;
    ctx.save();ctx.translate(x,y);
    // shadow
    roundRect(4,8,w,h,9,'#a8bdbb66');
    roundRect(0,0,w,h,9,done?'#d9eee2':'#f6fbf8',done?'#70b99b':'#9db9b9');
    roundRect(8,8,w-16,15,4,'#d4e4e2');
    ctx.fillStyle='#66858b';ctx.font='bold 8px monospace';ctx.fillText(m.machine||['CLEAN-01','COAT-02','LITHO-03'][i],13,19);
    // glass chamber
    roundRect(12,31,w-24,h-48,5,'#b7d7d5','#89aaa9');
    const cx=w/2,cy= h*.57;
    if(i===0){ctx.fillStyle='#6b9da7';ctx.beginPath();ctx.ellipse(cx,cy+10,25,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c7e9e5';ctx.beginPath();ctx.ellipse(cx,cy+5,25,8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.stroke()}
    if(i===1){ctx.fillStyle='#548f9b';ctx.beginPath();ctx.ellipse(cx,cy+8,26,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b8e3df';ctx.beginPath();ctx.ellipse(cx,cy+3,26,8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#e9ffff';ctx.fillRect(cx-2,cy-16,4,16)}
    if(i===2){roundRect(cx-25,cy-18,50,37,4,'#e5f4f1','#8fb6b4');ctx.strokeStyle='#5e9eaa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-18,cy-10);ctx.lineTo(cx+18,cy+10);ctx.moveTo(cx+18,cy-10);ctx.lineTo(cx-18,cy+10);ctx.stroke();ctx.fillStyle='#4f8c9a';ctx.fillRect(cx-2,cy-22,4,7)}
    // indicator
    ctx.fillStyle=done?'#69b982':active?'#e4b85c':'#a7b9b8';ctx.beginPath();ctx.arc(w-15,18,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#456b75';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText(m.label,cx,h-7);ctx.textAlign='left';
    if(near===m){ctx.strokeStyle='#219f9a';ctx.lineWidth=2;ctx.setLineDash([4,3]);roundRect(-4,-4,w+8,h+8,11,null,'#219f9a');ctx.setLineDash([])}
    ctx.restore();
  }
  function drawPlayer(){
    const x=player.x,y=player.y;
    ctx.save();ctx.fillStyle='#4b7375';ctx.globalAlpha=.2;ctx.beginPath();ctx.ellipse(x,y+12,12,5,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    // cleanroom suit body
    ctx.fillStyle='#287f91';ctx.beginPath();ctx.roundRect(x-9,y-3,18,20,6);ctx.fill();
    ctx.fillStyle='#eaf7f4';ctx.beginPath();ctx.arc(x,y-9,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8cb8b7';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#7dc6c7';ctx.beginPath();ctx.roundRect(x-7,y-12,14,7,3);ctx.fill();
    ctx.fillStyle='#244b5a';ctx.fillRect(x-3,y+15,3,6);ctx.fillRect(x+3,y+15,3,6);
    ctx.strokeStyle='#d4e9e5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-8,y+2);ctx.lineTo(x-13,y+9);ctx.moveTo(x+8,y+2);ctx.lineTo(x+13,y+9);ctx.stroke();
    ctx.restore();
  }
  function draw(){
    ctx.clearRect(0,0,W,H);drawRoom();machines.forEach(drawMachine);drawPlayer();
    // interaction range
    near=null;let min=Infinity;machines.forEach(m=>{let dx=player.x-m.px-m.pw/2,dy=player.y-m.py-m.ph/2,d=Math.hypot(dx,dy);if(d<Math.max(m.pw,m.ph)*.72&&d<min){near=m;min=d}});
    $('prompt').classList.toggle('visible',!!near);$('nearby').textContent=near?near.label+' · PRESS E':'EXPLORE THE LAB';
  }
  function update(){
    let dx=0,dy=0;if(keys.w||keys.ArrowUp)dy--;if(keys.s||keys.ArrowDown)dy++;if(keys.a||keys.ArrowLeft)dx--;if(keys.d||keys.ArrowRight)dx++;
    if(dx&&dy){dx*=.707;dy*=.707}player.x=Math.max(42,Math.min(W-42,player.x+dx*player.speed));player.y=Math.max(55,Math.min(H-42,player.y+dy*player.speed));
  }
  function loop(){update();draw();requestAnimationFrame(loop)}
  function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300)}
  function updateUI(){
    $('xp').textContent=String(xp).padStart(3,'0');$('progressText').textContent=completed.length+' / 3';$('progressBar').style.width=(completed.length/3*100)+'%';
    document.querySelectorAll('.workflow-step').forEach((el,i)=>{el.classList.toggle('done',completed.includes(i));el.classList.toggle('current',i===completed.length);el.querySelector('i').textContent=completed.includes(i)?'✓':i===completed.length?'●':'○'});
    $('processStatus').textContent=completed.length===3?'Completed':completed.length?'In progress':'Waiting';
    $('roomStatus').textContent=completed.length===3?'MISSION COMPLETED':'EXPLORATION MODE';
    const current=steps[Math.min(completed.length,2)];$('materialName').textContent=current.material;$('materialDesc').textContent=current.desc;
  }
  function openModal(stepIndex){
    const s=steps[stepIndex];modalStep=stepIndex;
    $('modalKicker').textContent=s.kicker;$('modalTitle').textContent=s.title;$('modalContent').innerHTML=s.body;
    $('modalActions').innerHTML=`<button class="primary-btn" id="startQuiz">START KNOWLEDGE CHECK →</button><button class="secondary-btn" id="laterBtn">Neskôr</button>`;
    $('modal').classList.add('open');$('modal').setAttribute('aria-hidden','false');
    $('startQuiz').onclick=()=>showQuiz(stepIndex);$('laterBtn').onclick=closeModal;
  }
  function showQuiz(i){
    const s=steps[i];$('modalKicker').textContent='KNOWLEDGE CHECK · '+s.machine;$('modalTitle').textContent='Over si vedomosti';
    $('modalContent').innerHTML=`<p>${s.question}</p><div class="quiz-options">${s.answers.map((a,n)=>`<button class="quiz-option" data-answer="${n}">${String.fromCharCode(65+n)}. ${a}</button>`).join('')}</div><p id="quizFeedback" aria-live="polite"></p>`;
    $('modalActions').innerHTML='<button class="secondary-btn" id="backLesson">← Späť k vysvetleniu</button>';
    $('backLesson').onclick=()=>openModal(i);
    document.querySelectorAll('.quiz-option').forEach(btn=>btn.onclick=()=>{
      const answer=Number(btn.dataset.answer);document.querySelectorAll('.quiz-option').forEach(b=>b.disabled=true);
      const ok=answer===s.correct;btn.classList.add(ok?'correct':'wrong');
      if(!ok)document.querySelectorAll('.quiz-option')[s.correct].classList.add('correct');
      $('quizFeedback').textContent=ok?s.success:'Nie celkom. Správna odpoveď je zvýraznená. Skús si zopakovať vysvetlenie.';
      $('modalActions').innerHTML=ok?'<button class="primary-btn" id="completeStep">COMPLETE PROCESS ✓</button>':'<button class="secondary-btn" id="retry">TRY AGAIN</button>';
      if(ok)$('completeStep').onclick=()=>completeStep(i);else $('retry').onclick=()=>showQuiz(i);
    });
  }
  function completeStep(i){
    if(!completed.includes(i)){completed.push(i);xp+=100;updateUI()}
    closeModal();
    if(completed.length===3){showToast('MISSION COMPLETE · +300 XP');$('modalKicker').textContent='MISSION COMPLETE';$('modalTitle').textContent='Tvoj prvý procesný cyklus je hotový!';$('modalContent').innerHTML='<p>Úspešne si dokončil tri základné kroky prípravy waferu a fotolitografie.</p><div class="callout"><b>Čo ďalej?</b><br>Ďalšia verzia hry môže pokračovať leptaním, implantáciou iónov, depozíciou a metalizáciou.</div>';$('modalActions').innerHTML='<button class="primary-btn" id="finishClose">BACK TO CLEANROOM</button>';$('modal').classList.add('open');$('finishClose').onclick=closeModal}
    else {showToast('PROCESS COMPLETED · +100 XP');}
  }
  function closeModal(){$('modal').classList.remove('open');$('modal').setAttribute('aria-hidden','true');modalStep=null}
  function interact(){
    if(!near){showToast('Príď bližšie k technologickému zariadeniu.');return}
    const i=near.step;
    if(completed.includes(i)){showToast('Tento technologický krok už máš hotový.');return}
    if(i>completed.length){showToast('Najskôr dokonči predchádzajúci krok workflow.');return}
    openModal(i);
  }
  window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key.toLowerCase()==='e'&&!e.repeat)interact();if(e.key==='Escape')closeModal()});
  window.addEventListener('keyup',e=>keys[e.key]=false);
  $('closeModal').onclick=closeModal;$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
  $('resetBtn').onclick=()=>{completed=[];xp=0;player.x=W*.5;player.y=H*.8;updateUI();showToast('Misia bola reštartovaná.')};
  $('encyclopediaBtn').onclick=()=>openModal(Math.min(completed.length,2));
  $('helpBtn').onclick=()=>{ $('modalKicker').textContent='GAME CONTROLS';$('modalTitle').textContent='Ako hrať';$('modalContent').innerHTML='<p><b>W A S D</b> alebo šípky – pohyb postavičky.<br><b>E</b> – interakcia so zariadením.<br>Na mobile použi smerový ovládač a tlačidlo INTERACT.</p><div class="callout">Pristúp k zariadeniu, prečítaj si technologické vysvetlenie a úspešne odpovedz na kontrolnú otázku.</div>';$('modalActions').innerHTML='<button class="primary-btn" id="gotIt">ROZUMIEM</button>';$('modal').classList.add('open');$('gotIt').onclick=closeModal};
  $('mobileInteract').onclick=interact;
  document.querySelectorAll('[data-dir]').forEach(btn=>{const dir=btn.dataset.dir;const map={up:'w',down:'s',left:'a',right:'d'};btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[map[dir]]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev,()=>keys[map[dir]]=false))});
  window.addEventListener('resize',resize);resize();updateUI();loop();
})();