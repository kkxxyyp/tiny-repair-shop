'use strict';
(() => {
const $ = id => document.getElementById(id);
const canvas = $('object'), c = canvas.getContext('2d'), scene = $('scene'), surface = $('surface');
const levels = [
  {key:'lamp', name:['复古台灯','Desk lamp'], rect:[0,29,700,671],
   bolts:[[195,124],[282,141]], test:[286,554], hint:[184,222],
   tag:['拆罩换灯','Replace bulb'], win:['灯亮了！','Lights on!']},
  {key:'clock',name:['双铃闹钟','Alarm clock'],rect:[10,0,680,700],hint:[347,412],tag:['齿轮归位','Fit the gears'],win:['铃声响了！','Ring ring!']},
  {key:'radio',name:['老收音机','Radio'],rect:[0,15,700,685],hint:[240,480],tag:['接线调频','Tune in'],win:['收到信号！','On air!']},
  {key:'shoe',name:['帆布球鞋','Sneaker'],rect:[163,0,374,700],hint:[350,501],tag:['配色穿带','Lace it up'],win:['焕然一新！','Laced up!']},
  {key:'camera',name:['胶片相机','Film camera'],rect:[0,176,700,524],hint:[350,480],tag:['对焦拍照','Take a photo'],win:['拍到了！','Got it!']},
  {key:'arcade',name:['迷你掌机','Pocket game'],rect:[102,0,496,700],hint:[350,245],tag:['接星星','Catch stars'],win:['五星通关！','Five stars!']}
];
const dictionary = {
  title:['小小修复台','Tiny Repair Shop'], paused:['休息一下','On a break'],
  resume:['继续修复','Resume'],restart:['重做这一件','Restart this item'],lang:['English','简体中文'],
  pauseBtn:['暂停','Pause'],before:['按住看修复前','Hold to see before'],
  brush:['拖动刷子，刷掉锈迹','Drag to scrub off rust'],bolt:['按住螺丝，逐个拧紧','Hold each screw to tighten']
};
const records=[];
const demo = document.documentElement.hasAttribute('data-demo');
const storageKey = demo ? 'tiny-repair-demo-v1' : 'tiny-repair-v3';
const voices=new Set();
let saved;
try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
let legacy;
if(!demo){
  try {legacy=JSON.parse(localStorage.getItem('tiny-repair-v2')||localStorage.getItem('tiny-repair-v1'))} catch {}
}
let en = (saved||legacy)?.en ?? (document.documentElement.lang==='en'), muted = (saved||legacy)?.muted === true;
let level, item, stage, screws, dial, pressed, comparing, hintTimer, anim, ready=false;
let sound, noise, lastSound=0, victoryTime=0;
const side=700, pitch=5, grid=side/pitch, wear=new Uint8Array(grid*grid), weights=new Uint32Array(wear.length);
const dirt=document.createElement('canvas');
dirt.width=dirt.height=side;
const d=dirt.getContext('2d',{willReadFrequently:true});
let pristine, dirty, total, remaining;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const tr=pair=>pair[+en];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Phase names are persisted so restoring a half-finished repair doesn't skip a part.
const jobs={
  check:[1,'检查故障','Inspect','power','拨动开关，试试台灯','Tap the switch to test',2],
  dust:[2,'清除浮尘','Dust','brush','扫掉灰尘，露出锈迹','Brush away the dust',0],
  spray:[3,'软化油污','Soak','spray','移动喷壶，喷满泡沫','Spray foam over the lamp',0],
  steel:[3,'清理铁锈','Scrub','steel','来回刷，剥掉锈层','Scrub off the softened rust',0],
  fuse:[4,'补灯罩','Seal','glue','沿裂缝从左向右补胶','Trace the split to seal it',2],
  undo:[5,'拆下灯罩','Open','driver','按住两颗螺丝，逐个拆下','Hold each screw to undo it',1],
  remove:[5,'拆下灯罩','Open','shade','拖下灯罩，放到桌上','Drag the shade down',2],
  loosen:[6,'更换灯泡','Replace','bulb','向左划，旋出坏灯泡','Swipe left to unscrew',2],
  insert:[6,'更换灯泡','Replace','bulb','把新灯泡拖到灯座下','Drag the bulb into place',2],
  twist:[6,'更换灯泡','Replace','bulb','向右划，旋紧新灯泡','Swipe right to screw in',2],
  mount:[7,'装回灯罩','Rebuild','shade','把灯罩拖回灯泡上','Drag the shade back up',2],
  fasten:[7,'装回灯罩','Rebuild','driver','按住螺丝，固定灯罩','Hold each screw to tighten',1],
  respray:[8,'补漆','Repaint','paint','喷涂灯罩、灯臂和底座','Repaint the chipped metal',0],
  wax:[9,'涂抛光膏','Apply wax','cloth','点按三处，涂上抛光膏','Tap each spot to add wax',2],
  polish:[9,'打磨抛光','Polish','cloth','用软布擦亮漆面','Buff to a mirror shine',0],
  verify:[10,'点亮验收','Test','power','拨动开关，点亮台灯','Switch on the lamp',2],
  finished:[10,'修复完成','Restored','power','','',3]
};
const order=Object.keys(jobs);
levels[0].route=order.slice(0,-1);
for(const entry of levels.slice(1)){
  const actions=workOrders[entry.key];
  entry.route=Object.keys(actions);
  entry.bolts=[];
  Object.assign(jobs,actions);
}
const parts=['remove','loosen','insert','twist','mount'];
const seat=[200,229],parked=[114,558],bay=[208,283],supply=[466,292];
const waxSpots=[[195,218],[538,250],[376,621]];
let waxed=0;
let phase,turn,drag,dragOrigin,coat,layer,mark,toastTimer;
const cleaning={
  clockOil:{inside:[268,413],span:.9,strength:4.1,threshold:.92,hz:830},
  backClean:{inside:[160,394],span:1.22,strength:4.8,threshold:.9,hz:680},
  gateClean:{inside:[285,436],span:.95,strength:5,threshold:.91,hz:1100},
  padBack:{inside:[293,211],span:1.28,strength:5,threshold:.9,hz:690},
  contacts:{inside:[237,300],span:.72,strength:3.4,threshold:.94,hz:1420},
  ...Object.fromEntries(Object.values(restoration.finishing).map(key=>[key,{mask:'finish',span:1.29,strength:6.8,threshold:.9,hz:key==='respray'?3850:690}])),
  sweep:{mask:'rust',span:1.05,strength:5,threshold:.89,hz:920},
  wipe:{mask:'rust',span:1.17,strength:4.4,threshold:.9,hz:700},
  soap:{mask:'foam',span:1.15,strength:7,threshold:.89,hz:4200},
  wash:{mask:'wash',span:1.1,strength:3.8,threshold:.91,hz:1400},
  cleanLens:{mask:'rust',span:.75,strength:2.6,threshold:.93,hz:680},
  dustPad:{mask:'rust',span:1.2,strength:4.7,threshold:.9,hz:820},
  dust:   {mask:'dust',span:1.15,strength:4.5,threshold:.87,hz:900},
  spray:  {mask:'foam',span:1.28,strength:8,threshold:.88,hz:4600},
  steel:  {mask:'wash',span:1,strength:2.9,threshold:.91,hz:2300},
  polish: {mask:'glaze',span:1.24,strength:4.1,threshold:.9,hz:650}
};
const {seams,fits,lifts,finishing}=restoration;
function isRepair(){return seams[phase]||fits[phase]||lifts[phase]}
function seamIndex(){return Math.round(turn*(seams[phase].length-1))}
function repairHints(){
  if(lifts[phase]){pointHint(lifts[phase],'↑');return}
  if(fits[phase]){
    const [start,end]=fits[phase];
    pointHint(start).classList.add('origin');
    const dest=document.createElement('div');dest.className='destination part';
    place(dest,end);$('targets').append(dest);return;
  }
  const pts=seams[phase],i=seamIndex();
  const path=document.createElementNS('http://www.w3.org/2000/svg','svg');
  path.setAttribute('viewBox','0 0 700 700');path.classList.add('seamPath');
  const trail=document.createElementNS(path.namespaceURI,'polyline');
  trail.setAttribute('points',pts.slice(i).join(' '));path.append(trail);$('targets').append(path);
  mark=pointHint(pts[i]);mark.classList.add('seamPoint');
  const dest=document.createElement('div');dest.className='destination stitchEnd';place(dest,pts.at(-1));$('targets').append(dest);
}
function repairDown(e,p,radius){
  const origin=seams[phase]?seams[phase][seamIndex()]:fits[phase]?.[0]||lifts[phase];
  if(dist(p,origin)>(seams[phase]?Math.max(61,radius):lifts[phase]?158:114))return;
  surface.setPointerCapture(e.pointerId);
  pressed={id:e.pointerId,p,start:p,point:origin};
  if(seams[phase])tool(e,false);
  else $('targets').classList.add('moving');
}
function repairMove(e){
  const p=local(e),start=pressed.start,prev=pressed.p;
  pressed.p=p;
  const pts=seams[phase];
  if(pts){
    $('tool').style.left=e.clientX+'px';$('tool').style.top=e.clientY+'px';
    // Interpolate a quick swipe through successive points, never accept a jump across the tear.
    let i=seamIndex();
    const samples=Math.ceil(dist(p,prev)/9);
    for(let j=1;j<=samples&&i<pts.length-1;j++){
      const q=prev.map((v,k)=>v+(p[k]-v)*j/samples);
      if(dist(q,pts[i+1])<=42&&dist(q,pts[i+1])<dist(q,pts[i])){
        i++;turn=i/(pts.length-1);
        burst(pts[i],2);note(360+i*66,.09,0,.045,'triangle');
        place(mark,pts[i]);
        $('targets').querySelector('polyline').setAttribute('points',pts.slice(i).join(' '));
      }
    }
  }else if(fits[phase]){
    const [from,to]=fits[phase];
    pressed.point=from.map((v,i)=>clamp(v+p[i]-start[i],15,685));
    const left=dist(pressed.point,to);
    turn=left<83?1:clamp(1-left/dist(from,to),0,.99);
  }else{
    turn=clamp((start[1]-p[1])/157,0,1);
  }
  if(turn>=1){
    burst(fits[phase]?.[1]||p,9);
    if(level)benchAdvance();else advance();
  }else {draw();progress()}
}

function message(zh,english){
  const el=$('notice');clearTimeout(toastTimer);
  el.textContent=tr([zh,english]);el.hidden=false;
  toastTimer=setTimeout(()=>el.hidden=true,2250);
}
// Keep the material revealed by a moving cover until the corresponding cleaning step.
function depositFor(key){
  if(coat.depositKey!==key){
    coat.deposit=restoration.deposit(key);coat.depositKey=key;
  }
  return coat.deposit;
}
function setCoat(){
  const mask=cleaning[phase];
  layer=mask?.inside?depositFor(phase).getContext('2d').getImageData(0,0,side,side):mask?coat[mask.mask]:pristine;
  weights.fill(0);total=0;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const i=(y*side+x)*4+3;
    let w=layer.data[i];
    if(phase==='steel')w=Math.round(.55*w+.75*pristine.data[i]);
    weights[Math.floor(y/pitch)*grid+Math.floor(x/pitch)]+=w;total+=w;
  }
  remaining=total;
  for(let i=0;i<wear.length;i++)remaining-=weights[i]*wear[i]/255;
  updateMask(0,0,grid-1,grid-1);
}
function advance(){
  endPointer(false);
  if(phase==='verify'){
    phase='finished';win();
    scene.animate([{filter:'brightness(1.4)'},{filter:'brightness(1)'}],{duration:700});
    return;
  }
  phase=order[order.indexOf(phase)+1];
  stage=jobs[phase][6];turn=0;wear.fill(0);
  if(stage===1)screws.fill(0);
  if(stage===0)setCoat();
  refresh();store();
  if(phase==='dust'){
    note(140,.15,0,.045,'sawtooth');note(93,.17,.32,.04,'triangle');
    for(const el of ['spark','beam','pool'])$(el).animate([{opacity:0},{opacity:1,offset:.08},{opacity:0,offset:.29},{opacity:.78,offset:.52},{opacity:0,offset:.73},{opacity:0}],{duration:880});
    message('闪了两下就灭了，先清理看看','Two flickers, then dark. Clean it first.');
  }else{
    note(740,.17);note(988,.22,.085);
    if(phase==='loosen')message('找到故障了，灯丝断了','Found it! A broken filament.');
    if(phase==='respray')message('灯罩固定好了，补回红漆','Shade secured. Restore the red paint.');
  }
}
function paintLamp(){
  const key=comparing?'check':phase;
  if(parts.includes(key)){
    lampArt.service(c,coat.parts,key,turn,drag,parked,seat);return;
  }
  c.drawImage(item.image,...item.rect);
  if(['check','dust','spray','steel','fuse','undo'].includes(key))lampArt.broken(c);
  if(!['polish','verify','finished'].includes(key))c.drawImage(coat.matte,0,0);
  restoration.surface(c,item,key,coat,dirt);
  restoration.draw(c,item,key,turn,pressed?.point);
  if(key==='undo'||key==='fasten'||key==='respray'||key==='wax'||key==='polish'||key==='verify'||key==='finished'){
    item.bolts.forEach((p,i)=>{
      const n=key==='undo'?1-screws[i]:key==='fasten'?screws[i]:1;
      if(key==='undo'&&!n){circle(...p,12,'#4e240b');circle(...p,8,'#180c08')}
      else{c.save();c.translate(...p);c.scale(.67,.67);bolt([0,0],n);c.restore()}
    });
  }
  if(['check','dust','spray'].includes(key))c.drawImage(coat.oxide,0,0);
  if(key==='wax')waxSpots.forEach((p,i)=>{if(waxed&(1<<i))lampArt.wax(c,p,i)});
  if(key==='check')c.drawImage(coat.powder,0,0);
  else if(cleaning[key]&&key!=='respray')c.drawImage(dirt,0,0);
}
function workHUD(){
  const [step,zh,enName,icon,cn,eng]=jobs[phase];
  $('instruction').textContent=tr([cn,eng]);
  $('workName').textContent=tr([zh,enName]);
  $('workNum').textContent=String(step).padStart(2,'0')+' / '+String(jobs[item.route.at(-1)][0]).padStart(2,'0');
  $('workIcon').hidden=!['brush','cloth','spray','steel','bulb','driver','gear','paint','buff','glue','thread'].includes(icon);
  $('workGlyph').hidden=false;
  $('workGlyph').style.display=$('workIcon').hidden?'block':'none';
  $('workGlyph').querySelector('use').setAttribute('href','#'+icon);
  if(!$('workIcon').hidden)$('workIcon').src='assets/'+icon+'.webp';
  if(stage===0)$('guide').querySelector('img').src='assets/'+icon+'.webp';
  if(isRepair()){repairHints();return}
  if(level){benchHints();return}
  if(stage!==2)return;
  if(phase==='wax'){
    waxSpots.forEach((p,i)=>{if(!(waxed&(1<<i)))target(p)});
    return;
  }
  const points={remove:seat,mount:parked,insert:supply,loosen:bay,twist:bay};
  mark=target(points[phase]||item.test);
  if(!points[phase])return;
  const dir={remove:'↓',mount:'↑',insert:'←',loosen:'↶',twist:'↷'};
  const dest={remove:parked,mount:seat,insert:bay};
  if(dest[phase]){
    const slot=document.createElement('div');slot.className='slot '+phase;
    place(slot,dest[phase]);$('targets').append(slot);
  }
  mark.dataset.move=dir[phase];mark.classList.add('handle',phase);
}
function lampDown(e,p,radius){
  if(phase==='wax'){
    const i=waxSpots.findIndex((b,i)=>!(waxed&(1<<i))&&dist(p,b)<radius);
    if(i===-1)return;
    waxed|=1<<i;
    note(335,.11,0,.08);note(563,.09,.06);
    burst(waxSpots[i],4,'foam');
    if(waxed===7)advance();
    else {refresh();store()}
    return;
  }
  if(phase==='check'||phase==='verify'){
    if(dist(p,item.test)<radius)advance();
    return;
  }
  const origin=phase==='mount'?parked:phase==='remove'?seat:phase==='insert'?supply:bay;
  if(dist(origin,p)>(phase==='remove'?163:phase==='mount'?109:125))return;
  surface.setPointerCapture(e.pointerId);
  pressed={id:e.pointerId,p};dragOrigin=origin;
  if(phase==='loosen'||phase==='twist')mark.classList.add('held');
  else{drag=origin;mark.hidden=true}
}
function lampMove(p){
  if(phase==='loosen'||phase==='twist'){
    const prev=turn;
    turn=clamp(turn+Math.max(0,(p[0]-pressed.p[0])*(phase==='loosen'?-1:1))/181,0,1);
    pressed.p=p;
    if(Math.floor(turn*12)!==Math.floor(prev*12))note(245+turn*90,.065,0,.06,'triangle');
    mark.style.setProperty('--turn',turn*360+'deg');
    draw();progress();
    if(turn===1){
      if(phase==='loosen'){
        const piece=$('loose');piece.hidden=false;
        piece.animate([{transform:'translate(-50%,-50%) rotate(14deg)'},{transform:'translate(-80%,72%) rotate(65deg)',opacity:0}],{duration:480}).onfinish=()=>piece.hidden=true;
      }
      burst(bay,7);advance();
    }
    return;
  }
  const dest=phase==='mount'?seat:phase==='remove'?parked:bay;
  drag=dragOrigin.map((v,i)=>clamp(v+p[i]-pressed.p[i],60,640));
  turn=clamp(1-dist(drag,dest)/dist(dragOrigin,dest),0,1);
  draw();progress();
  if(dist(drag,dest)<103 || (phase==='remove'&&drag[1]>477&&drag[0]<260)){
    burst(dest,7);advance();
  }
}
function stopDrag(){
  if(!drag)return;
  drag=null;turn=0;mark.hidden=false;
  draw();progress();
}

let bench, falling, lastFrame;
const emptyBench=()=>({bits:0,flip:1,count:0,color:0,station:211,player:345,starX:271,starY:137});
function benchDraw(){
  const k=comparing?item.route[0]:phase;
  const exposed={lift:'clockOil',filmDoor:'gateClean',pullFilm:'gateClean',hatch:'contacts',eject:'contacts'}[k];
  const state={...bench,image:item.image,turn,dial,held:pressed?.index,drag:pressed?.point,
    deposit:exposed?depositFor(exposed):null};
  c.drawImage(item.image,...item.rect);
  restoration.surface(c,item,k,coat,dirt);
  switch(item.key){
    case 'clock':
      benchArt.clock(k,state,hands,k==='finished'?Math.floor((performance.now()-victoryTime)/1000):0);break;
    case 'radio':
      radio(comparing?402:dial);benchArt.radio(k,state);break;
    case 'shoe':
      if(k==='unlace'||k==='soap')c.drawImage(coat.original,0,0);
      benchArt.shoe(k,state);break;
    case 'camera': benchArt.camera(k,state);break;
    case 'arcade': benchArt.gamepad(k,state);break;
  }
  restoration.draw(c,item,k,turn,pressed?.point);
  if(item.key!=='shoe'&&k===item.route[0])c.drawImage(coat.original,0,0);
  if(!comparing&&stage===0&&k!==finishing[item.key])c.drawImage(dirt,0,0);
}
function signal(){
  return Math.max(0,1-Math.abs(dial-bench.station)/270);
}
function benchAdvance(){
  endPointer(false);cancelAnimationFrame(falling);
  const next=item.route[item.route.indexOf(phase)+1];
  if(!next){
    const photo=phase==='snap';
    phase='finished';win();
    if(photo){
      $('fx').animate([{backgroundColor:'white'},{backgroundColor:'transparent'}],{duration:420});
      note(78,.1,0,.07,'square');
    }
    return;
  }
  phase=next;turn=0;stage=jobs[next][6];wear.fill(0);
  if(stage===0)setCoat();
  if(next==='contacts')bench.bits=0;
  if(next==='focus')dial=148;
  if(next==='tune'){dial=402;bench.station=170+Math.round(Math.random()*115)}
  if(next==='stars'){lastFrame=0;falling=requestAnimationFrame(fall)}
  if(next==='aerial'||next==='wipe')scrubSound();
  if(next==='sweep')canvas.animate([{transform:'rotate(-1deg)'},{transform:'rotate(1deg)'}],{duration:85,iterations:4,direction:'alternate'});
  if(next==='gears'||next==='cells'||next==='filmDoor')note(169,.13,0,.07,'triangle');
  else note(652,.15);
  $('notice').hidden=true;
  if(notices[next])message(...notices[next]);
  refresh();store();
}
function fall(now){
  if(phase!=='stars')return;
  const dt=lastFrame?Math.min(65,now-lastFrame):0;lastFrame=now;
  if(!paused()&&!document.hidden){
    bench.starY+=dt*(.092+.01*bench.count);
    if(bench.starY>=267&&bench.starY<303&&Math.abs(bench.starX-bench.player)<57){
      burst([bench.player,281],4);note(523+bench.count*109,.15);
      bench.count++;
      if(bench.count===5){benchAdvance();return}
      bench.starY=306;
    }
    if(bench.starY>=303){
      bench.starX=bench.starX>350?232+Math.random()*71:390+Math.random()*75;
      bench.starY=137;store();
    }
    draw();progress();
  }
  falling=requestAnimationFrame(fall);
}
function handles(){
  if(phase==='gears')return [gearTray,gearHome];
  if(phase==='cables')return [wires,pins];
  if(phase==='eject')return [slots,cells];
  if(phase==='cells')return [cells,slots];
  if(phase==='lace'){const [a,b]=lacePath(bench.count);return [[a],[b]]}
  if(phase==='film')return [[[363,433]],[[129,433]]];
}
function pointHint(p,arrow){
  const el=target(p);
  if(arrow){el.dataset.move=arrow;el.classList.add('cue')}
  return el;
}
function benchHints(){
  if(stage!==2)return;
  const slide=slideGestures[phase];
  if(tapPoints[phase])pointHint(tapPoints[phase]);
  else if(slide){
    const [p,x,y]=slide;
    pointHint(p,x?(x>0?'→':'←'):(y>0?'↓':'↑'));
  }else if(phase==='wind')pointHint([453,415],'↻');
  else if(phase==='focus'||phase==='tune')pointHint([dial,phase==='focus'?531:310],'↔');
  else if(phase==='dye')choices.forEach(p=>pointHint(p));
  else if(handles()){
    const [from,to]=handles();
    from.forEach((p,i)=>{
      if(bench.bits&(1<<i))return;
      const ring=pointHint(p);ring.classList.add('origin');
      if(phase==='lace'||phase==='film'||phase==='cells'||phase==='eject'){
        const slot=document.createElement('div');slot.className='destination '+(phase==='eject'?'cells':phase);
        place(slot,to[i]);$('targets').append(slot);
      }
    });
  }
}
function benchDown(e,p,radius){
  if(tapPoints[phase]){
    if(dist(p,tapPoints[phase])<radius)benchAdvance();
    return;
  }
  if(phase==='dye'){
    const i=choices.findIndex(b=>dist(p,b)<radius);
    if(i!==-1){bench.color=i;benchAdvance()}return;
  }
  const action=slideGestures[phase],pair=handles();
  let index=0,point=null;
  if(pair){
    const near=pair[0].map((b,i)=>bench.bits&(1<<i)?Infinity:dist(b,p));
    index=near.indexOf(Math.min(...near));
    if(near[index]>(phase==='lace'?Math.max(radius,75):115))return;
    point=pair[0][index];
  }else if(action){
    if(dist(p,action[0])>(phase==='aerial'?87:175))return;
  }else if(phase==='wind'){
    if(dist([356,413],p)>225)return;
  }else if(phase==='focus'||phase==='tune'){
    if(Math.abs(p[1]-(phase==='focus'?531:310))>radius)return;
  }else if(phase!=='stars')return;
  surface.setPointerCapture(e.pointerId);
  pressed={id:e.pointerId,p,start:p,index,point};
  if(point)$('targets').classList.add('moving');
  if(phase==='stars'||phase==='focus'||phase==='tune')benchMove(p);
}
function benchMove(p){
  const prev=pressed.p,from=pressed.start;
  pressed.p=p;
  if(phase==='stars'){
    bench.player=clamp(p[0],235,458);return;
  }
  if(phase==='wind'){
    const angle=v=>Math.atan2(v[1]-413,v[0]-356);
    const delta=angle(p)-angle(prev);
    if(dist(p,[356,413])<36)return;
    const before=turn;
    turn=clamp(turn+Math.max(0,Math.atan2(Math.sin(delta),Math.cos(delta)))/(Math.PI*1.97),0,1);
    if(Math.floor(before*22)!==Math.floor(turn*22))note(430,.04,0,.035,'square');
    if(turn>=1){benchAdvance();return}
  }else if(phase==='focus'||phase==='tune'){
    const focus=phase==='focus';
    dial=clamp(p[0],focus?122:94,focus?578:539);
    place($('targets').firstElementChild,[dial,focus?531:310]);
    if(!focus)scrubSound();
  }else if(slideGestures[phase]){
    const [,x,y]=slideGestures[phase];
    const displacement=phase==='bow'?Math.abs(p[0]-from[0]):x?p[0]-from[0]:p[1]-from[1];
    turn=clamp(displacement/(x||y),0,1);
    if(turn>=.92){benchAdvance();return}
  }else if(pressed.point){
    const [a,b]=handles(),i=pressed.index;
    pressed.point=a[i].map((v,j)=>v+p[j]-from[j]);
    const drop=phase==='lace'?44:phase==='cells'?63:80;
    if(dist(pressed.point,b[i])<drop&&dist(p,from)>32){
      if(phase==='cells'&&Number(!!(bench.flip&(1<<i)))!==i){
        message('正负极反了，点一下电池翻转','Tap the battery to reverse it');endPointer();return;
      }
      burst(b[i],4);note(522+i*108,.13);
      if(phase==='lace'){
        bench.count++;
        if(bench.count===6){benchAdvance();return}
      }else{
        bench.bits|=1<<i;
        if(bench.bits===(1<<a.length)-1){benchAdvance();return}
      }
      endPointer();refresh();return;
    }
  }
  draw();progress();
}
function benchUp(p){
  if(phase==='cells'&&dist(p,pressed.start)<24){
    bench.flip^=1<<pressed.index;note(442,.1);return;
  }
  benchMove(p);
  if(!pressed)return;
  if(phase==='focus'&&Math.abs(dial-421)<25){dial=421;benchAdvance()}
  else if(phase==='tune'&&Math.abs(dial-bench.station)<24){dial=bench.station;benchAdvance()}
}
function store(){
  if(!ready)return;
  records[level]={level,stage,screws:[...screws],dial,phase,waxed,turn:drag?0:turn,bench:{...bench},
      wear:stage===0?btoa(String.fromCharCode(...wear)):''};
  try {localStorage.setItem(storageKey,JSON.stringify({en,muted,level,records}))} catch {}
}
function paused(){return $('menu').open||$('shelf').open}
function shelf(){
  if(!ready||paused())return;
  after();endPointer();sound?.suspend();
  const grid=$('selection');grid.replaceChildren();
  $('shelfTitle').textContent=tr(['修复委托','Work orders']);
  $('shelfBack').textContent=tr(['继续当前委托','Resume']);
  levels.forEach((entry,index)=>{
    const state=records[index],done=state?.stage===3;
    const button=document.createElement('button');
    if(index===level)button.className='current';
    const img=document.createElement('img');img.src=entry.image.src;img.alt='';
    const title=document.createElement('b');title.textContent=tr(entry.name);
    const status=document.createElement('small');
    const step=state?jobs[state.phase][0]:0;
    status.textContent=done?tr(['✓ 已修好','✓ Restored']):state?tr(['继续 · 第 '+step+' 步','Step '+step]):tr(entry.tag);
    button.append(img,title,status);
    button.onclick=()=>{
      $('shelf').close();unlock();
      if(index!==level)start(index,records[index]);else hint();
    };
    grid.append(button);
  });
  $('shelf').showModal();hint();
}
function closeShelf(){$('shelf').close();unlock();hint()}
$('shelfBtn').onclick=shelf;$('shelfBack').onclick=closeShelf;
$('shelf').oncancel=e=>{e.preventDefault();closeShelf()};

function unlock(){
  if(muted || !window.AudioContext)return;
  if(!sound){
    sound=new AudioContext();
    noise=sound.createBuffer(1,Math.ceil(sound.sampleRate*.093),sound.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  if(sound.state==='suspended')sound.resume();
}
function note(freq,duration=.15,delay=0,volume=.055,type='sine'){
  if(!sound || muted || paused())return;
  const t=sound.currentTime+delay, gain=sound.createGain(), osc=sound.createOscillator();
  osc.frequency.value=freq; osc.type=type;
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(volume,t+.007);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  voices.add(osc);osc.onended=()=>voices.delete(osc);
  osc.connect(gain).connect(sound.destination);osc.start(t);osc.stop(t+duration+.02);
}
function scrubSound(){
  if(!sound || muted || performance.now()-lastSound<68)return;
  lastSound=performance.now();
  const src=sound.createBufferSource(), filter=sound.createBiquadFilter(), gain=sound.createGain();
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=(cleaning[phase]?.hz||1500)*(.8+Math.random()*.55);
  const t=sound.currentTime;
  gain.gain.setValueAtTime(.002,t);gain.gain.linearRampToValueAtTime(.075,t+.012);gain.gain.linearRampToValueAtTime(0,t+.09);
  src.connect(filter).connect(gain).connect(sound.destination);src.start();
}
function melody(){
  const tunes=[[523,659,784,1047],[1175,1568,1175,1568,1175,1568],[392,494,587,784,659,587,494,523,659,784,1047]];
  tunes.push([659,784,880,1175],[523,784,1047],[523,659,784,988,1047,1568]);
  tunes[level].forEach((f,i)=>note(f,level===1?.36:.51,i*[.13,.1,.18,.11,.15,.1][level],.08,level>=2?'triangle':'sine'));
}
function local(p){
  const r=scene.getBoundingClientRect();
  return [(p.clientX-r.left)*side/r.width,(p.clientY-r.top)*side/r.height];
}
function place(el,p){el.style.left=p[0]/7+'%';el.style.top=p[1]/7+'%'}
function burst(p,n,kind='star'){
  const r=scene.getBoundingClientRect(),scale=r.width/side;
  for(let i=0;i<n;i++){
    const x=document.createElement('i'),angle=Math.random()*Math.PI*2,range=(50+Math.random()*120)*scale;
    x.className='fleck';
    x.style.left=r.left+p[0]*scale+'px'; x.style.top=r.top+p[1]*scale+'px';
    if(kind==='paint'){
      x.style.cssText+=';width:6px;height:6px;border-radius:50%;background:#ff6352';
    }else if(kind==='foam'){
      x.style.cssText+=';width:9px;height:9px;border-radius:50%;background:#b8eff880;border:1px solid #fff';
    }else if(kind==='dust'){
      x.style.cssText+=';width:5px;height:4px;border-radius:40%;background:'+(Math.random()<.5?'#ba6933':'#f5ae56');
    }else{
      x.textContent=kind==='music'?'♫':'✦';
      x.style.fontSize=(15+Math.random()*25)*Math.min(1,scale+.35)+'px';
    }
    $('fx').append(x);
    const dx=Math.cos(angle)*range,dy=kind==='music'?-180:Math.sin(angle)*range;
    x.animate([{transform:'scale(.5)',opacity:0},{opacity:1,offset:.18},{transform:'translate('+dx+'px,'+dy+'px) rotate('+dx+'deg)',opacity:0}],
      {duration:kind==='dust'?360:890,delay:kind==='music'?i*135:0,fill:'both'}).onfinish=()=>x.remove();
  }
}

// Noise is deterministic so the same scrub marks line up after reload.
function makeRust(){
  let seed=143+level;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const a=Float32Array.from({length:256*256},random);
  function noise2(x,y){
    let u=x|0,v=y|0;
    x-=u;y-=v;x*=x*(3-2*x);y*=y*(3-2*y);
    const i=(u&255)+(v&255)*256,j=(u+1&255)+(v&255)*256;
    return (a[i]*(1-x)+a[j]*x)*(1-y)+(a[(i+256)&65535]*(1-x)+a[(j+256)&65535]*x)*y;
  }
  d.clearRect(0,0,side,side);d.drawImage(item.image,...item.rect);
  const pixels=d.getImageData(0,0,side,side);
  pristine=d.createImageData(side,side);
  // Keep grime and cleaning weight off the empty bell socket.
  if(item.key==='clock')restoration.cutBell(d);
  const rgba=pristine.data, src=item.key==='clock'?d.getImageData(0,0,side,side).data:pixels.data;
  weights.fill(0);total=0;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const i=(y*side+x)*4;
    if(src[i+3]<100)continue;
    const rough=random(), grain=noise2(x/5,y/5);
    const patina=noise2(x/112,y/112)*.41+noise2(x/43,y/43)*.25+noise2(x/15,y/15)*.17+grain*.09+rough*.08;
    let alpha=clamp((patina-.464)*16,0,.94);
    if(item.key==='camera')alpha=Math.hypot(x-355,y-491)<141?.38+.48*patina:0;
    if(!alpha)continue;
    const light=(src[i]*.35+src[i+1]*.45+src[i+2]*.2)/255;
    const q=(.58+light*.6)*(.33+rough*.6+grain*.32+noise2(x/22,y/22)*.32);
    const rim=patina<.505?40:0;
    rgba[i]=(119+rim)*q;rgba[i+1]=(58+rim*.9)*q;rgba[i+2]=(30+rim*.68)*q;
    if(item.key==='camera'||item.key==='arcade'){
      rgba[i]=163+55*grain;rgba[i+1]=180+53*grain;rgba[i+2]=190+52*grain;
    }
    rgba[i+3]=src[i+3]*alpha;
    weights[Math.floor(y/pitch)*grid+Math.floor(x/pitch)]+=rgba[i+3];
    total+=rgba[i+3];
  }
  dirty=d.createImageData(side,side);
  const finish=restoration.build(item,pixels,noise2);
  if(!level){
    coat=lampArt.layers(pixels,pristine,random,noise2);
    Object.assign(coat,finish);
    coat.powder=lampArt.toCanvas(coat.dust);coat.oxide=lampArt.toCanvas(pristine);
    coat.matte=lampArt.toCanvas(coat.glaze);
    const polish=lampArt.toCanvas(coat.glaze).getContext('2d');
    for(const ctx of [coat.matte.getContext('2d'),polish]){
      ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fill(lampArt.glass);ctx.restore();
    }
    waxSpots.forEach((p,i)=>lampArt.wax(polish,p,i));
    coat.glaze=polish.getImageData(0,0,side,side);
    const partsImage=document.createElement('canvas');
    partsImage.width=partsImage.height=side;
    const pc=partsImage.getContext('2d');
    pc.drawImage(item.image,...item.rect);pc.drawImage(coat.matte,0,0);pc.drawImage(coat.worn,0,0);
    for(const [x,y] of item.bolts){
      pc.fillStyle='#422013';pc.beginPath();pc.arc(x,y,11,0,7);pc.fill();
    }
    coat.parts=partsImage;
    setCoat();return;
  }
  coat=level===3?lampArt.layers(pixels,pristine,random,noise2):{rust:pristine};
  Object.assign(coat,finish);
  coat.original=lampArt.toCanvas(pristine);
  setCoat();
}
function updateMask(x0,y0,x1,y1){
  const src=layer.data,out=dirty.data;
  for(let y=y0*pitch;y<(y1+1)*pitch;y++)for(let x=x0*pitch;x<(x1+1)*pitch;x++){
    const i=(y*side+x)*4;
    out[i]=src[i];out[i+1]=src[i+1];out[i+2]=src[i+2];
    const amount=wear[Math.floor(y/pitch)*grid+Math.floor(x/pitch)]/255;
    out[i+3]=src[i+3]*((phase==='spray'||phase==='soap')?amount:1-amount);
  }
  d.putImageData(dirty,0,0,x0*pitch,y0*pitch,(x1-x0+1)*pitch,(y1-y0+1)*pitch);
}
function coatComplete(){
  return remaining<=total*(1-(cleaning[phase]?.threshold||.913));
}
// A stroke removes a band of rust. Stationary taps never count as scrubbing.
function scrub(from,to){
  const length=dist(from,to);
  if(length<2)return;
  let changed=false;
  const settings=cleaning[phase], span=settings?.span||1;
  const count=Math.ceil(length/12);
  for(let k=1;k<=count;k++){
    const cx=(from[0]+(to[0]-from[0])*k/count)/pitch,cy=(from[1]+(to[1]-from[1])*k/count)/pitch;
    const x0=Math.max(0,Math.floor(cx-13*span)),x1=Math.min(grid-1,Math.ceil(cx+13*span));
    const y0=Math.max(0,Math.floor(cy-10*span)),y1=Math.min(grid-1,Math.ceil(cy+10*span));
    if(x0>x1 || y0>y1)continue;
    let hit=false;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const i=y*grid+x;
      if(wear[i]===255 || !weights[i])continue;
      const dx=(x-cx)/span,dy=(y-cy)/span+dx*.23;
      const amount=Math.min(255-wear[i],Math.round(clamp(1-dx*dx/144-dy*dy/56,0,.69)*length/count*(settings?.strength||5.8)));
      if(amount>0){
        wear[i]+=amount;remaining-=amount*weights[i]/255;hit=true;
      }
    }
    if(hit){updateMask(x0,y0,x1,y1);changed=true}
  }
  if(!changed)return;
  scrubSound();
  const painting=phase==='respray',spray=phase==='spray'||phase==='soap',shine=phase==='polish'||phase===finishing[item.key];
  if(painting)burst(to,3,'paint');
  else if(!shine||Math.random()<.18)burst(to,shine?1:2,shine?'star':spray?'foam':'dust');
  if(spray&&Math.random()<.12)note(950+Math.random()*500,.04,0,.025);
  if(coatComplete()){
    if(!level){burst(to,10);advance();return}
    burst(to,9);benchAdvance();
  }else{draw();progress()}
}
function circle(x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function bolt([x,y],turn){
  c.save();c.translate(x,y);c.rotate(turn*Math.PI*5-.48);
  const metal=c.createLinearGradient(-25,-20,20,20);
  ['#8e420c','#ffe077','#fff6ca','#da8924','#9b500c','#ffdc73'].forEach((v,i)=>metal.addColorStop(i/5,v));
  circle(0,1,27,'#662d0c');circle(0,-1,24,metal);
  c.lineCap='round';c.lineWidth=8;c.strokeStyle='#593514';c.beginPath();c.moveTo(-17,0);c.lineTo(17,0);c.stroke();c.restore();
}
function hands(seconds){
  const x=362,y=413;
  c.save();c.translate(x,y);c.lineCap='round';
  for(const [angle,len,w,color] of [[-1,106,15,'#322e26'],[1.04,150,11,'#322e26'],[2.6+seconds*.105,163,5,'#b8361b']]){
    c.save();c.rotate(angle);c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(0,26);c.lineTo(0,-len);c.stroke();c.restore();
  }
  circle(0,0,20,'#50331e');circle(0,0,13,'#d49128');circle(-3,-4,6,'#ffe79a');c.restore();
}
function radio(needle){
  // Replace the painted needle with a neighboring section of the same scale.
  c.drawImage(canvas,329,270,28,80,389,270,28,80);
  c.fillStyle='#8b1506';c.fillRect(needle-8,272,16,76);
  c.fillStyle='#ff4e20';c.fillRect(needle-5,272,10,76);
  if(stage===3&&!comparing){
    c.save();c.shadowColor='#fe5';c.shadowBlur=26;circle(469,315,8,'#fff56c');c.restore();
    c.fillStyle='#ffdb5738';c.beginPath();c.roundRect(85,271,468,78,16);c.fill();
  }
}
function draw(){
  c.clearRect(0,0,side,side);
  if(!level){paintLamp();return}
  benchDraw();
}
function progress(){
  let n=0, label='0%';
  if(stage===0){
    n=Math.min(99,Math.floor(100*(1-remaining/total)/(cleaning[phase]?.threshold||.913)));label=n+'%';
  }else if(stage===1){
    n=screws.reduce((a,b)=>a+b,0)/screws.length*100;
    label=screws.filter(x=>x===1).length+' / '+screws.length;
  }else if(phase==='wax'){
    const count=waxSpots.filter((_,i)=>waxed&(1<<i)).length;
    n=count/3*100;label=count+' / 3';
  }else if(stage===2){
    const count=phase==='lace'?6:phase==='stars'?5:0;
    if(count){
      n=bench.count/count*100;label=bench.count+' / '+count;
    }else if(['gears','eject','cells','cables'].includes(phase)){
      const placed=Number(!!(bench.bits&1))+Number(!!(bench.bits&2));
      n=placed*50;label=placed+' / 2';
    }else{
      const fraction=phase==='tune'?signal():phase==='focus'?1-Math.abs(dial-421)/310:turn;
      n=Math.round(fraction*100);
      label=isRepair()||slideGestures[phase]||['wind','tune','focus'].includes(phase)||parts.includes(phase)?n+'%':'0 / 1';
    }
  }
  $('fill').style.width=n+'%';$('score').textContent=label;
}
function target(p,done=false){
  const el=document.createElement('div');
  el.className=done?'target ok':'target';
  if(done)el.innerHTML='<svg><use href="#check"/></svg>';
  place(el,p);$('targets').append(el);return el;
}
function hint(){
  clearTimeout(hintTimer);$('guide').hidden=true;
  if(stage!==0 || paused() || pressed)return;
  const fresh=remaining>=total;
  hintTimer=setTimeout(()=>{
    if(stage!==0||pressed||paused())return;
    let p=phase===finishing[item.key]?[[171,210],[223,145],[250,215],[325,463],[345,295],[326,555]][level]:cleaning[phase]?.inside||item.hint;
    if(!fresh){
      const patches=new Float64Array(196);
      for(let i=0;i<wear.length;i++)patches[Math.floor(i/grid/10)*14+Math.floor(i%grid/10)]+=weights[i]*(255-wear[i]);
      const best=patches.indexOf(Math.max(...patches));
      p=[(best%14+.5)*50,(Math.floor(best/14)+.5)*50];
    }
    place($('guide'),p);$('guide').hidden=false;
  },fresh?100:2700);
}
function refresh(){
  document.documentElement.lang=en?'en':'zh-CN';
  for(const key of ['title','paused','resume','restart','lang'])$(key).textContent=tr(dictionary[key]);
  for(const key of ['pauseBtn','before'])$(key).title=$(key).ariaLabel=tr(dictionary[key]);
  $('compareLabel').textContent=tr(['按住对比','Hold']);
  document.title=tr(dictionary.title);
  $('soundBtn').title=$('soundBtn').ariaLabel=muted?tr(['开启声音','Sound on']):tr(['关闭声音','Mute']);
  $('soundBtn').querySelector('use').setAttribute('href',muted?'#mute':'#sound');
  $('shelfBtn').disabled=false;
  $('shelfBtn').querySelector('span').hidden=levels.every((_,i)=>i===level||!!records[i]);
  $('shelfBtn').ariaLabel=$('shelfBtn').title=tr(['选择物品','Choose an item']);
  $('number').textContent='0'+(level+1)+' / 0'+levels.length;$('item').textContent=tr(item.name);
  $('result').hidden=stage!==3;$('task').hidden=$('work').hidden=stage===3;
  $('dock').classList.toggle('repair',stage!==3);
  $('done').textContent=tr(item.win);
  const all=levels.every((_,i)=>level===i||records[i]?.stage===3);
  $('stamp').textContent=all?tr(['全部修好了','All repaired']):tr(['修复完成','Repaired']);
  $('nextBtn').querySelector('span').textContent=all?tr(['选物品','Shelf']):tr(['下一件','Next']);
  $('nextBtn').querySelector('use').setAttribute('href',all?'#grid':'#next');
  scene.className=item.key+(stage===3?' fixed':'');
  surface.className=stage?'aim':'';
  scene.classList.toggle('screwing',!level&&stage===1);
  $('targets').replaceChildren();
  if(stage===1)item.bolts.forEach((p,i)=>target(p,screws[i]===1));
  if(stage!==3)workHUD();
  draw();progress();hint();
}
function start(index,save){
  ready=false;endPointer();clearInterval(anim);cancelAnimationFrame(falling);
  for(const v of voices)v.stop();
  canvas.getAnimations().forEach(a=>a.cancel());$('fx').replaceChildren();
  level=index;item=levels[level];wear.fill(0);
  phase=save?.phase||item.route[0];bench={...emptyBench(),...save?.bench};turn=save?.turn||0;waxed=save?.waxed||0;
  $('notice').hidden=true;$('loose').hidden=true;
  for(const el of ['spark','beam','pool','scene'])$(el).getAnimations().forEach(a=>a.cancel());
  coat=null;
  stage=jobs[phase][6];dial=save?.dial||402;screws=save?.screws?.slice()||item.bolts.map(()=>0);
  if(stage===0&&save?.wear)wear.set(Uint8Array.from(atob(save.wear),v=>v.charCodeAt(0)));
  makeRust();ready=true;victoryTime=performance.now();
  // A saved stroke map can already cover the entire old casing once new parts are excluded.
  if(stage===0&&save?.wear&&coatComplete()){
    if(level)benchAdvance();else advance();
    return;
  }
  refresh();store();
  if(level===1 && stage===3)tick();
  if(phase==='stars'){lastFrame=0;falling=requestAnimationFrame(fall)}
}
function tick(){
  clearInterval(anim);
  anim=setInterval(()=>{if(!paused()&&!comparing)draw()},1000);
}
function win(){
  stage=3;endPointer(false);victoryTime=performance.now();refresh();store();melody();
  for(let i=0;i<7;i++)burst([80+Math.random()*540,100+Math.random()*460],5);
  if(level===1){
    tick();
    canvas.animate([{transform:'rotate(-1.8deg)'},{transform:'rotate(1.8deg)'}],{duration:75,iterations:12,direction:'alternate'});
  }
  if(level===2)burst([514,365],10,'music');
}
function tool(p,driver){
  const el=$('tool');el.hidden=false;const kind=driver?'driver':jobs[phase]?.[3]||'brush';el.className=kind;
  el.firstElementChild.src='assets/'+kind+'.webp';
  el.style.left=p.clientX+'px';el.style.top=p.clientY+'px';
  surface.className='using';
}
function endPointer(save=true){
  const restore=pressed&&level&&stage===2;
  if(pressed){
    cancelAnimationFrame(pressed.frame);
    if(surface.hasPointerCapture(pressed.id))surface.releasePointerCapture(pressed.id);
    pressed=null;
  }
  $('tool').hidden=true;surface.className=stage?'aim':'';
  document.querySelector('.held')?.classList.remove('held');
  stopDrag();
  $('targets').classList.remove('moving');
  if(restore){
    if(slideGestures[phase]||fits[phase]||lifts[phase])turn=0;
    // A completed action may already point past the last lace or part.
    if(save){draw();progress()}
  }
  if(ready&&save){hint();store()}
}
function tighten(i,time){
  const ring=$('targets').children[i],start=screws[i];
  ring.classList.add('held');
  function frame(t){
    if(!pressed)return;
    const prev=screws[i];
    screws[i]=clamp(start+(t-time)/1050,start,1);
    if(Math.floor(screws[i]*8)>Math.floor(prev*8))note(560+100*screws[i],.06,0,.033,'triangle');
    ring.style.setProperty('--turn',screws[i]*360+'deg');draw();progress();
    if(screws[i]===1){
      if(screws.every(n=>n===1)){burst(item.bolts[i],7);advance();return}
      endPointer();burst(item.bolts[i],7);note(1047,.24);refresh();
    }else pressed.frame=requestAnimationFrame(frame);
  }
  pressed.frame=requestAnimationFrame(frame);
  pressed.release=t=>{cancelAnimationFrame(pressed.frame);frame(t)};
}
surface.onpointerdown=e=>{
  if(!ready || pressed || !e.isPrimary || e.button!==0 || stage===3 || paused())return;
  unlock();const p=local(e), r=scene.getBoundingClientRect();
  const radius=Math.max(65,side*29/r.width);
  let i;
  if(stage===1){
    const distances=item.bolts.map(b=>dist(p,b));
    i=distances.indexOf(Math.min(...distances));
    if(distances[i]>radius||screws[i]===1)return;
  }
  if(stage===2){
    if(isRepair())repairDown(e,p,radius);else if(level)benchDown(e,p,radius);else lampDown(e,p,radius);
    return;
  }
  surface.setPointerCapture(e.pointerId);
  pressed={id:e.pointerId,p};
  if(stage===0){hint();tool(e,false)}
  if(stage===1){
    tool({clientX:r.left+item.bolts[i][0]*r.width/side,clientY:r.top+item.bolts[i][1]*r.width/side},true);
    tighten(i,e.timeStamp);
  }
};
surface.onpointermove=e=>{
  if(!pressed||pressed.id!==e.pointerId)return;
  const p=local(e);
  if(stage===0){
    $('tool').style.left=e.clientX+'px';$('tool').style.top=e.clientY+'px';
    if(dist(pressed.p,p)>=2){const from=pressed.p;pressed.p=p;scrub(from,p)}
  }else if(stage===2){if(isRepair())repairMove(e);else if(level)benchMove(p);else lampMove(p)}
};
surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{
  if(e.pointerId!==pressed?.id)return;
  if(e.type==='pointerup'&&stage===1)pressed.release(e.timeStamp);
  else if(e.type==='pointerup'&&stage===2){if(isRepair())repairMove(e);else if(level)benchUp(local(e));else lampMove(local(e))}
  if(pressed)endPointer();
};
function after(){
  if(!comparing)return;
  comparing=false;

  scene.classList.add('fixed');draw();
}
$('before').onpointerdown=e=>{
  if(e.button!==0||comparing)return;
  $('before').setPointerCapture(e.pointerId);
  comparing=true;scene.classList.remove('fixed');

  draw();
};
$('before').onpointerup=$('before').onpointercancel=$('before').onlostpointercapture=after;
$('nextBtn').onclick=()=>{
  after();
  for(let offset=1;offset<levels.length;offset++){
    const i=(level+offset)%levels.length;
    if(records[i]?.stage!==3){start(i,records[i]);return}
  }
  shelf();
};
function pause(){
  if(!ready||paused())return;
  after();endPointer();$('menu').showModal();hint();sound?.suspend();
}
function resume(){
  $('menu').close();unlock();hint();
}
$('pauseBtn').onclick=pause;
$('resume').onclick=resume;
$('menu').oncancel=e=>{e.preventDefault();resume()};
$('lang').onclick=()=>{en=!en;refresh();store()};
$('restart').onclick=()=>{resume();start(level)};
$('soundBtn').onclick=()=>{
  if(!ready)return;
  endPointer();after();muted=!muted;
  if(muted){for(const v of voices)v.stop();sound?.suspend()}else{unlock();note(784)}
  refresh();store();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',()=>{after();endPointer()});
window.addEventListener('blur',()=>{after();if(pressed)endPointer()});
window.addEventListener('resize',()=>{if(pressed)endPointer()});
document.addEventListener('contextmenu',e=>e.preventDefault());
function valid(s,i){
  if(s?.phase==='lace'&&(!Number.isInteger(s.bench?.count)||s.bench.count<0||s.bench.count>=6))return false;
  if(!s||s.level!==i||!levels[i]||!(levels[i].route.includes(s.phase)||s.phase==='finished'))return false;
  return jobs[s.phase][6]===s.stage&&Number.isFinite(s.turn)&&s.turn>=0&&s.turn<=1&&
    Array.isArray(s.screws)&&s.screws.length===levels[i].bolts.length&&s.screws.every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&
    (s.stage!==1||s.screws.some(n=>n<1))&&Number.isFinite(s.dial)&&
    (s.stage!==0||atob(s.wear).length===wear.length);
}
function migrate(old){
  if(!old||![0,1,2].includes(old.level))return null;
  if(!old.level)return old;
  const clock=old.level===1;
  const next=old.stage===3?'finished':old.stage===0?(clock?'sweep':'wipe'):(clock?'lift':'grille');
  return {...old,phase:next,stage:jobs[next][6],turn:0,screws:[],bench:emptyBench()};
}
Promise.all([lampArt.bulb.decode(),benchArt.view.decode(),benchArt.gear.decode(),...levels.map(async data=>{
  data.image=new Image();data.image.src=art[data.key];await data.image.decode();
})]).then(()=>{
  const old=saved?null:migrate(legacy);
  for(let i=0;i<levels.length;i++){
    const s=saved?.records?.[i]||(old?.level===i?old:null);
    try{if(valid(s,i))records[i]=s}catch{}
  }
  const active=saved?.level??old?.level;
  const index=records[active]?active:0;
  start(index,records[index]);
  if(location.hash==='#shelf')shelf();
}).catch(err=>{$('instruction').textContent=tr(['加载失败，请重新打开','Could not load. Please reload.']);console.error(err)});
})();
