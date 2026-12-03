/* Neon Arcade: five remastered cabinet games. No external assets. */
const W=900,H=540,TAU=Math.PI*2;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const R=(c,x,y,w,h,r=8)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
const box=(c,x,y,w,h,col,r=8)=>{c.fillStyle=col;R(c,x,y,w,h,r);c.fill();};
const line=(c,a,b,d,e,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();};
const ball=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
function label(c,s,x,y,n=14,col='#b4c4e0',align='left',type='600'){
  c.fillStyle=col;c.font=type+' '+n+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);
}
function glow(c,col,blur,draw){c.save();c.shadowColor=col;c.shadowBlur=blur;draw();c.restore();}
function bg(c,a,b){
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H);
}
function stars(c,t=0,d=1){
  for(let i=0;i<78;i++){const x=((i*137.5)%W),y=((i*61.37+t*(i%4+1)*d)%H+H)%H,br=.15+(i%7)*.07;ball(c,x,y,i%11===0?1.8:1,i%3===0?'rgba(181,141,255,'+br+')':'rgba(139,223,255,'+br+')');}
}
function pill(c,text,x,y,col='#75edff'){const w=Math.max(80,text.length*7+25);box(c,x,y,w,28,'#0a1327',14);c.strokeStyle=col+'76';c.lineWidth=1;R(c,x,y,w,28,14);c.stroke();label(c,text,x+w/2,y+14,11,col,'center','800');}
function ship(c,x,y,color,angle=0,scale=1,engine=true){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  if(engine){const tail=c.createLinearGradient(0,8,0,37);tail.addColorStop(0,'#e7fbff');tail.addColorStop(.23,color);tail.addColorStop(1,color+'00');c.fillStyle=tail;c.beginPath();c.moveTo(-7,10);c.lineTo(0,35);c.lineTo(7,10);c.fill();}
  glow(c,color,13,()=>{c.fillStyle=color;c.beginPath();c.moveTo(0,-24);c.lineTo(14,-2);c.lineTo(24,16);c.lineTo(6,11);c.lineTo(0,17);c.lineTo(-6,11);c.lineTo(-24,16);c.lineTo(-14,-2);c.closePath();c.fill();});
  c.fillStyle='#19263d';c.beginPath();c.moveTo(0,-18);c.lineTo(7,7);c.lineTo(0,14);c.lineTo(-7,7);c.closePath();c.fill();ball(c,0,-1,4,'#e4faff');line(c,-19,10,-10,5,'#fff9',2);line(c,19,10,10,5,'#fff9',2);c.restore();
}

function pong(api){
  const pink='#ff6fcf',blue='#6cf1f9';let py=270,cy=270,charge=0,boost=0,oldY=py,stage=1,you=0,them=0,total=0,t=0,wait=.6,over=false,combo=0;let b={x:450,y:270,vx:360,vy:130},trail=[];
  const enemies=['SPARK','TEMPEST','NIGHTFALL'];
  function serve(dir){b={x:450,y:270,vx:dir*(330+stage*35),vy:rnd(-130,130)};trail=[];wait=.62;combo=0;py=cy=270;}
  function point(player){if(player){you++;total+=100;api.score(total);api.fx(W-45,b.y,blue,32);}else{them++;api.fx(45,b.y,pink,26);}api.sound('score');
    if(you>=5){if(stage===3){over=true;api.end(true,'Кубок Neon League твій!');return;}stage++;api.level(stage);you=them=0;charge=Math.min(1,charge+.25);}
    else if(them>=5){over=true;api.end(false,'Суперник узяв п’ять очок. Ще матч?');return;}serve(player?-1:1);
  }
  return {update(dt,i){
    if(over)return;t+=dt;oldY=py;const hh=boost>0?76:49;
    if(i.pointer.active&&i.pointer.down) py=lerp(py,i.pointer.y,Math.min(1,dt*20));
    else py+=((i.down('down')?1:0)-(i.down('up')?1:0))*465*dt;
    py=clamp(py,53+hh,H-24-hh);cy=clamp(cy+clamp((b.vx>0?b.y+Math.sin(t*4)*Math.max(3,34-stage*9):270)-cy,-(205+stage*49)*dt,(205+stage*49)*dt),104,465);
    if(i.tap('action')&&charge>=.55){charge-=.55;boost=3.1;api.sound('power');api.fx(59,py,blue,19);}
    boost=Math.max(0,boost-dt);if(wait>0){wait-=dt;return;}
    trail.unshift([b.x,b.y]);if(trail.length>16)trail.pop();
    const prev=b.x;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.y<57||b.y>H-25){b.y=clamp(b.y,57,H-25);b.vy*=-1;api.sound('tap');}
    let hit=0,dy=0;
    if(b.vx<0&&prev>=64&&b.x<=64&&Math.abs(b.y-py)<hh+8){hit=1;dy=(b.y-py)/hh;b.x=64;}
    if(b.vx>0&&prev<=836&&b.x>=836&&Math.abs(b.y-cy)<55){hit=-1;dy=(b.y-cy)/49;b.x=836;}
    if(hit){combo++;const speed=Math.min(885,Math.hypot(b.vx,b.vy)*(1.08+stage*.009));const ang=clamp(dy*.87+(hit===1?clamp((py-oldY)*.021,-.11,.11):0),-.99,.99);b.vx=hit*Math.cos(ang)*speed;b.vy=Math.sin(ang)*speed;
      if(hit===1){charge=Math.min(1,charge+.23);total+=combo>=5?12:5;api.score(total);}
      api.fx(b.x,b.y,hit===1?blue:pink,9+Math.min(combo,15));api.sound('hit');
    }
    if(b.x>W+12)point(true);if(b.x<-12)point(false);
  },draw(c){
    bg(c,'#071630','#1d1036');stars(c,t*3);box(c,20,47,860,470,'#101735',20);
    const g=c.createLinearGradient(20,0,880,0);g.addColorStop(0,'#42dfff25');g.addColorStop(.5,'#b3bef206');g.addColorStop(1,'#fb50b22a');box(c,21,48,858,468,g,20);
    c.strokeStyle='#9ca5e95c';c.lineWidth=2;R(c,20,47,860,470,20);c.stroke();c.setLineDash([9,12]);line(c,450,50,450,513,'#a4b9e850',2);c.setLineDash([]);
    c.strokeStyle='#91a5ff3b';c.beginPath();c.arc(450,281,85,0,TAU);c.stroke();
    label(c,you,397,109,56,blue,'right','850');label(c,them,503,109,56,pink,'left','850');label(c,'ПЕРШИЙ ДО 5',450,151,11,'#96a4ca','center','800');
    pill(c,'ЛІГА '+stage+'/3',22,10,blue);label(c,enemies[stage-1],873,23,14,pink,'right','800');
    for(let k=trail.length-1;k>=0;k--)ball(c,trail[k][0],trail[k][1],Math.max(2,8-k*.35),'rgba(136,226,255,'+(1-k/17)*.2+')');
    const paddle=(x,y,h,col)=>glow(c,col,18,()=>{box(c,x-7,y-h,14,h*2,col,7);box(c,x-3,y-h+5,3,h*2-10,'#eefcffdd',2);box(c,x-12,y-11,24,22,col,7);box(c,x-5,y-3,10,6,'#eefcff',3);});
    paddle(53,py,boost>0?76:49,blue);paddle(847,cy,49,pink);
    glow(c,'#91eaff',18,()=>ball(c,b.x,b.y,9,'#efffff'));ball(c,b.x-2,b.y-2,3,'#fff');
    if(wait>0)label(c,'ПОДАЧА',450,330,18,'#d7e5ff','center','800');
    if(combo>=4)label(c,combo+'× РАЛІ',450,460,18,'#ffc980','center','800');
    box(c,332,487,236,10,'#071022',6);box(c,332,487,236*charge,10,charge>=.55?'#9cfefa':'#447fd8',6);
    label(c,boost>0?'ПІДСИЛЕННЯ АКТИВНЕ':charge>=.55?'ТУРБО ГОТОВЕ':'ЗАРЯД ТУРБО',450,474,10,'#c7e9ff','center','750');
  }};
}

function drift(api){
  const cx=450,cy=287,rx=316,ry=171,blue='#64efff',gold='#ffd874',pink='#ff70d7';const road=51;let t=0,time=0,angle=-Math.PI/2,pace=0,lat=0,latV=0,checkpoint=0,lap=1,score=0,boost=0,charge=.3,combo=0,done=false,skids=[];
  const gates=[-.45,.85,2.1,3.55,4.71];
  const point=(a,d=0)=>({x:cx+(rx+d)*Math.cos(a),y:cy+(ry+d)*Math.sin(a)});
  function trackLine(c,d,color,width,segments=160){c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(let j=0;j<=segments;j++){const p=point(j*TAU/segments,d);j?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}c.stroke();}
  function car(c,p,heading,col,s=1){
    c.save();c.translate(p.x,p.y);c.rotate(heading);c.scale(s,s);box(c,-21,-17,13,11,'#060c1a',2);box(c,8,-17,13,11,'#060c1a',2);box(c,-21,6,13,11,'#060c1a',2);box(c,8,6,13,11,'#060c1a',2);
    glow(c,col,13,()=>box(c,-26,-12,52,24,col,9));box(c,-8,-10,19,20,'#142d52',5);box(c,0,-7,7,14,'#adc7ee',3);box(c,-21,-4,43,8,'#e7ffff55',3);box(c,18,-9,6,5,'#ffffcd',2);box(c,18,4,6,5,'#ffffcd',2);box(c,-25,-9,4,5,'#ff315b',1);box(c,-25,4,4,5,'#ff315b',1);c.restore();
  }
  return {update(dt,i){
    if(done)return;t+=dt;time+=dt;const driftHold=i.down('alt'), brake=i.down('down'), steer=(i.down('right')?1:0)-(i.down('left')?1:0);
    if(i.tap('action')&&charge>.43){charge-=.43;boost=1.5;api.sound('power');}
    let desired=steer*46;
    if(i.pointer.active&&i.pointer.down){const p=point(angle);const ux=Math.cos(angle),uy=Math.sin(angle);desired=clamp((i.pointer.x-p.x)*ux+(i.pointer.y-p.y)*uy,-74,74);}
    const off=Math.abs(lat)>56;pace=lerp(pace,brake?.37:off?.56:boost>0?1.8:driftHold?1.03:1.26,Math.min(1,dt*(off?6:2.1)));boost=Math.max(0,boost-dt);angle+=pace*dt;
    latV+=(desired-lat)*dt*(driftHold?4.7:8.7);latV*=Math.pow(driftHold?.22:.06,dt);lat=clamp(lat+latV*dt,-80,80);
    if(driftHold&&Math.abs(latV)>18&&!off){charge=Math.min(1,charge+dt*.19);combo+=dt;const p=point(angle,lat);if(!skids.length||dist(p.x,p.y,skids[0].x,skids[0].y)>6)skids.unshift({...p,age:1.5});if(skids.length>120)skids.pop();}else combo=Math.max(0,combo-dt*1.6);
    for(const s of skids)s.age-=dt;skids=skids.filter(s=>s.age>0);
    const absolute=gates[checkpoint]+(lap-1)*TAU;
    if(angle>=absolute){
      const inGate=Math.abs(lat)<48;score+=inGate?Math.round(100+combo*28):30;api.score(score);const p=point(absolute);api.fx(p.x,p.y,inGate?gold:pink,16);api.sound(inGate?'score':'tap');
      checkpoint++;if(checkpoint===gates.length){checkpoint=0;if(lap===3){done=true;api.end(true,'Три кола за '+time.toFixed(2)+' с.');return;}lap++;api.level(lap);}
    }
  },draw(c){
    bg(c,'#071829','#1c193e');stars(c,t*6);for(let y=90;y<520;y+=28)line(c,0,y,W,y,'#b7acff0b');
    trackLine(c,0,'#020a16',126);trackLine(c,0,'#734bec',115);trackLine(c,0,'#1c2b43',103);trackLine(c,0,'#253552',84);
    c.save();c.setLineDash([9,16]);trackLine(c,0,'#aeb9d455',2);c.restore();
    for(let g=0;g<gates.length;g++){const p=point(gates[g],-48),q=point(gates[g],48);line(c,p.x,p.y,q.x,q.y,g===checkpoint?'#ffcd72':g<checkpoint?'#78f6ca92':'#86e7ff31',g===checkpoint?6:3);}
    for(let i=1;i<skids.length;i++){const a=skids[i-1],b=skids[i];if(dist(a.x,a.y,b.x,b.y)<20)line(c,a.x,a.y,b.x,b.y,'rgba(250,123,199,'+(a.age/5)+')',3);}
    const p=point(angle,lat),q=point(angle+.02,lat);const heading=Math.atan2(q.y-p.y,q.x-p.x)+clamp(latV*.012,-.5,.5);
    if(boost>0)glow(c,blue,14,()=>line(c,p.x-Math.cos(heading)*70,p.y-Math.sin(heading)*70,p.x,p.y,blue,4));car(c,p,heading,blue);
    pill(c,'КОЛО '+lap+'/3',24,13,blue);pill(c,time.toFixed(2)+' C',126,13,gold);label(c,'CHECKPOINT '+(checkpoint+1)+'/5',872,26,13,gold,'right','800');
    label(c,'NEON',450,252,46,'#b6c8ff','center','900');label(c,'DRIFT CLUB',450,299,27,blue,'center','900');label(c,combo>.25?'ДРИФТ × '+(1+combo).toFixed(1):'Тримай дрифт, щоб зарядити турбо',450,331,12,'#bac9e9','center');
    box(c,351,358,198,9,'#0a1024',5);box(c,351,358,198*charge,9,charge>.43?blue:'#7b5ce5',5);
  }};
}

function orbit(api){
  const aqua='#63e9ff',pink='#ff75ce',gold='#ffd779';let t=0,x=450,y=445,hp=4,wave=1,score=0,shots=[],hostile=[],foes=[],loot=[],timer=.7,cool=0,inv=0,power=0,bossSent=false,done=false,combo=0;
  function spawn(kind){let boss=kind==='boss';const enemy={x:boss?450:rnd(85,815),y:-46,a:rnd(0,TAU),v:boss?38:kind==='tank'?59:105+wave*11,hp:boss?24+wave*9:kind==='tank'?4:2,kind,cool:rnd(.8,2)};enemy.max=enemy.hp;foes.push(enemy);}
  function hit(){if(inv>0||done)return;hp--;combo=0;inv=1.15;api.fx(x,y,pink,24);api.sound('hit');if(!hp){done=true;api.end(false,'Корабель втрачено на хвилі '+wave+'.');}}
  return {update(dt,i){
    if(done)return;t+=dt;inv=Math.max(0,inv-dt);cool-=dt;power=Math.max(0,power-dt);
    if(i.pointer.active&&i.pointer.down){x=lerp(x,i.pointer.x,Math.min(1,dt*14));y=lerp(y,i.pointer.y,Math.min(1,dt*14));}
    else{const dx=Number(i.down('right'))-Number(i.down('left')),dy=Number(i.down('down'))-Number(i.down('up')),d=Math.hypot(dx,dy)||1;x+=dx*390*dt/d;y+=dy*390*dt/d;}
    x=clamp(x,30,W-30);y=clamp(y,87,H-30);
    if(i.tap('alt')&&combo>=8){combo-=8;power=4;api.sound('power');api.fx(x,y,aqua,30);}
    if(cool<=0){const spread=power>0||i.down('action');cool=spread?.105:.16;shots.push({x,y:y-17,dx:0});if(spread)shots.push({x:x-10,y:y-11,dx:-70},{x:x+10,y:y-11,dx:70});}
    timer-=dt;if(timer<=0&&!bossSent){timer=Math.max(.31,.86-wave*.11);if(t>wave*13) {spawn('boss');bossSent=true;}else{spawn(Math.random()<.30?'tank':'dart');if(wave===3&&Math.random()<.5)spawn('dart');}}
    for(const e of foes){e.a+=dt*(e.kind==='boss'?1.1:2.6);if(e.kind==='boss'){e.y=Math.min(e.y+e.v*dt,125);e.x=450+Math.sin(e.a)*268;}else{e.y+=e.v*dt;e.x=clamp(e.x+Math.sin(e.a)*42*dt,26,874);}
      e.cool-=dt;if(e.cool<0&&e.y>32){e.cool=e.kind==='boss'?.70:Math.max(.7,1.9-wave*.19);const ang=Math.atan2(y-e.y,x-e.x);
        for(const shift of e.kind==='boss'?[-.26,0,.26]:[0])hostile.push({x:e.x,y:e.y+18,vx:Math.cos(ang+shift)*(191+wave*15),vy:Math.sin(ang+shift)*(191+wave*15),big:e.kind==='boss'});}
      if(dist(x,y,e.x,e.y)<(e.kind==='boss'?60:29)){hit();if(e.kind!=='boss')e.hp=0;}
    }
    for(const s of shots){s.x+=s.dx*dt;s.y-=594*dt;for(const e of foes){if(e.hp>0&&dist(s.x,s.y,e.x,e.y)<(e.kind==='boss'?42:e.kind==='tank'?24:17)){e.hp--;s.y=-50;
        if(!e.hp){const boss=e.kind==='boss';combo++;score+=boss?550:70+combo*4;api.score(score);api.fx(e.x,e.y,boss?gold:pink,boss?35:18);api.sound('hit');if(!boss&&Math.random()<.28)loot.push({x:e.x,y:e.y});
          if(boss){hostile=[];if(wave===3){done=true;api.end(true,'Флот відступив. Орбіта в безпеці!');return;}wave++;api.level(wave);bossSent=false;t=(wave-1)*13;timer=1.2;hp=Math.min(4,hp+1);}}
        break;}}
    }
    shots=shots.filter(s=>s.y>-20);foes=foes.filter(e=>e.hp>0&&e.y<H+70);for(const q of hostile){q.x+=q.vx*dt;q.y+=q.vy*dt;if(dist(x,y,q.x,q.y)<(q.big?21:15)){q.x=-80;hit();}}
    hostile=hostile.filter(q=>q.x>-30&&q.x<W+30&&q.y>-35&&q.y<H+35);
    for(const k of loot){k.y+=85*dt;if(dist(k.x,k.y,x,y)<25){k.y=600;power=3.5;score+=45;api.score(score);api.sound('power');api.fx(x,y,gold,13);}}loot=loot.filter(k=>k.y<575);
  },draw(c){
    bg(c,'#050a22','#221036');stars(c,t*43);const planet=c.createRadialGradient(170,304,18,170,304,166);planet.addColorStop(0,'#5e46a941');planet.addColorStop(1,'#7563da00');ball(c,170,304,166,planet);
    for(const s of shots)glow(c,aqua,8,()=>line(c,s.x,s.y+8,s.x,s.y-7,aqua,3));
    for(const q of hostile)glow(c,pink,9,()=>{ball(c,q.x,q.y,q.big?6:4,pink);ball(c,q.x,q.y,2,'#fff0f8');});
    for(const e of foes){const boss=e.kind==='boss';ship(c,e.x,e.y,boss?gold:pink,Math.PI,boss?2.45:e.kind==='tank'?1.2:.81);if(boss){box(c,e.x-70,e.y-66,140,7,'#291737',4);box(c,e.x-70,e.y-66,140*e.hp/e.max,7,gold,4);label(c,'КОМАНДИР',e.x,e.y-79,10,'#ffe5ac','center','800');}}
    for(const k of loot){glow(c,gold,14,()=>ball(c,k.x,k.y,11,gold));label(c,'✦',k.x,k.y,16,'#3b2138','center','900');}
    if(!inv||Math.floor(inv*14)%2===0)ship(c,x,y,power>0?gold:aqua,0,1.04);
    box(c,16,10,868,42,'#0a1025ba',19);pill(c,'ХВИЛЯ '+wave+'/3',25,17,aqua);
    for(let j=0;j<4;j++)ball(c,647+j*23,31,6,j<hp?pink:'#46506c');
    label(c,combo>=8?'ІМПУЛЬС ГОТОВИЙ':'ІМПУЛЬС '+combo+'/8',859,31,11,combo>=8?gold:'#a9b5cf','right','800');if(power>0)label(c,'ПОТРІЙНИЙ ВОГОНЬ',W/2,31,13,gold,'center','850');
  }};
}

function prism(api){
  const cyan='#6cf5ed',gold='#ffd07e',colors=['#fa75cb','#c885ff','#81a5ff','#59daf8','#6cf5ed','#f9d775'];let t=0,px=450,prior=450,round=1,lives=3,score=0,charge=0,fury=0,width=110,balls=[],bricks=[],items=[],trail=[],done=false;
  function level(){balls=[{x:px,y:456,vx:0,vy:0,held:true}];items=[];bricks=[];const rows=4+round;
    for(let row=0;row<rows;row++)for(let j=0;j<11;j++){if(round===2&&((row===0||row===rows-1)&&(j<2||j>8)||j===5&&row%2===0))continue;if(round===3&&row%2===1&&(j===0||j===10))continue;
      bricks.push({x:62+j*71,y:76+row*32,w:63,h:25,hp:(row<round-1&&j%2===0)?2:1,co:colors[row%colors.length],kind:(j+row*2+round)%11===0?'split':(j+row*3)%13===0?'wide':null});
    }
  }
  level();
  return {update(dt,i){
    if(done)return;t+=dt;prior=px;if(i.pointer.active&&i.pointer.down)px=lerp(px,i.pointer.x,Math.min(1,dt*22));
    else px+=(Number(i.down('right'))-Number(i.down('left')))*545*dt;
    width=lerp(width,110,dt*.15);px=clamp(px,width/2+17,W-width/2-17);fury=Math.max(0,fury-dt);
    if(i.tap('alt')&&charge>=1){charge=0;fury=4;api.sound('power');api.fx(px,473,gold,24);}
    const release=i.tap('action')||i.pointer.tapped;if(release)for(const b of balls)if(b.held){b.held=false;b.vy=-334;b.vx=px>450?-190:190;api.sound('tap');}
    for(const b of balls){if(b.held){b.x=px;b.y=457;continue;}
      if(balls[0]===b){trail.unshift({x:b.x,y:b.y});if(trail.length>13)trail.pop();}
      const oy=b.y,ox=b.x;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<27||b.x>W-27){b.x=clamp(b.x,27,W-27);b.vx*=-1;}
      if(b.y<53){b.y=53;b.vy=Math.abs(b.vy);}
      if(b.vy>0&&oy<=466&&b.y>=466&&Math.abs(b.x-px)<width/2+7){b.y=465;const speed=Math.min(735,Math.hypot(b.vx,b.vy)*1.025),angle=clamp((b.x-px)/(width/2)*1.05+clamp((px-prior)*.008,-.13,.13),-1.11,1.11);
        b.vx=speed*Math.sin(angle);b.vy=-speed*Math.cos(angle);api.sound('tap');api.fx(b.x,b.y,cyan,8);}
      for(const q of bricks){if(q.hp<=0||b.x<q.x-7||b.x>q.x+q.w+7||b.y<q.y-7||b.y>q.y+q.h+7)continue;
        if(fury<=0){
          if(ox<q.x-5||ox>q.x+q.w+5){b.x=ox<q.x?q.x-7.2:q.x+q.w+7.2;b.vx*=-1;}
          else{b.y=oy<q.y+q.h/2?q.y-7.2:q.y+q.h+7.2;b.vy*=-1;}
          q.hp--;
        }else q.hp=0;
        if(!q.hp){score+=25+round*10;charge=Math.min(1,charge+.115);api.score(score);api.fx(q.x+q.w/2,q.y+q.h/2,q.co,12);if(q.kind)items.push({x:q.x+q.w/2,y:q.y+12,kind:q.kind});}api.sound('hit');break;
      }
    }
    balls=balls.filter(b=>b.y<H+18);
    for(const k of items){k.y+=110*dt;if(k.y>459&&k.y<489&&Math.abs(k.x-px)<width/2+12){k.y=600;if(k.kind==='wide')width=188;else if(balls.length<4)balls.push({x:px,y:456,vx:rnd(-240,240),vy:-375,held:false});api.fx(px,474,gold,15);api.sound('power');}}
    items=items.filter(k=>k.y<560);
    if(bricks.every(b=>b.hp<=0)){if(round===3){done=true;api.end(true,'Усі три призми розбито.');return;}round++;api.level(round);trail=[];level();return;}
    if(!balls.length){lives--;if(!lives){done=true;api.end(false,'Куль більше немає.');return;}balls=[{x:px,y:457,vx:0,vy:0,held:true}];trail=[];api.sound('miss');}
  },draw(c){
    bg(c,'#190b30','#0a203c');stars(c,t*11);c.strokeStyle='#c2aaff44';c.lineWidth=2;R(c,18,43,864,464,19);c.stroke();
    pill(c,'ПРИЗМА '+round+'/3',20,8,cyan);label(c,'КУЛІ  '+lives,875,22,13,'#ffc6ea','right','800');
    for(const q of bricks)if(q.hp>0){const g=c.createLinearGradient(q.x,q.y,q.x+q.w,q.y+q.h);g.addColorStop(0,q.co);g.addColorStop(1,q.co+'64');box(c,q.x,q.y,q.w,q.h,g,5);line(c,q.x+6,q.y+5,q.x+q.w-6,q.y+5,'#fff8',1.5);if(q.hp>1)box(c,q.x+5,q.y+9,q.w-10,3,'#15152b66',2);if(q.kind)label(c,q.kind==='split'?'✦':'↔',q.x+q.w/2,q.y+15,13,'#1b1638','center','900');}
    for(let j=trail.length-1;j>=0;j--)ball(c,trail[j].x,trail[j].y,Math.max(1,7-j*.34),'rgba(119,240,240,'+(.34-j*.023)+')');
    glow(c,cyan,15,()=>box(c,px-width/2,468,width,13,cyan,7));box(c,px-width/2+8,469,width-16,3,'#eaffff',2);
    for(const b of balls)glow(c,fury>0?gold:cyan,18,()=>ball(c,b.x,b.y,8,fury>0?gold:'#f4ffff'));
    for(const k of items){glow(c,gold,8,()=>ball(c,k.x,k.y,11,gold));label(c,k.kind==='split'?'✦':'↔',k.x,k.y,13,'#3b2148','center','900');}
    if(balls.some(b=>b.held))label(c,'Натисни «Пуск» або торкнися поля',450,417,15,'#e9ecff','center','800');
    box(c,332,518,236,10,'#091129',5);box(c,332,518,charge*236,10,charge>=1?gold:'#ac84ff',5);label(c,fury>0?'ПРОБІЙ АКТИВНИЙ':charge>=1?'ПРОБІЙ ГОТОВИЙ':'ЗАРЯД ПРОБОЮ',450,503,9,'#bfc4ef','center','800');
  }};
}

function runner(api){
  const cyan='#76f4ff',gold='#ffd278',pink='#ff789f';let t=0,raw=0,lane=1,slide=1,jump=0,cool=0,distRun=0,hp=3,combo=0,best=0,score=0,stage=1,spawn=.45,inv=0,items=[],done=false,lastLane=1;
  function project(l,z){const p=z*z;return {x:450+(l-1)*(21+201*p),y:135+361*p,s:.14+.96*p};}
  function seed(){const safe=(lastLane+(Math.random()<.54?1:2))%3;lastLane=safe;const open=(safe+1)%3;items.push({l:safe,z:0,kind:'gem'});if(stage>1&&Math.random()<.6)items.push({l:open,z:0,kind:'gate'});items.push({l:(safe+2)%3,z:0,kind:Math.random()<.58?'wall':'gate'});}
  return {update(dt,i){
    if(done)return;
    const runSpeed=.24+stage*.047+(i.down('down')?-.065:0);t+=dt;raw+=dt*runSpeed*286;inv=Math.max(0,inv-dt);const d=Math.floor(raw);
    if(d!==distRun){score+=d-distRun;distRun=d;api.score(score);}
    const ns=Math.min(3,1+Math.floor(distRun/450));if(stage!==ns){stage=ns;api.level(stage);api.sound('power');}
    if(distRun>=1350){done=true;api.end(true,'Фініш! Найкраща серія: '+best+'.');return;}
    if(i.tap('left'))lane=Math.max(0,lane-1);if(i.tap('right'))lane=Math.min(2,lane+1);
    if(i.pointer.tapped){const v=i.pointer.x;if(i.pointer.y<325&&Math.abs(v-450)<145){if(jump<=0)jump=.72;}else lane=clamp(Math.round((v-450)/210)+1,0,2);}
    if((i.tap('action')||i.tap('up'))&&jump<=0){jump=.72;api.sound('tap');}
    jump=Math.max(0,jump-dt);cool=Math.max(0,cool-dt);slide=lerp(slide,lane,Math.min(1,dt*18));
    spawn-=dt;if(spawn<0){seed();spawn=Math.max(.46,1.21-stage*.15);}
    for(const q of items){const old=q.z;q.z+=runSpeed*dt;if(old<.91&&q.z>=.91&&q.l===lane){
      if(q.kind==='gem'){score+=70+combo*9;combo++;best=Math.max(best,combo);api.score(score);api.fx(project(lane,.93).x,448,gold,15);api.sound('score');q.z=2;}
      else if((q.kind==='wall'||jump<=.07||jump>.65)&&inv<=0){hp--;combo=0;inv=1.05;api.fx(project(lane,.93).x,448,pink,20);api.sound('hit');if(!hp){done=true;api.end(false,'До фінішу залишилося '+(1350-distRun)+' м.');return;}}
      else if(q.kind==='gate'&&jump>.07&&jump<=.65){score+=45;api.score(score);api.fx(project(lane,.93).x,448,cyan,10);}
    }}
    items=items.filter(q=>q.z<1.17);
  },draw(c){
    bg(c,'#100d32','#33153d');stars(c,t*5);const sun=c.createLinearGradient(0,82,0,214);sun.addColorStop(0,'#ffb96a');sun.addColorStop(1,'#ff628c');ball(c,450,143,57,sun);
    for(let j=0;j<30;j++){const x=j*33-10,h=22+(j*73%77);box(c,x,216-h,23,h,'#151436',2);for(let n=0;n<3;n++)box(c,x+5,218-h+n*10,3,4,j%3===0?'#fed27480':'#c47ce775',1);}
    const path=(p,q,r,s,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.lineTo(r.x,r.y);c.lineTo(s.x,s.y);c.closePath();c.fill();};
    path(project(-.54,0),project(2.54,0),project(2.54,1.11),project(-.54,1.11),'#151c3c');
    for(let l=-.5;l<2.6;l+=1){const a=project(l,0),b=project(l,1.11);line(c,a.x,a.y,b.x,b.y,l<0||l>2?'#f689e5d0':'#b19bfe68',2);}
    for(let j=0;j<14;j++){const z=((j/14+t*(.24+stage*.047))%1.1);const a=project(-.52,z),b=project(2.52,z);line(c,a.x,a.y,b.x,b.y,'rgba(108,158,240,'+(z*.25)+')',1+z);}
    for(const q of [...items].sort((a,b)=>a.z-b.z)){const p=project(q.l,q.z),s=p.s;c.save();c.translate(p.x,p.y);c.scale(s,s);
      if(q.kind==='gem'){glow(c,gold,17,()=>{c.fillStyle=gold;c.beginPath();c.moveTo(0,-29);c.lineTo(13,-11);c.lineTo(0,5);c.lineTo(-13,-11);c.closePath();c.fill();});line(c,0,-28,0,3,'#fff4cf',2);}
      else{const col=q.kind==='wall'?pink:'#ffb668';glow(c,col,12,()=>box(c,-39,q.kind==='wall'?-54:-19,78,q.kind==='wall'?60:24,col,6));box(c,-33,q.kind==='wall'?-46:-15,66,q.kind==='wall'?45:15,'#291c40',4);for(let j=-27;j<30;j+=18)line(c,j,-3,j+11,-16,col,3);if(q.kind==='wall')label(c,'×',0,-32,23,col,'center','900');}
      c.restore();}
    const p=project(slide,.96),jh=jump>0?Math.sin((.72-jump)/.72*Math.PI)*88:0;
    c.save();c.fillStyle='#06132eba';c.beginPath();c.ellipse(p.x,p.y+9,27-jh*.12,9-jh*.038,0,0,TAU);c.fill();c.restore();
    if(!inv||Math.floor(inv*14)%2===0){const a=t*24,cx=p.x,cy=p.y-jh;glow(c,cyan,11,()=>{line(c,cx-7,cy-11,cx-11+Math.sin(a)*9,cy+4,cyan,6);line(c,cx+7,cy-11,cx+11-Math.sin(a)*9,cy+4,cyan,6);box(c,cx-13,cy-37,26,29,cyan,8);ball(c,cx,cy-45,11,cyan);box(c,cx-9,cy-48,18,6,'#081b38',3);});line(c,cx-19,cy-25,cx-28,cy-18,'#c7ffff',5);line(c,cx+19,cy-25,cx+28,cy-18,'#c7ffff',5);}
    pill(c,distRun+' / 1350 М',22,12,cyan);pill(c,'СЕРІЯ ×'+combo,155,12,gold);for(let j=0;j<3;j++)label(c,'♥',829+j*22,27,19,j<hp?pink:'#51425f','center','900');
    label(c,'СЕКТОР '+stage+'/3',450,27,13,'#dfe8ff','center','800');
  }};
}

export const originals=[
  {id:'pong',title:'Neon Pong',genre:'Спорт',tag:'Ліга',description:'Три суперники, довгі ралі й турборежим. Виграй фінал Neon League.',accent:'#63efff',controls:[['up','↑'],['down','↓'],['action','Турбо']],create:pong},
  {id:'drift',title:'Neon Drift',genre:'Перегони',tag:'На час',description:'Три кола, контрольні ворота й турбо, яке заряджається дрифтом.',accent:'#f98bd7',controls:[['left','←'],['right','→'],['down','Гальмо'],['alt','Дрифт'],['action','Турбо']],create:drift},
  {id:'orbit',title:'Orbit Siege',genre:'Космос',tag:'Боси',description:'Прорвися крізь три атаки флоту. Збирай поліпшення й бий командирів.',accent:'#8eaaff',controls:[['left','←'],['right','→'],['up','↑'],['down','↓'],['alt','Імпульс']],create:orbit},
  {id:'breaker',title:'Prism Break',genre:'Аркада',tag:'Комбо',description:'Три мозаїки, багатокуля, широка ракетка й потужний пробій.',accent:'#a793ff',controls:[['left','←'],['right','→'],['action','Пуск'],['alt','Пробій']],create:prism},
  {id:'runner',title:'Pulse Runner',genre:'Ранер',tag:'На реакцію',description:'Біжи через три сектори, перестрибуй бар’єри й збирай кристали в серії.',accent:'#ffd278',controls:[['left','←'],['right','→'],['action','Стрибок'],['down','Гальмо']],create:runner}
];
