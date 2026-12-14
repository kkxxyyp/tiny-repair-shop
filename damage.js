'use strict';
// Damage lives below removable grime. Each fault is visible through its own repair step.
const restoration=(()=>{
  const finishing={lamp:'respray',clock:'enamel',radio:'varnish',shoe:'condition',camera:'chrome',arcade:'shell'};
  const seams={
    fuse:[[81,209],[125,190],[162,215],[198,202],[235,235],[265,228],[306,263]],
    cone:[[157,478],[193,451],[225,485],[256,475],[291,513]],
    weave:[[95,458],[139,480],[180,458],[222,499],[258,490],[300,534],[351,525]],
    stitch:[[258,546],[298,521],[336,531],[361,504],[403,522],[446,512]],
    glueSole:[[201,493],[221,543],[251,583],[291,611],[349,624],[409,610],[449,581],[481,539],[502,490]],
    sealBody:[[193,562],[252,554],[303,580],[351,562],[389,580],[434,567],[490,600]]
  };
  const fits={
    bell:[[147,539],[539,175]],
    crystal:[[353,103],[362,413]],
    knob:[[350,107],[498,566]],
    filter:[[351,100],[355,491]],
    gripL:[[178,103],[112,475]],
    gripR:[[527,101],[606,461]],
    screen:[[350,556],[349,210]],
    pad:[[522,505],[244,465]],
    keycap:[[93,385],[410,476]]
  };
  const lifts={shards:[362,413],lensRing:[355,491],peelScreen:[349,210]};
  const glass={
    clock:['shards','crystal',[362,413],191],
    camera:['lensRing','filter',[355,491],149],
    arcade:['peelScreen','screen',[349,210],0]
  };
  const sockets={
    knob:'M498 520 a46 46 0 1 0 .01 0Z',
    keycap:'M410 434 a42 42 0 1 0 .01 0Z',
    pad:'M212 387 Q212 379 226 379 H267 Q279 379 279 392 V429 H314 Q325 429 325 440 V489 Q325 501 310 501 H279 V535 Q279 546 267 546 H226 Q211 546 211 533 V501 H173 Q161 501 161 488 V439 Q161 429 173 429 H212 Z',
    gripL:'M39 361 L72 365 L100 355 L129 362 L161 359 L137 417 L131 495 L145 554 L164 600 L125 596 L86 607 L35 596 Z',
    gripR:'M556 368 L597 362 L659 375 L654 591 L588 601 L559 587 L575 520 L579 458 L565 408 Z',
    bell:'M404 168 L404 103 L467 97 L501 66 L553 50 L616 95 L663 161 L657 242 L588 268 L527 245 L466 201 L407 186 Z'
  };
  const items={clock:['bell'],radio:['knob'],camera:['gripL','gripR'],arcade:['pad','keycap']};
  function random(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function line(c,pts,width,color){
    c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);
    c.lineJoin=c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function dot(c,p,r,fill){
    c.beginPath();c.arc(...p,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  function canvas(){
    const cv=document.createElement('canvas');cv.width=cv.height=700;return cv;
  }
  // Pitted metal, sun-bleached cloth and abraded leather retain the lighting of the original.
  function build(item,pixels,noise){
    const key=item.key,rand=random(719+item.rect[0]),src=pixels.data;
    const cv=canvas(),ctx=cv.getContext('2d',{willReadFrequently:true});
    const result=ctx.createImageData(700,700),out=result.data;
    const bare=({lamp:[129,113,94],clock:[133,90,53],radio:[110,68,37],shoe:[161,127,81],camera:[132,106,76],arcade:[122,119,89]})[key];
    for(let y=0;y<700;y++)for(let x=0;x<700;x++){
      const i=(y*700+x)*4;
      if(src[i+3]<100)continue;
      if(key==='clock'&&(x-362)**2+(y-413)**2<191**2)continue;
      if(key==='camera'&&(x-355)**2+(y-491)**2<158**2)continue;
      if(key==='arcade'&&x>185&&x<512&&y>82&&y<336)continue;
      if(key==='radio'&&x>82&&x<556&&y>268&&y<351)continue;
      if(key==='lamp'&&x<358&&y>274+x*.175&&y<368)continue;
      const light=(src[i]*.38+src[i+1]*.46+src[i+2]*.16);
      const n=noise(x/88+4,y/76)*.47+noise(x/27,y/24)*.26+noise(x/9,y/9)*.17+noise(x/2,y/3)*.10;
      const grit=rand(),edge=n+.017+grit*.013;
      const chipped=edge>.577;
      const rim=edge>.555&&!chipped;
      const tone=(.42+light/247)*(.61+grit*.67+noise(x/4,y/4)*.22);
      for(let j=0;j<3;j++){
        const patina=(src[i+j]*.31+light*.37+[46,38,26][j])*(.8+.22*grit);
        out[i+j]=chipped?bare[j]*tone*(edge>.596?1:.41):rim?(edge<.565?39:198+grit*46):patina;
      }
      out[i+3]=src[i+3]*(chipped?.99:rim?.87:.75);
    }
    ctx.putImageData(result,0,0);ctx.globalCompositeOperation='source-atop';
    for(let i=0;i<310;i++){
      const x=rand()*700,y=rand()*700,w=5+rand()**4*112,h=(rand()-.75)*w*.9;
      line(ctx,[[x,y+1.5],[x+w,y+h+1.5]],2,'#fff5ca8c');
      line(ctx,[[x,y],[x+w,y+h]],.7+rand()*2.2,'#351d10b8');
    }
    // The same cutouts protect new parts both on screen and in the buffing weights.
    ctx.globalCompositeOperation='destination-out';
    for(const part of items[key]||[])ctx.fill(new Path2D(sockets[part]));
    if(key==='lamp')ctx.fill(lampArt.glass);
    if(key==='radio'){
      // The fabric grille slides back over the speaker after mending.
      ctx.beginPath();ctx.roundRect(60,381,351,219,20);ctx.fill();
    }
    return {worn:cv,finish:ctx.getImageData(0,0,700,700)};
  }
  // Each exposed surface has its own removable material. Seeded marks line up after a reload.
  function deposit(k){
    const cv=canvas(),c=cv.getContext('2d',{willReadFrequently:true});
    const rand=random(k.charCodeAt(0)*811+k.length);
    const bounds={
      backClean:[40,269,620,341],gateClean:[48,276,562,322],
      padBack:[145,77,410,562],contacts:[197,271,306,173],clockOil:[182,233,360,360]
    };
    const [x,y,w,h]=bounds[k],back=k==='backClean'||k==='padBack',rust=k==='contacts';
    c.beginPath();
    if(k==='clockOil')c.arc(362,413,180,0,Math.PI*2);
    else if(rust){
      for(const cx of [235,465])for(const cy of [308,406])c.roundRect(cx-38,cy-36,76,72,14);
    }else c.roundRect(x,y,w,h,back?29:12);
    c.clip();
    const palette=rust?['#4e291a','#bc6020','#70b29a','#d8e5b1']:k==='clockOil'?
      ['#21130a','#59300c','#975918','#d99c48']:['#412414','#80502b','#c88b48','#f7d9a1'];
    c.fillStyle=back?'#44251370':'#7a432525';c.fillRect(x,y,w,h);
    const spots=rust?[[229,303],[476,301],[222,408],[457,415]]:
      Array.from({length:back?29:17},()=>[x+rand()*w,y+rand()*h]);
    for(const [cx,cy] of spots){
      const r=rust?36:27+rand()*61;
      const g=c.createRadialGradient(cx,cy,0,cx,cy,r*1.35);
      g.addColorStop(0,palette[0]+'ef');g.addColorStop(.55,palette[1]+'b0');g.addColorStop(1,palette[1]+'00');
      c.fillStyle=g;c.fillRect(cx-r*1.4,cy-r*1.4,r*2.8,r*2.8);
      for(let j=0;j<230;j++){
        const a=rand()*6.283,l=rand()*r;
        c.globalAlpha=.24+rand()*.66;
        dot(c,[cx+Math.cos(a)*l,cy+Math.sin(a)*l*.78],.55+rand()**4*r*.14,palette[Math.floor(rand()*4)]);
      }
      c.globalAlpha=1;
    }
    for(let i=0;i<(back?160:440);i++){
      const a=x+w*rand(),b=y+h*rand(),dx=back?7+rand()**3*97:1+rand()*8,dy=dx*(rand()-.8);
      line(c,[[a,b],[a+dx,b+dy]],back?2:3,'#291407ae');
      line(c,[[a,b+2],[a+dx,b+dy+2]],1.4,'#ffe4aeae');
    }
    return cv;
  }
  function glassPath(r){
    const path=new Path2D();
    if(r)path.arc(0,0,r,0,Math.PI*2);else path.roundRect(-160,-125,320,250,13);
    return path;
  }
  function fracture(c,r){
    const rand=random(171+r);
    const origin=r?[43,-43]:[-68,-37],rays=[];
    c.save();c.clip(glassPath(r));c.fillStyle='#2036453d';c.fillRect(-210,-210,420,420);
    for(let i=0;i<13;i++){
      const a=(i+rand()*.55)*2*Math.PI/13,pts=[origin];
      for(const len of [17,38,65,101,155,213,310]){
        const rad=a+(rand()-.5)*.23;
        pts.push([origin[0]+Math.cos(rad)*len,origin[1]+Math.sin(rad)*len]);
      }
      rays.push(pts);
    }
    rays.forEach((pts,i)=>{
      const next=rays[(i+1)%rays.length];
      c.beginPath();c.moveTo(...origin);c.lineTo(...pts[7]);c.lineTo(...next[7]);c.closePath();
      c.fillStyle=i===1||i===6?'#141922a3':i%3===0?'#e0f8ff39':'#ffffff08';c.fill();
      line(c,pts,4.5,'#172332da');line(c,pts.map(([x,y])=>[x+1.6,y+1.6]),1.7,'#f0ffff');
      for(let j=1;j<=4;j++){
        if(j>1&&rand()>.58)continue;
        const dest=next[j+(rand()>.65?1:0)];
        line(c,[pts[j],dest],3,'#151e26ad');line(c,[pts[j],dest],1.15,'#f6fdff');
      }
    });
    dot(c,origin,9,'#161a20');dot(c,origin,4,'#b0c6c8');
    c.restore();
  }
  function pane(c,r){
    const g=c.createLinearGradient(-110,-120,101,117);
    ['#b9f6ff94','#dffeff30','#ffffffe0','#80949f44','#55879370'].forEach((v,i)=>g.addColorStop([0,.23,.26,.34,1][i],v));
    c.fillStyle=g;c.strokeStyle='#d7ffff';c.lineWidth=6;c.fill(glassPath(r));c.stroke(glassPath(r));
  }
  function missing(c,key){
    const path=new Path2D(sockets[key]),[x,y]=fits[key][1];
    if(key==='bell'){
      c.save();c.globalCompositeOperation='destination-out';c.fill(path);c.restore();
      line(c,[[463,207],[501,161]],24,'#4b2a18');line(c,[[461,205],[499,159]],14,'#bf843e');
      line(c,[[457,204],[493,159]],4,'#f9d68f');
      dot(c,[501,161],15,'#b78345');dot(c,[501,161],9,'#271912');return;
    }
    const skin=key.startsWith('grip');
    c.save();c.fillStyle=skin?'#a18159':'#1a1715';c.fill(path);
    c.lineWidth=7;c.strokeStyle='#392112';c.stroke(path);c.clip(path);
    const rand=random(x);
    if(skin){
      for(let i=0;i<120;i++){
        const sx=x+rand()*190-95,sy=y+rand()*300-150;
        line(c,[[sx,sy],[sx+5,sy+rand()*45]],rand()*6,rand()>.5?'#e1c49496':'#321a0b8f');
      }
      line(c,[[x-78,y-103],[x-13,y-81],[x-48,y-28],[x+30,y+12],[x-12,y+89]],38,'#3d251aa3');
    }else{
      dot(c,[x,y+4],32,'#604e39');dot(c,[x,y],25,'#080e11');
      dot(c,[x,y],13,'#9a713d');dot(c,[x,y],6,'#372a20');
      if(key==='pad')for(let j=0;j<4;j++){
        const p=[x+Math.cos(j*Math.PI/2)*55,y+Math.sin(j*Math.PI/2)*55];dot(c,p,14,'#635443');dot(c,p,8,'#0c1013');
      }
    }
    c.restore();
  }
  function seam(c,key,done){
    const pts=seams[key],stitches=key==='weave'||key==='stitch',sole=key==='glueSole';
    const w={cone:9,weave:25,stitch:20,fuse:6,glueSole:12,sealBody:6}[key];
    const upper=[],lower=[],rand=random(15),last=pts.length-1;
    for(let i=0;i<last;i++){
      const [x,y]=pts[i],dx=pts[i+1][0]-x,dy=pts[i+1][1]-y;
      for(let j=0;j<9;j++){
        const t=j/9,f=(i+t)/last;
        const width=w*Math.pow(Math.sin(Math.PI*f),.55)*(.8+.37*rand());
        const ripple=(rand()-.5)*(sole?2:6);
        if(i<done)continue;
        const nx=sole?Math.cos(Math.PI*f):0,ny=sole?Math.sin(Math.PI*f):1;
        const px=x+dx*t,py=y+dy*t+ripple;
        upper.push([px+nx*width,py-ny*width]);
        lower.push([px-nx*width,py+ny*width]);
      }
    }
    if(upper.length){
      upper[0]=lower[0]=pts[done];
      upper.push(pts[last]);lower.push(pts[last]);
      const outline=upper.concat(lower.slice().reverse());
      line(c,outline,6,'#4a2719');
      c.fillStyle='#1f1410';c.fill();
      line(c,lower,sole?4:2.5,'#f6d6a5');
      line(c,upper,2,'#a9754d');
      if(stitches){
        for(let j=1;j<upper.length;j++){
          const side=j%2?1:-1,[x,y]=(side===1?upper:lower)[j];
          line(c,[[x,y-side*5],[x+2,y],[x+rand()*9-3,y+side*(3+rand()*10)]],1.7,'#f0ce96');
        }
      }else if(!sole){
        for(let j=4;j<upper.length;j+=9){
          const [x,y]=upper[j],dir=j%2?1:-1;
          line(c,[[x,y],[x+6,y+dir*16],[x+16,y+dir*23]],3,'#3a2114');
        }
      }
    }
    for(let i=1;i<=done;i++){
      const a=pts[i-1],b=pts[i];
      line(c,[a,b],6,'#76482a');
      if(stitches)for(let j=0;j<4;j++){
        const x=a[0]+j*(b[0]-a[0])/4,y=a[1]+j*(b[1]-a[1])/4;
        line(c,[[x-3,y+10],[x+7,y-10]],5,'#4b3020');line(c,[[x-4,y+9],[x+6,y-11]],3,'#fff6db');
      }
      else line(c,[a,b],4,'#ffe3a1');
    }
  }
  function surface(c,item,k,coat,dirt){
    const finish=finishing[item.key];
    if(k!=='finished'&&item.route.indexOf(k)<=item.route.indexOf(finish))
      c.drawImage(k===finish?dirt:coat.worn,0,0);
  }
  function draw(c,item,k,turn,held){
    if(k==='finished')return;
    const key=item.key,idx=item.route.indexOf(k);
    const pending=end=>idx<=item.route.indexOf(end);
    if(key==='arcade'&&['padBack','hatch','eject','contacts','cells','latch'].includes(k))return;
    for(const fault of items[key]||[]){
      if(pending(fault))missing(c,fault);
    }
    if(glass[key]){
      const [lift,fit,p,r]=glass[key];
      if(pending(lift)){
        c.save();c.translate(p[0],p[1]-(k===lift?turn*230:0));
        if(k===lift&&turn>0)pane(c,r);
        fracture(c,r);c.restore();
      }else if(k===fit){
        c.save();c.translate(...p);
        c.fillStyle='#2439499c';c.fill(glassPath(r));c.restore();
      }
    }
    for(const fault of Object.keys(seams)){
      if(fault==='cone'&&k!=='cone')continue;
      if(pending(fault))seam(c,fault,k===fault?Math.round(turn*(seams[fault].length-1)):0);
    }
    if(fits[k]){
      const [src,dest]=fits[k];
      const p=held||src;
      c.save();c.translate(...p);
      const scale=held?1:({screen:.61,crystal:.48,filter:.55,gripL:.67,gripR:.67,bell:.76}[k]||1);
      c.scale(scale,scale);c.shadowColor='#1c0f08bb';c.shadowBlur=12;c.shadowOffsetY=9;
      if(sockets[k]){
        c.translate(-dest[0],-dest[1]);const path=new Path2D(sockets[k]);
        c.strokeStyle='#ffe3aa';c.lineWidth=4;c.stroke(path);c.clip(path);
        c.drawImage(item.image,...item.rect);
      }else pane(c,glass[key][3]);
      c.restore();
    }
  }
  return {build,deposit,seam,surface,draw,cutBell:c=>missing(c,'bell'),finishing,fits,seams,lifts};
})();
