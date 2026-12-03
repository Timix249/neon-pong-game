const W=900,H=540;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const p=(input)=>input.pointer||{};
function rect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function dot(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke();}}
function line(c,a,b,color,width=2){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function poly(c,points,fill,stroke){c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(pt=>c.lineTo(...pt));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function txt(c,s,x,y,color="#eef5ff",size=18,align="left",weight=700){c.fillStyle=color;c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillText(s,x,y);}
function sky(c,top,bottom,center="#44366b",motion=0){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,H);const glow=c.createRadialGradient(690,135,0,690,135,285);glow.addColorStop(0,center);glow.addColorStop(1,"transparent");c.fillStyle=glow;c.fillRect(0,0,W,420);
for(let i=0;i<55;i++){const x=((i*137.5-motion*(i%3+1)*.12)%W+W)%W;const y=53+(i*69.7)%325;dot(c,x,y,i%6===0?1.8:1,i%4===0?"#9acdfb78":"#edf6ff6a");}}
function badge(c,s,x,y,accent="#82c7ff"){rect(c,x,y,173,35,10,"#0a1429cf",accent+"66");txt(c,s,x+12,y+18,accent,16);}
function hint(c,s){rect(c,203,482,494,35,10,"#07101bbd","#ffffff29");txt(c,s,450,500,"#dbe9ff",16,"center",550);}
function event(api,x,y,color,sound="collect",n=12){api.fx(x,y,color,n);api.sound(sound);}
function shake(c,t){return Math.sin(t*82)*Math.min(t,0.2)*24;}

function flight(api){
  let y=255, vy=0, time=0, offset=0, next=0.1, count=0, combo=0, total=0, hull=3, ward=0, pulse=0, run=false, gates=[];
  const birdX=180;
  function city(c,floor,amp,color,speed){c.fillStyle=color;for(let i=-1;i<17;i++){const id=i+Math.floor(offset*speed/68), x=i*68-offset*speed%68, h=32+(Math.abs(id*43)%amp);c.fillRect(x,floor-h,64,h+H-floor);c.fillStyle="#c38cf239";for(let j=0;j<3;j++)for(let win=0;win<h-15;win+=21)c.fillRect(x+10+j*17,floor-h+10+win,5,7);c.fillStyle=color;}}
  return {
    update(dt,input){
      time+=dt;ward=Math.max(0,ward-dt);pulse=Math.max(0,pulse-dt);
      if(input.tap("action")||input.tap("up")||p(input).tapped){run=true;vy=-260;event(api,birdX-12,y,"#6defff","jump",5);}
      if(!run)return;
      const speed=195+count*9;offset+=dt*speed;vy+=750*dt;y+=vy*dt;
      next-=dt;
      if(next<=0 && count+gates.filter(g=>!g.passed).length<12){
        const center=rand(170,365), gap=Math.max(150,205-count*4);
        gates.push({x:W+45,center,gap,grab:false,passed:false,hit:false});next=1.68;
      }
      for(const gate of gates){
        gate.x-=speed*dt;
        if(!gate.grab && Math.hypot(gate.x+38-birdX,gate.center-y)<29){gate.grab=true;combo++;total+=combo>=3?180:125;api.score(total);event(api,birdX,y,"#ffdf82");}
        if(!gate.passed&&gate.x+75<birdX-18){gate.passed=true;count++;total+=75;api.score(total);api.level(1+Math.floor(count/4));if(count===12)api.end(true,"Усі 12 дахів позаду. Доставка виконана!");}
        if(!gate.hit&&gate.x<birdX+18&&gate.x+78>birdX-18&&Math.abs(y-gate.center)>gate.gap/2-17){
          gate.hit=true;
          if(!ward){hull--;combo=0;ward=1.25;pulse=.22;event(api,birdX,y,"#ff739e","hit");if(!hull){api.end(false,"Дрон потребує ремонту. Спробуй ще раз.");return;}y=gate.center;vy=-115;}
        }
      }
      gates=gates.filter(g=>g.x>-90);
      if(y<34||y>476){y=clamp(y,42,465);vy=y<100?125:-225;if(!ward){hull--;combo=0;ward=1.25;pulse=.22;event(api,birdX,y,"#ff739e","hit");if(!hull)api.end(false,"Дрон потребує ремонту. Спробуй ще раз.");}}
    },
    draw(c){
      sky(c,"#080f2b","#3f1e58","#ffc08b2d",offset);dot(c,700,140,51,"#ffc6948f");city(c,488,145,"#211a42",.32);city(c,520,115,"#101a37",.62);
      for(const g of gates){
        const top=g.center-g.gap/2, bottom=g.center+g.gap/2;
        for(const [a,b] of [[0,top],[bottom,496]]){rect(c,g.x,a,78,b-a,7,"#232e56","#766fe4");for(let iy=a+16;iy<b-10;iy+=23){c.fillStyle="#a5a9ff50";c.fillRect(g.x+13,iy,12,8);c.fillRect(g.x+45,iy,18,8);}}
        if(!g.grab){const gy=g.center+Math.sin(time*6)*4;dot(c,g.x+38,gy,17,"#ffda662b");rect(c,g.x+28,gy-8,20,16,3,"#ffda86","#fff1a7");line(c,{x:g.x+29,y:gy-6},{x:g.x+47,y:gy+6},"#aa708a",2);line(c,{x:g.x+47,y:gy-6},{x:g.x+29,y:gy+6},"#aa708a",2);}
      }
      c.save();c.translate(birdX+shake(c,pulse),y);c.rotate(clamp(vy*.001,-.34,.5));if(!ward||Math.floor(time*15)%2===0){dot(c,0,0,34,"#87e8ff19");for(const i of [-1,1]){line(c,{x:i*6,y:0},{x:i*24,y:-8},"#85e8ff",5);line(c,{x:i*32,y:-10},{x:i*15,y:-10},"#b7ffff",2);dot(c,i*24,-8,4,"#fff");}rect(c,-17,-10,34,22,6,"#85e8ff","#e7ffff");rect(c,-11,-6,20,9,3,"#193a68");dot(c,9,8,2,"#f37eb2");rect(c,-8,12,16,9,2,"#ffc680");}c.restore();
      badge(c,"ДАХИ "+count+" / 12",18,16,"#8beaff");badge(c,"КОРПУС "+hull+" / 3",709,16,"#ffc785");
      if(!run)hint(c,"Торкнись поля або натисни «Зліт», щоб набрати висоту");
    }
  };
}

function festival(api){
  let t=0,next=.3,points=0,chain=0,lives=3,selected=4,hitFlash=0,scoreHits=0,lanterns=[],uid=0;
  const colors=["#ffb068","#f591d2","#8deadf"];
  const cells=Array.from({length:9},(_,i)=>({x:210+(i%3)*240,y:168+Math.floor(i/3)*130}));
  function pick(point){let best=-1;let d=58;cells.forEach((v,i)=>{const a=dist(v,point);if(a<d){best=i;d=a;}});return best;}
  function pop(cell){
    const j=lanterns.findIndex(l=>l.cell===cell);const {x,y}=cells[cell]||{x:450,y:280};
    if(j<0){chain=0;hitFlash=.2;event(api,x,y,"#a0b7df","hit",4);return;}
    const L=lanterns.splice(j,1)[0];
    if(L.decoy){lives--;chain=0;hitFlash=.24;event(api,x,y,"#7082a5","hit",8);if(lives<1)api.end(false,"Хмарки загасили святкові ліхтарики.");return;}
    chain++;scoreHits++;points+=100+Math.min(chain-1,12)*20;api.score(points);api.level(1+Math.floor(scoreHits/6));event(api,x,y,L.color);
    if(scoreHits>=24)api.end(true,"Усі святкові вогні запалено!");
  }
  return {
    update(dt,input){
      t+=dt;next-=dt;hitFlash=Math.max(0,hitFlash-dt);
      if(input.tap("left"))selected=(selected+8)%9;
      if(input.tap("right"))selected=(selected+1)%9;
      if(input.tap("up"))selected=(selected+6)%9;
      if(input.tap("down"))selected=(selected+3)%9;
      if(next<=0){const free=cells.map((_,i)=>i).filter(i=>!lanterns.some(L=>L.cell===i));if(free.length){uid++;lanterns.push({cell:free[Math.floor(Math.random()*free.length)],born:t,span:Math.max(.92,2.1-scoreHits*.041),decoy:scoreHits>6&&uid%5===0,color:colors[uid%3]});}next=Math.max(.42,.91-scoreHits*.019);}
      if(p(input).tapped){const j=pick(p(input));if(j>=0){selected=j;pop(j);}}
      else if(input.tap("action"))pop(selected);
      lanterns=lanterns.filter(L=>{const keep=t-L.born<L.span;if(!keep&&!L.decoy)chain=0;return keep;});
      if(t>=55)api.end(false,"Час вийшов. Спробуй зібрати 24 ліхтарики.");
    },
    draw(c){
      sky(c,"#160d2b","#4d264d","#f0a89335");poly(c,[[0,120],[165,175],[296,196],[447,203],[634,175],[900,100],[900,0],[0,0]],"#27143ca6");
      c.strokeStyle="#faced858";c.beginPath();c.moveTo(0,91);c.quadraticCurveTo(450,263,900,77);c.stroke();
      for(let j=0;j<cells.length;j++){const {x,y}=cells[j];dot(c,x,y,49,j===selected?"#e9b5ff19":"#17143952",j===selected?"#ffdb987c":"#f3c7ff28");}
      lanterns.forEach(L=>{const {x,y}=cells[L.cell],age=t-L.born,dy=Math.sin(t*3+L.cell)*5,R=40;const color=L.decoy?"#97a5bc":L.color;
        if(!L.decoy){dot(c,x,y+dy,R+6,color+"22");rect(c,x-27,y-30+dy,54,60,21,color,"#fff5c3");for(let i=-1;i<=1;i++)line(c,{x:x+i*12,y:y-26+dy},{x:x+i*12,y:y+25+dy},"#4a1f5430",2);rect(c,x-17,y-34+dy,34,7,3,"#fff3c6");rect(c,x-17,y+27+dy,34,6,3,"#fff3c6");line(c,{x,y:y+33+dy},{x,y:y+44+dy},"#ffe4b2",3);txt(c,"✦",x,y+dy,"#63335c",25,"center");}
        else {for(const [dx,dy0,r] of [[-19,4,17],[16,5,19],[2,-9,24]])dot(c,x+dx,y+dy+dy0,r,"#7584a4");txt(c,"×",x,y+dy+3,"#efe9ff",29,"center");}
        c.beginPath();c.arc(x,y+dy,46,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-age/L.span));c.strokeStyle=color;c.lineWidth=4;c.stroke();
      });
      if(hitFlash){c.fillStyle="#ff849019";c.fillRect(0,0,W,H);}
      badge(c,"ВОГНІ "+scoreHits+" / 24",18,16,"#ffdc9b");badge(c,"ЧАС "+Math.max(0,Math.ceil(55-t))+" С",364,16,"#f3b4f7");badge(c,"ЖИТТЯ "+lives+" • ×"+chain,709,16,"#9bf9e8");
      hint(c,"Обирай ліхтарики. Не чіпай сірі хмарки!");
    }
  };
}

function vault(api){
  const accents=["#f8b776","#ff87c9","#6fe5e5","#9ee49f","#a9a0ff","#f6ed92","#7abafe","#ff9c99"];
  const symbols=["✦","☾","◆","♬","☀","☁","♜","✿"];
  let stage=0,deck=[],first=-1,second=-1,selection=0,delay=0,time=0,total=0,moves=0,matches=0;
  function boot(){
    const n=[4,6,8][stage];deck=Array.from({length:n*2},(_,i)=>({symbol:i%n,done:false}));for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    first=second=-1;selection=0;delay=0;time=0;moves=0;matches=0;api.level(stage+1);
  }
  function box(i){const rows=deck.length/4,h=rows===4?86:104,top=rows===2?151:rows===3?112:91;return {x:146+(i%4)*156,y:top+Math.floor(i/4)*(h+12),w:139,h};}
  function reveal(j){
    if(j<0||j>=deck.length||deck[j].done||j===first||delay)return;
    if(first<0){first=j;event(api,box(j).x+70,box(j).y+32,accents[deck[j].symbol],"click",3);return;}
    moves++;second=j;const same=deck[first].symbol===deck[second].symbol;
    if(same){deck[first].done=deck[second].done=true;matches++;total+=Math.max(100,280-moves*9);api.score(total);const b=box(j);event(api,b.x+70,b.y+44,accents[deck[j].symbol]);first=second=-1;
      if(matches===deck.length/2){if(stage===2)api.end(true,"Сховище відкрито. Усі три коди розгадано!");else delay=-1.05;}}
    else{delay=.72;api.sound("hit");}
  }
  boot();
  return {
    update(dt,input){
      time+=dt;
      if(delay<0){delay+=dt;if(delay>=0){stage++;boot();}return;}
      if(delay>0){delay=Math.max(0,delay-dt);if(!delay)first=second=-1;}
      if(input.tap("left"))selection=(selection-1+deck.length)%deck.length;
      if(input.tap("right"))selection=(selection+1)%deck.length;
      if(input.tap("up"))selection=(selection-4+deck.length)%deck.length;
      if(input.tap("down"))selection=(selection+4)%deck.length;
      if(p(input).tapped){const j=deck.findIndex((_,i)=>{const b=box(i);return p(input).x>=b.x&&p(input).x<=b.x+b.w&&p(input).y>=b.y&&p(input).y<=b.y+b.h;});if(j>=0){selection=j;reveal(j);}}
      else if(input.tap("action"))reveal(selection);
    },
    draw(c){
      sky(c,"#11163c","#322453","#a381f241");for(let i=0;i<5;i++)c.strokeStyle="#8eabe320",c.strokeRect(130-i*20,78-i*8,640+i*40,399+i*16);
      deck.forEach((D,i)=>{const {x,y,w,h}=box(i), visible=D.done||i===first||i===second,accent=accents[D.symbol],selected=i===selection;
        rect(c,x,y,w,h,13,visible?accent+"23":"#1c2551",selected?"#fbe4a7":visible?accent:"#8799e666");
        if(visible){dot(c,x+w/2,y+h/2,31,accent+"28");txt(c,symbols[D.symbol],x+w/2,y+h/2,accent,44,"center");if(D.done)txt(c,"✓",x+w-14,y+16,"#b2ffc5",16,"right");}
        else{poly(c,[[x+w/2,y+13],[x+w/2+25,y+h/2],[x+w/2,y+h-13],[x+w/2-25,y+h/2]],"#252d60","#98a9de77");txt(c,"?",x+w/2,y+h/2,"#aebef6",30,"center");}
      });
      badge(c,"КОД "+(stage+1)+" / 3",18,16,"#c0afff");badge(c,"ПАРИ "+matches+" / "+deck.length/2,364,16,"#9af2ee");badge(c,"ХОДИ "+moves,709,16,"#ffcd9d");
      hint(c,delay<0?"Код розгадано! Відкриваємо наступний…":"Знайди дві однакові картки");
    }
  };
}

function lander(api){
  let stage=0,t=0,x=119,y=114,vx=0,vy=0,fuel=100,hull=3,flight=false,thrust=false,hold=0,score=0,flash=0;
  const pads=[{x:425,w:150},{x:605,w:119},{x:721,w:92}];
  function ground(px){
    const pad=pads[stage], left=pad.x-pad.w/2,right=pad.x+pad.w/2;
    if(px>=left-12&&px<=right+12)return 433;
    const edge=px<left?left-px:px-right;
    const mountain=(28+24*stage)*(1+Math.sin(px*.021+stage))+(15+9*stage)*(1+Math.sin(px*.059+stage*1.5));
    return 434-Math.min(1,edge/65)*mountain;
  }
  function reset(){
    flight=false;thrust=false;x=125;y=113;vx=0;vy=0;fuel=[100,93,85][stage];
  }
  return {
    update(dt,input){
      t+=dt;flash=Math.max(0,flash-dt);
      if(hold>0){hold=Math.max(0,hold-dt);if(!hold){stage++;api.level(stage+1);reset();}return;}
      const P=p(input), left=input.down("left"),right=input.down("right"),ignite=input.down("action")||input.down("up");
      if(input.tap("action")||input.tap("up")||left||right||P.tapped)flight=true;if(!flight)return;
      const direct=P.down&&P.y<462?clamp((P.x-x)/65,-1,1):0;const side=clamp(Number(right)-Number(left)+direct,-1,1);
      const oldF=fuel;
      thrust=(ignite||(P.down&&P.y<462))&&fuel>0;
      if(thrust)fuel=Math.max(0,fuel-dt*7.7);
      if(Math.abs(side)>.05&&fuel>0){vx+=side*119*dt;fuel=Math.max(0,fuel-dt*Math.abs(side)*1.8);}
      vx+=(stage===0?0:Math.sin(t*1.3)*(stage*13))*dt;vx*=Math.pow(.63,dt);
      vy+=(thrust?-123:68)*dt;vy=clamp(vy,-165,240);x+=vx*dt;y+=vy*dt;
      if(oldF>0&&fuel===0)api.sound("hit");
      if(x<27||x>873){x=clamp(x,27,873);vx*=-.4;}if(y<60){y=60;vy=Math.max(0,vy);}
      if(y+24>=ground(x)){
        const pad=pads[stage];if(Math.abs(x-pad.x)<pad.w/2-13&&Math.abs(vy)<73&&Math.abs(vx)<55){
          x=clamp(x,pad.x-pad.w/2+14,pad.x+pad.w/2-14);y=410;vx=vy=0;thrust=false;score+=550+Math.round(fuel*5);api.score(score);event(api,x,y+14,"#85f6d4","collect",24);
          if(stage===2)api.end(true,"Три м’які посадки. Екіпаж врятовано!");else hold=1.1;
        }else{hull--;flash=.32;event(api,x,y,"#ffa76a","hit",22);if(!hull){api.end(false,"Закінчилися запасні модулі.");return;}reset();}
      }
    },
    draw(c){
      sky(c,"#071522","#27344f","#a39fc439");dot(c,700,153,79,"#dfddff36");dot(c,680,138,61,"#f1dcffaa");for(const [dx,dy,r] of [[-19,-15,14],[18,10,9],[5,-39,6],[-37,18,8]])dot(c,680+dx,138+dy,r,"#b09bbc66");
      const pts=[];for(let i=0;i<=W;i+=5)pts.push([i,ground(i)]);pts.push([900,H],[0,H]);poly(c,pts,"#322f4c","#932db269");
      for(let i=0;i<42;i++){const px=(i*93.2)%W,py=ground(px)+12+(i*11)%76;dot(c,px,py,i%4+1,"#d4b8ff27");}
      const pad=pads[stage];rect(c,pad.x-pad.w/2,429,pad.w,12,4,"#57ffc9","#acffec");for(let i=0;i<3;i++)dot(c,pad.x+(i-1)*pad.w*.40,425,(i===1||Math.floor(t*4)%2)?3:2,"#bfffb1");txt(c,"LZ "+(stage+1),pad.x,456,"#a8f4dc",17,"center");
      c.save();c.translate(x+shake(c,flash),y);c.rotate(clamp(vx*.003,-.22,.22));if(thrust){const f=23+Math.sin(t*52)*9;poly(c,[[-14,12],[-5,12],[-10,14+f]],"#ffa86b");poly(c,[[5,12],[14,12],[10,14+f]],"#ffa86b");}
      for(const i of [-1,1]){line(c,{x:i*12,y:8},{x:i*21,y:21},"#c5caff",4);line(c,{x:i*14,y:21},{x:i*27,y:21},"#b1e3ff",3);}
      poly(c,[[-19,12],[-13,-10],[0,-19],[13,-10],[19,12]],"#97a3cb","#f3efff");rect(c,-9,-8,18,12,3,"#225775","#aff9ff");for(const i of [-1,1])dot(c,13*i,8,2,"#ffdb8d");c.restore();
      badge(c,"ПОСАДКА "+(stage+1)+" / 3",18,16,"#a7f2e7");badge(c,"ПАЛЬНЕ "+Math.ceil(fuel)+"%",364,16,"#ffc5a0");badge(c,"МОДУЛІ "+hull+" • "+Math.round(Math.abs(vy))+"↓",709,16,vy>73?"#ffa894":"#b9bdff");
      hint(c,hold?"Посадка успішна! Наступна зона…":flight?"Ціль: швидкість вниз до 73 і вбік до 55":"Утримуй «Тяга» або торкнись поля, щоб керувати тягою");
    }
  };
}

function golf(api){
  const courses=[
    {start:{x:147,y:283},hole:{x:756,y:262},par:3,rocks:[{x:445,y:259,w:47,h:125}],water:[{x:330,y:86,w:202,h:66}],sand:[{x:555,y:319,w:153,h:104}]},
    {start:{x:147,y:396},hole:{x:743,y:167},par:4,rocks:[{x:402,y:98,w:44,h:180},{x:536,y:266,w:43,h:192}],water:[{x:98,y:125,w:170,h:102}],sand:[{x:608,y:330,w:155,h:114}]},
    {start:{x:163,y:269},hole:{x:745,y:301},par:4,rocks:[{x:355,y:202,w:40,h:212},{x:594,y:124,w:42,h:190}],water:[{x:440,y:310,w:98,h:136},{x:438,y:89,w:101,h:75}],sand:[{x:652,y:351,w:145,h:82}]}
  ];
  let stage=0,ball={...courses[0].start},prev={...ball},vx=0,vy=0,t=0,turns=0,total=0,totalStrokes=0,angle=-.05,power=.67,aiming=false,trans=0;
  const inRect=(ball,o)=>ball.x>o.x&&ball.x<o.x+o.w&&ball.y>o.y&&ball.y<o.y+o.h;
  const moving=()=>Math.hypot(vx,vy)>6;
  function shoot(){
    if(moving()||trans)return;
    turns++;totalStrokes++;prev={...ball};vx=Math.cos(angle)*power*650;vy=Math.sin(angle)*power*650;event(api,ball.x,ball.y,"#fff4bf","jump",5);
  }
  function aim(P){
    if(dist(ball,P)<4)return;
    angle=Math.atan2(P.y-ball.y,P.x-ball.x);power=clamp(dist(ball,P)/480,.18,1);
  }
  return {
    update(dt,input){
      t+=dt;
      if(trans){trans=Math.max(0,trans-dt);if(!trans){stage++;api.level(stage+1);ball={...courses[stage].start};prev={...ball};turns=0;angle=0;power=.65;}return;}
      const scene=courses[stage],P=p(input);
      if(!moving()){
        vx=vy=0;
        angle+=(Number(input.down("right"))-Number(input.down("left")))*dt*2.35;
        power=clamp(power+(Number(input.down("up"))-Number(input.down("down")))*dt*.7,.18,1);
        if(P.tapped&&P.y>70&&P.y<471){aiming=true;aim(P);}
        if(P.down&&aiming)aim(P);
        if(aiming&&!P.down){aiming=false;shoot();}
        if(input.tap("action")){aiming=false;shoot();}
      }
      const speed=Math.hypot(vx,vy);
      if(speed>6){
        const bx=ball.x,by=ball.y;ball.x+=vx*dt;ball.y+=vy*dt;
        if(ball.x<98||ball.x>803){ball.x=clamp(ball.x,98,803);vx*=-.74;}
        if(ball.y<86||ball.y>454){ball.y=clamp(ball.y,86,454);vy*=-.74;}
        for(const o of scene.rocks){if(ball.x>o.x-9&&ball.x<o.x+o.w+9&&ball.y>o.y-9&&ball.y<o.y+o.h+9){
          if(bx<=o.x-9||bx>=o.x+o.w+9){vx*=-.76;ball.x=bx;}else{vy*=-.76;ball.y=by;}
          api.sound("click");
        }}
        if(scene.water.some(o=>inRect(ball,o))){event(api,ball.x,ball.y,"#83e6ff","hit");turns++;totalStrokes++;ball={...prev};vx=vy=0;}
        else if(dist(ball,scene.hole)<18&&speed<310){
          ball={...scene.hole};vx=vy=0;event(api,ball.x,ball.y,"#a4ffbd","collect",24);total+=Math.max(100,850+(scene.par-turns)*165);api.score(total);
          if(stage===2)api.end(true,"Три лунки пройдено за "+totalStrokes+" ударів!");else trans=1.08;return;
        }else{
          const loss=scene.sand.some(o=>inRect(ball,o))?4:1.75;vx*=Math.exp(-dt*loss);vy*=Math.exp(-dt*loss);
        }
      }
      if(turns>=12&&!moving()&&!trans)api.end(false,"Ліміт ударів вичерпано.");
    },
    draw(c){
      sky(c,"#0a1a1c","#082621","#67a47042");
      rect(c,78,67,744,408,31,"#153f31","#8bd8ab");c.save();c.beginPath();c.roundRect(86,75,728,392,25);c.clip();for(let i=0;i<13;i++)rect(c,87+i*60,75,30,392,3,"#4fa56c17");c.restore();
      const scene=courses[stage];const {hole}=scene;
      scene.sand.forEach(o=>{rect(c,o.x,o.y,o.w,o.h,25,"#b79966","#e6d3aa");for(let i=0;i<34;i++){const px=o.x+13+(i*41)%(o.w-26),py=o.y+11+(i*57)%(o.h-22);dot(c,px,py,1,"#fff2bb80");}});
      scene.water.forEach(o=>{rect(c,o.x,o.y,o.w,o.h,18,"#337473","#82dfdf");for(let i=0;i<8;i++){const px=o.x+16+(i*37)%(o.w-42),py=o.y+11+(i*54)%(o.h-22);line(c,{x:px,y:py},{x:px+9+Math.sin(t*2+i)*6,y:py},"#bdfff579",2);}});
      scene.rocks.forEach(o=>{rect(c,o.x+5,o.y+5,o.w,o.h,9,"#10272c");rect(c,o.x,o.y,o.w,o.h,9,"#6e668d","#b8aec9");for(let iy=o.y+17;iy<o.y+o.h-7;iy+=23)line(c,{x:o.x+9,y:iy},{x:o.x+o.w-10,y:iy-4},"#bbb5da76");});
      dot(c,hole.x,hole.y,36,"#9cf8ae22");dot(c,hole.x,hole.y,13,"#101a23","#a0f4bd");line(c,{x:hole.x,y:hole.y-5},{x:hole.x,y:hole.y-51},"#dcf7ed",3);
      poly(c,[[hole.x,hole.y-52],[hole.x+30,hole.y-43],[hole.x,hole.y-32]],"#f3a5cc");
      if(!moving()&&!trans){
        const length=75+power*130;c.setLineDash([6,7]);line(c,ball,{x:ball.x+Math.cos(angle)*length,y:ball.y+Math.sin(angle)*length},"#eeff96",2);c.setLineDash([]);
        rect(c,192,71,112,10,5,"#122e3a","#6aab9e");rect(c,194,73,108*power,6,3,"#e3ff96");
      }
      dot(c,ball.x+4,ball.y+5,11,"#062a34a0");dot(c,ball.x,ball.y,9,"#f9fffa","#bbfbff");dot(c,ball.x+3,ball.y-4,2,"#8ac6bc");
      badge(c,"ЛУНКА "+(stage+1)+" / 3",18,16,"#adffc8");badge(c,"ПАР "+scene.par+" • УДАРИ "+turns,364,16,"#f9d99d");badge(c,"ЗАГАЛОМ "+totalStrokes,709,16,"#a2dfff");
      hint(c,trans?"У лунці! Далі нове поле":"Торкнись напрямку й відпусти або наведи стрілками");
    }
  };
}

export const newB=[
  {id:"sky-courier",title:"Кур’єр над містом",genre:"Політ",tag:"Реакція",description:"Пілотуй дрон між дахами, підбирай посилки на льоту й заверши міський маршрут.",accent:"#83eaff",controls:[["action","↑ Зліт"]],create:flight},
  {id:"lantern-festival",title:"Фестиваль ліхтарів",genre:"Реакція",tag:"Дотик",description:"Запали 24 ліхтарики за 55 секунд. Уникай хмарок і нарощуй серію.",accent:"#ffd097",controls:[["left","←"],["up","↑"],["down","↓"],["right","→"],["action","Запалити"]],create:festival},
  {id:"memory-vault",title:"Коди сховища",genre:"Пам’ять",tag:"Головоломка",description:"Знайди пари символів і відкрий три дедалі складніші кодові замки.",accent:"#bdabff",controls:[["left","←"],["up","↑"],["down","↓"],["right","→"],["action","Відкрити"]],create:vault},
  {id:"lunar-rescue",title:"Місячний екіпаж",genre:"Симулятор",tag:"Точність",description:"Посади модуль на три платформи. Гальмуй тягою, компенсуй вітер і бережи пальне.",accent:"#9df7d8",controls:[["left","←"],["action","▲ Тяга"],["right","→"]],create:lander},
  {id:"garden-golf",title:"Мінігольф у нічному саду",genre:"Мінігольф",tag:"Фізика",description:"Три лунки, рикошети, пісок і водні пастки. Обирай напрямок та силу удару.",accent:"#c6f4a1",controls:[["left","↶"],["right","↷"],["up","+ Сила"],["down","− Сила"],["action","Удар"]],create:golf}
];
