// A short, silent lane-screen animation. All positions use a 720 × 360 stage.
let curlGrain;
function drawCurlScene(ctx, team, seconds, caption='GOOD CURL!') {
  const blue = team === 'Blue';
  const accent = blue ? '#2f8bff' : '#ff4766';
  const accentDark = blue ? '#1b2cc0' : '#a3194a';
  const gold = '#c9f4ef';
  const ink = '#0c0e52';
  const sweep = ['#0c0e52','#161b8c','#2f5cf0','#2d9ae8','#5fd0e6','#f2fdfb'];
  const tau = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  function oval(x,y,rx,ry,fill) {
    ctx.fillStyle=fill; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill();
  }
  function pathAt(t) {
    return {x: -85 + 600*t + 110*Math.sin(t*Math.PI), y: 285 - 87*t - 49*Math.sin(t*Math.PI)};
  }
  function star(x,y,r,rotation,fill) {
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, size=i%2?r*.22:r;
      ctx.lineTo(size*Math.cos(a),size*Math.sin(a));
    }
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.restore();
  }
  ctx.fillStyle=ink;ctx.fillRect(0,0,720,360);
  const drift=(seconds*24)%160;
  for(let row=0;row<2;row++)for(let i=-2;i<6;i++){
    const x=i*160+(row?80:0)+(row?-drift:drift), y=row*80, g=ctx.createLinearGradient(x+20,y+80,x+200,y);
    sweep.forEach((c,k)=>g.addColorStop(row?1-k/5:k/5,c));
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y+80);ctx.lineTo(x+60,y);ctx.lineTo(x+220,y);ctx.lineTo(x+160,y+80);ctx.fill();
  }
  ctx.fillStyle='rgba(12,14,82,.38)';ctx.fillRect(0,0,720,160);
  const lane=ctx.createLinearGradient(0,155,0,360);lane.addColorStop(0,'#2f5cf0');lane.addColorStop(1,ink);
  ctx.fillStyle=lane;ctx.beginPath();ctx.moveTo(130,155);ctx.lineTo(640,155);ctx.lineTo(810,360);ctx.lineTo(-110,360);ctx.fill();
  for(const [r,color] of [[150,'#5fd0e6'],[109,'#f2fdfb'],[67,accentDark],[26,'#f2fdfb']])oval(515,213,r,r*.29,color);
  const t=1-Math.pow(1-clamp(seconds/1.32),2);
  const p=pathAt(t);
  if(t<1){
    for(let i=7;i>=1;i--){
      const trail=pathAt(Math.max(0,t-i*.032));
      oval(trail.x,trail.y+9,21-i*2,4,'#c9f4ef');
    }
  }
  const impact=clamp((seconds-1.15)/.65);
  if(impact>0 && impact<1){
    ctx.save();ctx.globalAlpha=1-impact;ctx.strokeStyle=gold;ctx.lineWidth=4;
    ctx.beginPath();ctx.ellipse(515,211,30+impact*145,8+impact*39,0,0,tau);ctx.stroke();ctx.restore();
  }
  drawClubStone(ctx,p.x,p.y,team,1,(1-t)*-.23);
  if(seconds>=1.15){
    const pop=clamp((seconds-1.15)/.32);
    const burst=clamp((seconds-1.15)/1.1);
    for(let i=0;i<21;i++){
      const angle=i*2.39996;
      star(515+Math.cos(angle)*(48+burst*111),198+Math.sin(angle)*(35+burst*80),2+5*(1-burst),angle+burst,i%2?gold:accent);
    }
    ctx.save();ctx.translate(342,92);ctx.rotate(-.065);ctx.scale(.84+.16*pop,.84+.16*pop);
    ctx.textAlign='center';ctx.font='italic 1000 76px system-ui';ctx.lineJoin='round';
    ctx.lineWidth=13;ctx.strokeStyle=ink;ctx.strokeText(caption,3,7);ctx.fillStyle=accentDark;ctx.fillText(caption,3,7);
    const shine=ctx.createLinearGradient(0,-60,0,10);shine.addColorStop(0,'#fff');shine.addColorStop(1,'#5fd0e6');
    ctx.lineWidth=5;ctx.strokeText(caption,0,0);ctx.fillStyle=shine;ctx.fillText(caption,0,0);ctx.restore();
  }
  if(!curlGrain){
    curlGrain=document.createElement('canvas');curlGrain.width=curlGrain.height=128;
    const g=curlGrain.getContext('2d'),d=g.createImageData(128,128);
    for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=34;}
    g.putImageData(d,0,0);
  }
  ctx.fillStyle=ctx.createPattern(curlGrain,'repeat');ctx.fillRect(0,0,720,309);
  ctx.fillStyle=ink;ctx.fillRect(0,309,720,51);
  const bar=ctx.createLinearGradient(0,0,720,0);sweep.forEach((c,k)=>bar.addColorStop(k/5,c));
  ctx.fillStyle=bar;ctx.fillRect(0,309,720,4);
  ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(0,313);ctx.lineTo(18,313);ctx.lineTo(8,360);ctx.lineTo(0,360);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='italic 900 23px system-ui';ctx.textAlign='left';ctx.fillText((team?team.toUpperCase()+' TEAM':'HOUSE VIEW'),25,343);
}

function drawClubStone(ctx,x,y,team,scale=1,tilt=0){
  const ink="#0c0e52",accent=team==="Blue"?"#2f8bff":"#ff4766",accentDark=team==="Blue"?"#1b2cc0":"#a3194a";
  function oval(x,y,rx,ry,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.fill();}
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.rotate(tilt);oval(0,17,49,10,ink);oval(0,4,49,21,'#4a5590');
  oval(0,-3,48,20,'#a9b6dc');oval(0,-8,42,15,'#dce6f5');
  oval(0,-12,30,10,accentDark);oval(0,-15,28,8,accent);
  ctx.lineCap='round';ctx.lineWidth=8;ctx.strokeStyle=accent;
  ctx.beginPath();ctx.moveTo(-16,-16);ctx.quadraticCurveTo(-27,-35,-8,-32);ctx.lineTo(15,-30);ctx.stroke();
  for(const x of [-12,10])oval(x,2,3,4,ink);
  ctx.lineWidth=2.5;ctx.strokeStyle=ink;ctx.beginPath();ctx.arc(0,2,6,.2,Math.PI-.2);ctx.stroke();ctx.restore();
}
