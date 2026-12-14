// Each repair has its own ordered actions. A shared step number keeps related gestures together.
const workOrders = {
 clock:{
   stalled:[1,'检查停摆','Inspect','power','按铃，看看秒针会不会动','Tap the bell to test',2],
   sweep:[2,'除尘','Dust','brush','扫掉钟面和铃铛的积灰','Brush away the dust',0],
   shards:[3,'拆碎玻璃','Remove','slide','上滑取下碎裂的玻璃','Slide broken glass up',2],
   bell:[4,'补铃铛','Bell','slide','拖回右侧缺失的铃铛','Fit the missing right bell',2],
   lift:[5,'打开表盘','Open','slide','向上滑开表盘','Slide the face up',2],
   clockOil:[6,'清机芯','Degrease','brush','刷掉轴心和齿轮上的油泥','Brush grime off the gear hubs',0],
   gears:[7,'装回齿轮','Gears','gear','按大小把齿轮拖回轴心','Match gears to the hubs',2],
   wind:[8,'上发条','Wind','gear','绕中心顺时针转一圈','Turn clockwise once',2],
   shut:[9,'合上表盘','Close','slide','把表盘向下滑回原位','Slide the face down',2],
   crystal:[10,'换新玻璃','Glass','slide','把新玻璃拖到表盘上','Fit the glass on the dial',2],
   enamel:[11,'翻新','Buff','buff','打磨左铃、钟壳和钟脚','Buff the left bell, case and feet',0],
   chime:[12,'试铃','Test','power','按下铃钮，听听铃声','Tap the bell to ring',2]
 },
 radio:{
   static:[1,'试音','Test','power','点音量旋钮，检查声音','Tap the volume knob',2],
   wipe:[2,'清洁','Wipe','cloth','擦净收音机外壳','Wipe the radio clean',0],
   weave:[3,'补破网','Mend','thread','从左向右缝合网罩','Stitch across the tear',2],
   grille:[4,'拆网罩','Open','slide','把喇叭网罩向左滑开','Slide grille left',2],
   cone:[5,'补纸盆','Seal','glue','沿裂口修补喇叭纸盆','Seal the torn speaker cone',2],
   cables:[6,'接扬声器','Connect','plug','按标记接回两根线','Connect matching wires',2],
   seal:[7,'装回网罩','Close','slide','向右滑回网罩','Slide grille right',2],
   knob:[8,'补旋钮','Knob','slide','拖入右下方的调频旋钮','Fit the lower tuning knob',2],
   varnish:[9,'翻新','Finish','buff','打磨木壳和旧旋钮','Buff the case and old knob',0],
   aerial:[10,'拉出天线','Antenna','slide','把天线向上拉到顶','Pull up the antenna',2],
   tune:[11,'调频','Tune','dial','拖动红针，找到最强信号','Slide to peak signal',2]
 },
 shoe:{
   unlace:[1,'拆旧鞋带','Unlace','slide','把破鞋带向上抽出','Pull the torn laces up',2],
   soap:[2,'浸泡','Soak','spray','喷满泡沫，软化泥点','Cover the shoe in foam',0],
   wash:[3,'洗鞋','Wash','brush','刷净鞋面和鞋底','Scrub away the mud',0],
   stitch:[4,'补鞋面','Stitch','thread','沿破洞从左向右缝合','Sew the torn toe panel',2],
   glueSole:[5,'粘鞋底','Glue','glue','沿开胶的鞋边涂胶','Trace the loose sole',2],
   condition:[6,'上鞋油','Polish','buff','擦亮鞋面，盖住磨痕','Buff away the scuffs',0],
   dye:[7,'选鞋带','Color','palette','点选喜欢的鞋带颜色','Pick a lace color',2],
   lace:[8,'穿鞋带','Lace','slide','从亮圈拖到对面小圈','Drag to the opposite ring',2],
   bow:[9,'系蝴蝶结','Tie','slide','往两边拉紧鞋带','Pull a lace outward',2]
 },
 camera:{
   fog:[1,'检查镜头','Inspect','cameraIcon','按下快门，检查镜头','Press the shutter',2],
   cleanLens:[2,'清镜头','Clean','cloth','用软布擦净镜片','Polish the lens',0],
   lensRing:[3,'拆滤镜','Remove','slide','向上取下破裂滤镜','Slide cracked filter up',2],
   filter:[4,'换滤镜','Lens','slide','拖入新滤镜','Fit the new filter',2],
   gripL:[5,'补左皮套','Left grip','slide','把皮革拖到左侧缺口','Cover the left grip',2],
   gripR:[6,'补右皮套','Right grip','slide','把皮革拖到右侧缺口','Cover the right grip',2],
   chrome:[7,'翻新','Buff','buff','擦亮机身和镜头边框','Polish the body and lens rim',0],
   backClean:[8,'翻新后盖','Restore','buff','擦去后盖的油垢和磨痕','Buff the worn camera back',0],
   filmDoor:[9,'开后盖','Open','slide','向右推开后盖','Slide the cover right',2],
   pullFilm:[10,'抽废片','Unjam','filmIcon','向左抽出卡住的旧胶片','Pull the jammed film left',2],
   gateClean:[11,'清片仓','Brush','brush','扫掉片窗和卷轴里的碎屑','Clear grit from the gate and reel',0],
   film:[12,'装胶卷','Load','filmIcon','把胶卷放进左侧暗槽','Fit film in the left slot',2],
   leader:[13,'拉片头','Spool','slide','向右拉到卷片轴','Pull film onto the reel',2],
   closeFilm:[14,'合后盖','Close','slide','向左推回后盖，遮住胶片','Slide the cover left to close',2],
   focus:[15,'对焦','Focus','dial','移动滑块，让猫咪清晰','Slide to focus the cat',2],
   snap:[16,'拍照','Shoot','cameraIcon','按下快门，留下照片','Tap the shutter',2]
 },
 arcade:{
   flat:[1,'开机','Boot','power','按右边红键，试着开机','Press the right red key',2],
   dustPad:[2,'清洁','Clean','cloth','擦掉屏幕和机身的污渍','Clean the screen and case',0],
   peelScreen:[3,'拆碎屏','Remove','slide','向上滑走碎屏','Slide the broken screen up',2],
   screen:[4,'换新屏','Display','slide','拖入新屏幕','Fit the new screen',2],
   pad:[5,'方向键','D-pad','slide','把方向键放回十字槽','Fit the directional pad',2],
   keycap:[6,'装按键','Button','slide','装回缺失的红色按键','Fit the missing red key',2],
   sealBody:[7,'合外壳','Seal','glue','沿外壳裂缝补胶','Seal the split case',2],
   padBack:[8,'清后壳','Clean','cloth','擦掉后壳和电池盖上的污垢','Wipe the back and battery lid',0],
   hatch:[9,'电池盖','Open','slide','向下滑开电池盖','Slide the cover down',2],
   eject:[10,'取旧电池','Remove','battery','把两节旧电池拖到下方空位','Drag both old cells to the tray',2],
   contacts:[11,'清触点','Clean','brush','刷净电池槽两端的锈斑','Brush the corroded contacts',0],
   cells:[12,'换电池','Power','battery','点按电池翻转，按正负极装入','Tap to flip, drag to fit',2],
   latch:[13,'装回后盖','Close','slide','向上推回电池盖','Slide the cover up',2],
   shell:[14,'翻新','Buff','buff','抛光外壳，消除划痕','Polish the scuffed case',0],
   boot:[15,'启动','Start','power','按红键开始接星星','Press red to start',2],
   stars:[16,'接星星','Catch','star','左右滑动，接住五颗星','Move to catch five stars',2]
 }
};
const gearHome=[[268,413],[446,413]],gearTray=[[576,111],[136,105]];
const wires=[[124,443],[127,546]],pins=[[354,539],[354,436]];
const cells=[[205,580],[495,580]],slots=[[350,308],[350,406]];
const choices=[[102,200],[102,343],[102,486]],colors=['#f9df9c','#27cfcd','#8655da'];
const eyelets=[[[276,436],[430,436]],[[278,374],[428,374]],[[278,312],[428,312]],[[271,248],[436,248]]];
function lacePath(i){
  const row=Math.floor(i/2),side=i%2;return [eyelets[row][side],eyelets[row+1][1-side]];
}
const slideGestures={
  lift:[[365,413],0,-174],shut:[[365,173],0,187],grille:[[226,483],-142,0],seal:[[78,484],150,0],
  aerial:[[575,182],0,-116],unlace:[[354,282],0,-179],bow:[[351,238],135,0],
  filmDoor:[[358,455],222,0],pullFilm:[[412,433],-246,0],leader:[[182,432],318,0],closeFilm:[[647,441],-222,0],
  hatch:[[350,358],0,170],latch:[[350,564],0,-170]
};
const tapPoints={stalled:[363,130],chime:[363,130],static:[495,440],fog:[137,210],snap:[350,619],flat:[497,439],boot:[497,439]};
const notices={
  sweep:['秒针卡住了，打开看看','The hands are stuck. Look inside.'],
  gears:['两枚齿轮从轴上掉了下来','Two gears slipped off their hubs.'],
  wipe:['指针在动，却听不到声音','The dial moves, but no sound.'],
  cables:['扬声器的两根线松了','Both speaker leads came loose.'],
  aerial:['有沙沙声了，试着找台','Static! Now find a station.'],
  cleanLens:['镜片上蒙了一层雾','The lens is fogged up.'],
  lensRing:['裂的是外层滤镜','The outer filter is cracked.'],
  backClean:['翻到背面，后盖磨花了','The back is badly scuffed.'],
  pullFilm:['一截废片卡住了卷轴','Torn film is blocking the reel.'],
  film:['片仓干净了，装入新胶卷','The film gate is clear.'],
  clockOil:['机芯被油泥卡住了','The mechanism is clogged.'],
  cone:['喇叭纸盆也裂了','The speaker cone is torn.'],
  contacts:['弹簧上还有锈斑','The contacts are corroded.'],
  dustPad:['电量耗尽，换两节电池','No power. Fit fresh batteries.']
};
const benchArt=(()=>{
  const gear=new Image(),view=new Image();
  gear.src='assets/gear.webp';view.src='assets/view.webp';
  const c=document.getElementById('object').getContext('2d');
  const gold=['#b06a2c','#fff6ac','#c57a23','#ffdb7c','#703117'];
  const dark=['#475953','#18232a','#302c25'];
  function grad(y,h,fill){
    if(typeof fill==='string')return fill;
    const g=c.createLinearGradient(0,y,0,y+h);
    fill.forEach((s,i)=>g.addColorStop(i/(fill.length-1),s));return g;
  }
  function box(x,y,w,h,r,fill,edge='',line=3){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=grad(y,h,fill);c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
  }
  function disk(x,y,r,fill,edge='',line=3){
    c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=grad(y-r,2*r,fill);c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
  }
  function line(points,w,color){
    c.beginPath();c.moveTo(...points[0]);
    for(const p of points.slice(1))c.lineTo(...p);
    c.lineCap=c.lineJoin='round';c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function text(str,x,y,size,fill='#fff6d2'){
    c.font='bold '+size+'px system-ui';c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
  }
  function cog([x,y],r,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    c.shadowColor='#220d07aa';c.shadowOffsetY=6;c.shadowBlur=7;
    c.drawImage(gear,-r,-r,2*r,2*r);c.restore();
  }
  function clock(k,s,hands,time){
    const open=['clockOil','gears','wind','shut'].includes(k);
    if(!open&&k!=='lift'){hands(time);return}
    const amount=k==='lift'?s.turn:k==='shut'?1-s.turn:1;
    disk(362,413,201,gold,'#674426',6);
    disk(362,413,186,dark,'#201406',5);
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      disk(362+169*Math.sin(angle),413+169*Math.cos(angle),6,gold);
    }
    const a=k==='wind'?s.turn*Math.PI*2:0;
    cog([362,306],61,-a*1.6);cog([362,520],61,-a*1.6);
    for(let i=0;i<2;i++){
      const [x,y]=gearHome[i],r=i?105:87;
      const fitted=k==='wind'||k==='shut'||(s.bits&(1<<i));
      if(!fitted){
        c.setLineDash([9,9]);disk(x,y,r*.91,'#d9901e21','#ffed9d',4);c.setLineDash([]);
        disk(x,y,18,gold);disk(x,y,9,'#59421a');
        if(k==='gears'&&s.held!==i)cog(gearTray[i],r,0);
      }else{
        cog([x,y],r,i?-a+.26:a);disk(x,y,12,gold,'#51350f');
      }
    }
    if(k==='lift')c.drawImage(s.deposit,0,0);
    if(k==='gears'&&s.drag)cog(s.drag,s.held?105:87,0);
    if(k==='wind'){
      c.beginPath();c.arc(356,413,177,-Math.PI/2,a-Math.PI/2);
      c.strokeStyle='#66ffce';c.lineWidth=10;c.stroke();
      text('↻',356,410,85);
    }
    if(amount<1||k==='shut'){
      c.save();c.translate(362,413-250*amount);c.scale(1-.57*amount,1-.57*amount);
      c.translate(-362,-413);disk(362,413,202,['#fffde6','#ffdf9b'],'#997047',9);
      for(let j=0;j<12;j++){const r=j*Math.PI/6;line([[362+Math.sin(r)*156,413+Math.cos(r)*156],[362+Math.sin(r)*182,413+Math.cos(r)*182]],8,'#633b24')}
      hands(0);c.restore();
    }
  }
  function radio(k,s){
    const connected=['seal','aerial','tune','finished'].includes(k);
    const ext=k==='aerial'?s.turn:(k==='tune'||k==='finished'?1:0);
    const top=182-ext*146;
    line([[575,213],[575,top]],15,'#453019');line([[574,213],[574,top]],10,'#a08f80');line([[571,213],[571,top]],4,'#fff4d5');
    disk(575,top,14,gold,'#532b16');
    if(['grille','cone','cables','seal'].includes(k)){
      const f=k==='grille'?s.turn:k==='seal'?1-s.turn:1;
      box(51,375,363,231,25,dark,'#8f481c',6);disk(229,492,105,['#0e0f17','#58534b'],'#090e14',8);
      disk(229,492,77,dark,'#161515',5);disk(229,492,41,['#91836f','#101212'],'#090909',5);
      for(let i=0;i<2;i++){
        const color=i?'#45dbff':'#ff6437', sign=i?'−':'+';
        const [x,y]=pins[i];disk(x,y,28,'#222',color,5);text(sign,x,y-3,34,color);
        const end=connected||(s.bits&(1<<i))?pins[i]:s.held===i?s.drag:wires[i];
        const points=[[71,427+i*123],[89,449+i*91],end];
        line(points,20,'#161318');line(points,13,color);
        disk(...end,21,color,'#491f10');text(sign,end[0],end[1]-2,30,'#241507');
      }
      if(k==='grille')restoration.seam(c,'cone',0);
      c.drawImage(s.image,47,329,331,211,51-318*f,375,363,231);
    }
    if(k==='tune'){
      const strength=Math.max(0,1-Math.abs(s.dial-s.station)/270);
      box(68,220,247,51,16,'#241506de');
      for(let i=0;i<10;i++)box(83+i*22,260-i*2.6,15,7+i*2.6,3,i/10<strength?'#8df79a':'#675544');
      c.fillStyle='#ffdf5d';c.fillRect(s.station-3,278,6,62);
    }
    if(connected)disk(442,397,9,'#c9ff71','#744718');
  }
  function cord(points,color){
    line(points.map(([x,y])=>[x,y+5]),19,'#3c1907a8');
    line(points,17,color);line(points.map(([x,y])=>[x,y-4]),4,'#ffffff7a');
  }
  function shoe(k,s){
    if(k==='unlace'){
      c.save();c.translate(0,-210*s.turn);c.globalAlpha=1-s.turn;
      for(let i=0;i<6;i++){
        const [p,q]=lacePath(i);
        cord([p,i===3?[343,360]:q],'#765033');
      }
      cord([[271,248],[271,202],[308,190]],'#715032');cord([[436,248],[477,226],[464,197]],'#715032');
      c.restore();return;
    }
    if(k==='dye'){
      choices.forEach(([x,y],i)=>{disk(x,y,44,gold,'#653115');disk(x,y,37,colors[i],'#fff3cd');line([[x-19,y+6],[x+19,y-6]],8,'#ffffff73')});
    }
    if(!['lace','bow','finished'].includes(k))return;
    const color=colors[s.color];
    cord(eyelets[0],color);
    for(let i=0;i<(k==='lace'?s.count:6);i++)cord(lacePath(i),color);
    if(k==='lace'){
      const [a,b]=lacePath(s.count);c.setLineDash([6,11]);line([a,b],5,'#533219');c.setLineDash([]);
      if(s.drag)cord([a,s.drag],color);
    }else{
      const t=k==='bow'?s.turn:1;
      for(const i of [-1,1]){
        cord([[353+i*81,248],[353,225],[353+i*(50+t*55),274]],color);
        const loop=[];
        for(let j=0;j<=32;j++){
          const a=j*Math.PI/16;loop.push([353+i*(1-Math.cos(a))*(28+t*33),225+Math.sin(a)*33-(1-Math.cos(a))*18]);
        }
        cord(loop,color);
      }
      disk(353,224,20,color,'#65382b',3);
    }
  }
  function filmRoll(x,y){
    box(x-44,y-96,88,192,16,['#35352b','#080a0b'],'#140e08',4);
    box(x-42,y-71,84,142,7,['#ffc438','#ffd449','#f58024']);box(x-41,y+25,82,20,0,'#b73217');
    box(x-21,y-111,42,17,5,dark);text('35',x,y-19,35,'#34210a');
  }
  function rivet(x,y,r=8){
    disk(x,y,r+2,'#1b100e');disk(x,y,r,['#fff0c0','#936333','#c6ab80']);
    line([[x-r*.55,y+r*.35],[x+r*.55,y-r*.35]],2.8,'#47301c');
  }
  function cameraCover(open){
    c.save();c.translate(open*582,0);
    box(36,262,628,353,22,['#f9e4bb','#6b5946','#241e1c','#594835','#c4ad8d'],'#231711',6);
    box(46,274,608,326,16,['#884428','#592817','#35190f'],'#170e0b',5);
    c.save();c.beginPath();c.roundRect(51,278,598,317,14);c.clip();
    for(let i=0;i<54;i++){
      const y=282+i*6;
      c.setLineDash([3,4]);c.lineDashOffset=i%2?3.5:0;
      line([[46,y],[650,y]],3,'#29150970');line([[46,y+2],[650,y+2]],1,'#ffdba842');
    }
    c.setLineDash([6,6]);c.beginPath();c.roundRect(62,288,576,296,13);
    c.lineWidth=2;c.strokeStyle='#dba974';c.stroke();c.restore();
    for(const x of [76,623])for(const y of [304,569])rivet(x,y);
    for(let i=0;i<6;i++){
      box(107+i*15,365,10,145,5,['#442211','#230e08','#6e3118'],'#945932',2);
    }
    box(259,336,190,185,12,['#e0c393','#786246','#4a3727'],'#2c180f',6);
    box(270,347,168,160,6,'#1c1713');box(280,357,148,140,4,['#ffe4a5','#d5a46a']);
    box(280,366,148,16,0,'#953517');text('35',354,435,58,'#562b19');text('FILM',354,478,21,'#562b19');
    box(574,378,53,114,13,dark,'#dfc396',4);
    for(let i=0;i<5;i++)line([[584,407+i*13],[616,407+i*13]],5,'#b9ac8d');
    c.restore();
  }
  function jammedFilm(t){
    c.save();c.translate(-315*t,-70*t);c.globalAlpha=1-t*.85;
    c.translate(364,424);c.rotate(-.12-t*.25);c.translate(-364,-424);
    c.shadowColor='#090403cc';c.shadowBlur=12;c.shadowOffsetY=9;
    c.beginPath();c.moveTo(163,346);c.lineTo(572,346);c.lineTo(572,496);c.lineTo(186,496);
    for(let i=0;i<10;i++)c.lineTo(165+(i%2)*51,488-i*14);
    c.closePath();c.fillStyle=grad(346,150,['#dea256','#78381d','#bc6036','#59271c']);c.fill();
    c.shadowColor='transparent';
    for(let i=0;i<3;i++)box(232+i*112,369,102,101,4,['#381717','#190f13','#331c16'],'#ce7d42',2);
    for(let i=0;i<16;i++)for(const y of [353,479])box(215+i*22,y,13,10,2,'#ead4b4');
    for(let i=0;i<4;i++)line([[248+i*74,350],[283+i*74,430],[258+i*74,491]],3,'#f8b46983');
    c.restore();
  }
  function camera(k,s){
    if(['backClean','filmDoor','pullFilm','gateClean','film','leader','closeFilm','focus','snap'].includes(k)){
      box(18,247,664,427,39,['#7e5538','#54321e','#76442b'],'#44291a',5);
      box(23,633,654,40,16,['#674329','#ffe9c8','#9d886d','#463326']);
      box(24,232,652,33,11,['#e8d4b4','#92816a','#493422']);
      box(289,208,122,51,11,dark,'#baa17c',4);box(303,216,94,31,7,['#0f181c','#3e6069','#101e22']);
    }
    if(['backClean','filmDoor','pullFilm','gateClean','film','leader','closeFilm'].includes(k)){
      box(36,262,628,353,22,['#6f6961','#181d22','#413732'],'#ded1b4',8);
      box(65,305,128,246,17,'#111','#83674a');
      box(217,321,284,212,7,'#090c10','#8e9191',6);
      for(let i=0;i<14;i++)line([[228,335+i*14],[490,335+i*14]],4,'#282327');
      for(const y of [292,564]){
        box(222,y,275,10,4,gold);
        for(const x of [206,515])rivet(x,y+5,6);
      }
      box(535,290,74,275,18,['#514f49','#161615'],'#aba089',4);
      for(let i=0;i<9;i++)box(543,304+i*29,58,13,4,'#1b1b19','#5e5a4e',2);
      if(k==='filmDoor'||k==='pullFilm'){
        c.drawImage(s.deposit,0,0);jammedFilm(k==='pullFilm'?s.turn:0);
      }
      if(k==='film')filmRoll(...(s.drag||[363,433]));
      if(k==='leader'||k==='closeFilm'){
        const w=77+365*(k==='leader'?s.turn:1);
        box(129,345,w,179,7,'#5c301c','#aa784e');
        for(let i=0;i<w-16;i+=24){
          box(137+i,355,13,13,1,'#ead2a0');box(137+i,501,13,13,1,'#ead2a0');
        }
        filmRoll(129,433);
      }
      cameraCover(k==='backClean'?0:k==='filmDoor'?s.turn:k==='closeFilm'?1-s.turn:1);
    }
    if(k==='focus'||k==='snap'){
      box(23,90,654,493,26,dark,'#d7c09f',7);
      c.save();c.beginPath();c.rect(48,116,604,369);c.clip();
      const diff=Math.abs(s.dial-421);
      if(k==='focus')c.filter='blur('+Math.min(20,diff*.071)+'px)';
      c.drawImage(view,30,83,640,427);c.restore();
      const col=diff<19?'#6df89b':'#fff';
      for(const i of [-1,1])for(const j of [-1,1])line([[350+75*i,245+94*j],[350+120*i,245+94*j],[350+120*i,245+49*j]],6,col);
      line([[122,531],[578,531]],9,'#d3af80');disk(s.dial,531,24,gold,'#342014');
      text('−',83,529,40);text('+',617,529,40);
      disk(350,619,43,['#fff','#afa897'],'#342313',6);disk(350,619,33,k==='snap'?'#ff5231':'#917b71');
    }
    if(k==='finished'){
      c.save();c.translate(352,191);c.rotate(-.095);
      c.shadowColor='#20120680';c.shadowBlur=15;c.shadowOffsetY=10;
      box(-185,-136,370,280,4,'#fff7df');c.shadowBlur=c.shadowOffsetY=0;
      c.drawImage(view,-170,-121,340,227);c.restore();
    }
  }
  function cell([x,y],flip){
    c.save();c.translate(x,y);c.rotate(flip?Math.PI:0);
    box(-95,-28,190,56,9,['#542d20','#efab43','#9d4115'],'#4d2b17');
    box(-96,-28,140,56,8,['#0e3844','#288e88','#083a43']);
    box(95,-13,10,26,4,gold);text('+',70,-2,33);text('−',-71,-2,33);c.restore();
  }
  function star(x,y){
    c.save();c.translate(x,y);c.beginPath();
    for(let i=0;i<10;i++){
      const r=i%2?10:22,a=i*Math.PI/5-Math.PI/2;
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    c.closePath();c.fillStyle='#ffdc57';c.fill();c.restore();
  }
  function deadCell([x,y],flip){
    c.save();c.translate(x,y);c.rotate(flip?Math.PI:0);
    box(-94,-28,188,56,9,['#a89471','#614b35','#382a20','#978468'],'#372113',3);
    box(-65,-28,118,56,3,['#806755','#473328','#231712']);
    box(94,-12,11,24,4,'#756044');
    for(let j=0;j<17;j++)disk((j*47)%163-81,(j*19)%38-19,3+j%6,j%2?'#86370d':'#ba6c2f');
    line([[-16,-14],[14,14]],7,'#ffbc8b');line([[-16,14],[14,-14]],7,'#ffbc8b');
    c.restore();
  }
  function gamepad(k,s){
    if(['padBack','hatch','eject','contacts','cells','latch'].includes(k)){
      c.clearRect(0,0,700,700);
      box(122,21,456,658,64,['#9ce6d1','#19866f','#175f52','#0d4f4b'],'#183d35',6);
      box(130,34,440,620,51,['#74dabe','#2a9681','#197768'],'#9ce0c4',3);
      for(const x of [171,529])for(const y of [84,601])rivet(x,y,11);
      for(let i=0;i<7;i++){
        box(213+42*i,95,21,62,9,'#145648','#92d6b2',3);
        line([[222+i*42,104],[222+i*42,141]],7,'#092f2f');
      }
      box(236,504,228,88,8,'#16594d','#66bca7');
      for(let j=0;j<36;j++)box(256+j*5,524,1+(j*17)%4,29,0,'#a5dccc');
      text('POCKET   02',350,572,16,'#b2ded3');
      box(172,238,356,235,14,dark,'#114941',6);
      for(let i=0;i<2;i++){
        const [,y]=slots[i];
        box(225,y-36,250,72,14,'#060e10','#68665c',3);
        text(i?'+':'−',202,y,32);text(i?'−':'+',496,y,32);
        box(i?233:452,y-24,15,48,4,gold);
        for(let j=0;j<4;j++)box((i?438:231)+6*j,y-19,4,38,2,gold);
      }
      const old=k==='hatch'||k==='eject';
      if(old)c.drawImage(s.deposit,0,0);
      for(let i=0;i<2;i++){
        if(old){
          if(s.bits&(1<<i))deadCell(cells[i],!!i);
          else if(s.held!==i)deadCell(slots[i],!!i);
        }else if(s.bits&(1<<i))cell(slots[i],!!i);
        else if(k==='cells'&&i!==s.held)cell(cells[i],!!(s.flip&(1<<i)));
      }
      if(k==='eject'&&s.drag)deadCell(s.drag,!!s.held);
      if(k==='cells'&&s.drag)cell(s.drag,!!(s.flip&(1<<s.held)));
      if(k==='padBack'||k==='hatch'||k==='latch'){
        const y=231+209*(k==='padBack'?0:k==='hatch'?s.turn:1-s.turn);
        box(162,y,376,246,17,['#52c7aa','#248578','#187262'],'#15594f',6);
        box(171,y+8,358,229,14,'#ffffff08','#68cbb0',2);
        for(let i=0;i<3;i++)box(285,y+45+i*14,130,7,4,'#186458','#63ba99',2);
        line([[327,y+141],[350,y+163],[373,y+141]],9,'#124b40');
      }
      return;
    }
    if(k==='stars'||k==='finished'){
      box(191,89,310,237,9,['#0d202e','#193850']);
      for(let i=0;i<16;i++)box(202+(i*137)%280,110+(i*59)%143,4,4,0,'#88b7ad');
      if(k==='stars'){
        for(let i=0;i<5;i++)box(206+i*57,101,48,9,2,i<s.count?'#ffc655':'#41525c');
        star(s.starX,s.starY);
        box(s.player-43,285,86,17,4,'#65eeb2');box(s.player-33,302,66,8,2,'#299373');
      }else{
        for(let i=0;i<5;i++)star(233+56*i,166);
        text('5 / 5',346,246,45,'#78ffc9');
      }
    }else if(k==='flat'){
      box(303,181,84,42,5,'#101516','#ff8060',5);box(387,195,8,14,2,'#ff8060');box(310,188,10,28,2,'#ff5334');
    }else if(k==='boot')text('▶',350,204,76,'#76ffd0');
  }
  return {gear,view,clock,radio,shoe,camera,gamepad};
})();
