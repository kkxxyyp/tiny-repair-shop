'use strict';
// All coordinates refer to the 700 × 700 work area used for pointer input.
const lampArt = (() => {
  const bulb = new Image();
  bulb.src='assets/bulb.webp';
  const glass = new Path2D('M141 280 Q195 282 248 297 C242 372 129 371 141 280');
  const shade = new Path2D('M0 105 L205 105 L223 90 Q264 91 297 108 L312 135 L317 182 L371 220 L380 383 L0 383 Z');
  const arm = new Path2D('M0 0 H700 V700 H0 V383 H380 L371 220 L317 182 L312 135 L297 108 Q264 91 223 90 L205 105 H0 Z');
  function gradient(ctx,x1,y1,x2,y2,colors){
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  function broken(c){
    c.save();c.clip(glass);
    c.fillStyle=gradient(c,185,277,174,350,['#281a18d9','#654028b0','#a1846388']);
    c.fillRect(120,270,160,95);
    c.strokeStyle='#412b23';c.lineWidth=2;
    c.stroke(new Path2D('M215 286 l-15 17 5 11 -17 8 3 27 M202 313 l21 -3 8 10'));
    c.restore();
  }
  function socket(c){
    c.save();c.translate(256,100);c.rotate(.259);
    c.fillStyle=gradient(c,-40,0,40,0,['#66300e','#f2bb54','#fff0a0','#ba7219','#653117']);
    c.strokeStyle='#522907';c.lineWidth=3;
    c.beginPath();c.roundRect(-38,-8,76,86,12);c.fill();c.stroke();
    for(let i=0;i<3;i++){
      c.beginPath();c.roundRect(-43,11+i*14,86,10,5);c.fill();c.stroke();
    }
    c.beginPath();c.ellipse(0,77,38,10,0,0,7);c.fillStyle='#302019';c.fill();c.stroke();
    c.restore();
  }
  function bulbPart(c,p,bad,turn=0,scale=1,angle=.259){
    c.save();c.translate(...p);c.rotate(angle);c.scale(scale,scale);
    // Rotation around the thread advances the bulb along the socket.
    c.translate(0,(bad?turn:1-turn)*37);
    c.save();
    if(bad)c.filter='brightness(65%) sepia(60%)';
    c.drawImage(bulb,-68,-151,136,210);
    c.restore();
    if(bad){
      const soot=c.createRadialGradient(0,0,2,0,0,60);
      soot.addColorStop(0,'#2b1e10');soot.addColorStop(1,'#21161000');
      c.fillStyle=soot;c.fillRect(-64,-64,128,128);
      c.strokeStyle='#352219';c.lineWidth=3;
      c.stroke(new Path2D('M-44 38 l20 -17 -5 -24 23 -8 14 -24 -5 -27 M-6 -11 l15 14 17 -4 32 14'));
      c.strokeStyle='#ffc279';c.stroke(new Path2D('M-24 -46 l7 43 9 2 3 6 M24 -46 l-6 40 -9 -5'));
    }
    const shine=Math.sin(turn*Math.PI*6);
    c.fillStyle='rgba(255,253,222,.44)';c.beginPath();c.ellipse(shine*34,-12,5,20,.32,0,7);c.fill();
    c.restore();
  }
  function cover(c,image,p,scale){
    c.save();c.translate(...p);c.scale(scale,scale);c.translate(-200,-229);
    c.clip(shade);c.drawImage(image,0,0);
    c.translate(190,317);c.rotate(.187);
    c.fillStyle=gradient(c,0,-29,0,35,['#3f1f0f','#b27a46','#ffdf99']);
    c.strokeStyle='#73301b';c.lineWidth=3;
    c.beginPath();c.ellipse(0,0,168,31,0,0,7);c.fill();c.stroke();
    c.restore();
  }
  function service(c,image,phase,turn,drag,parked,seat){
    c.save();c.clip(arm);c.drawImage(image,0,0);c.restore();
    const old=phase==='remove'||phase==='loosen';
    if(old||phase!=='insert')bulbPart(c,[208,283],old,phase==='remove'?0:phase==='mount'?1:turn);
    socket(c);
    if(phase==='insert'){
      c.save();
      c.fillStyle='#60351977';c.strokeStyle='#ffe8a5';c.lineWidth=4;c.setLineDash([10,7]);
      c.beginPath();c.roundRect(391,173,150,221,30);c.fill();c.stroke();
      c.restore();
      bulbPart(c,drag||[466,292],false,1,drag?1:.91,drag ? .259 : 0);
    }
    let p=phase==='remove'?seat:parked;
    if(drag&&phase!=='insert')p=drag;
    const f=Math.max(0,Math.min(1,(p[1]-seat[1])/(parked[1]-seat[1])));
    if(f>.82){
      c.save();c.fillStyle='#43210352';c.beginPath();c.ellipse(p[0],p[1]+66,98,14,0,0,7);c.fill();c.restore();
    }
    cover(c,image,p,1-.45*f);
  }
  // Prepare each layer once. Brushing edits a separate coverage mask.
  function layers(pixels,rust,random,noise){
    const layer=()=>new ImageData(700,700);
    const dust=layer(),glaze=layer(),soap=layer(),wash=layer();
    const src=pixels.data;
    for(let y=0;y<700;y++)for(let x=0;x<700;x++){
      const i=(y*700+x)*4;
      if(src[i+3]<100)continue;
      const grit=random(),grain=noise(x/43,y/47),lit=(src[i]+src[i+1]+src[i+2])/765;
      const grime=noise(x/73+8,y/34)*.55+grain*.25+grit*.2;
      const v=(.51+lit*.48)*(.8+grit*.36);
      const oil=grime>.621;
      const opacity=Math.min(.9,.19+grime*.44+(oil?.21:0)+grit*.12);
      dust.data[i]=v*(oil?96:213);dust.data[i+1]=v*(oil?68:182);dust.data[i+2]=v*(oil?38:137);
      dust.data[i+3]=src[i+3]*opacity;
      glaze.data[i]=151*lit+32;glaze.data[i+1]=107*lit+31;glaze.data[i+2]=80*lit+28;
      glaze.data[i+3]=src[i+3]*(.39+grain*.34);
      soap.data[i]=152+72*grain;soap.data[i+1]=207+40*grain;soap.data[i+2]=243;
      soap.data[i+3]=src[i+3]*(.51+grit*.15+grain*.14);
    }
    const tmp=document.createElement('canvas');tmp.width=tmp.height=700;
    const t=tmp.getContext('2d');
    t.putImageData(soap,0,0);t.globalCompositeOperation='source-atop';
    for(let i=0;i<4500;i++){
      const x=random()*700,y=random()*700,r=2+Math.pow(random(),3)*15;
      t.fillStyle='rgba(240,255,255,.39)';t.strokeStyle='#ffffffb0';t.lineWidth=1.4;
      t.beginPath();t.arc(x,y,r,0,7);t.fill();t.stroke();
      t.fillStyle='white';t.beginPath();t.arc(x-r*.35,y-r*.35,r*.24,0,7);t.fill();
    }
    const foam=t.getImageData(0,0,700,700);
    t.globalCompositeOperation='source-over';t.putImageData(rust,0,0);t.globalAlpha=.77;t.drawImage(toCanvas(foam),0,0);
    const wet=t.getImageData(0,0,700,700);
    for(let i=0;i<src.length;i+=4){
      const a=rust.data[i+3]/255;
      for(let j=0;j<3;j++)wash.data[i+j]=wet.data[i+j]*(.68+.32*(1-a))+rust.data[i+j]*.32*a;
      wash.data[i+3]=wet.data[i+3];
    }
    return {dust,foam,wash,glaze,rust};
  }
  function toCanvas(data){
    const cv=document.createElement('canvas');cv.width=cv.height=700;
    cv.getContext('2d').putImageData(data,0,0);return cv;
  }
  function wax(c,p,index){
    c.save();c.translate(...p);c.rotate([.14,.57,-.18][index]);
    c.shadowColor='#301e0a80';c.shadowBlur=6;c.shadowOffsetY=4;
    c.fillStyle=gradient(c,0,-18,0,18,['#ffe6b9','#fffde1','#f4cf97','#c98c5b']);
    c.fill(new Path2D('M-39 3 C-42 -11 -22 -22 7 -16 Q28 -15 40 -22 C26 -13 54 9 18 16 Q-33 26 -39 3'));
    c.shadowColor='transparent';c.lineCap='round';
    c.strokeStyle='#fffef5';c.lineWidth=5;
    c.stroke(new Path2D('M-26 -3 Q-15 -14 10 -10 M-10 10 Q15 12 26 1'));
    c.restore();
  }
  return {bulb,glass,broken,service,layers,toCanvas,wax};
})();
