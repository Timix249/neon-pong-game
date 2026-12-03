const WIDTH=900,HEIGHT=540;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const rand=(min,max)=>Math.floor(min+Math.random()*(max-min+1));
const arrows=[['left','←'],['up','↑'],['down','↓'],['right','→']];
const direction={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
function rect(c,x,y,w,h,r,fill,stroke){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}
}
function circle(c,x,y,r,fill,stroke){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
}
function line(c,x,y,u,v,color,width=2){
  c.beginPath(); c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function text(c,string,x,y,size=18,color='#d4edff',align='left'){
  c.font='700 '+size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(string,x,y);
}
function background(c,accent,cap,detail){
  const g=c.createLinearGradient(0,0,WIDTH,HEIGHT);g.addColorStop(0,'#1c1732');g.addColorStop(.52,'#0b1528');g.addColorStop(1,'#0b2433');
  c.fillStyle=g;c.fillRect(0,0,WIDTH,HEIGHT);
  for(let i=0;i<34;i++){const x=(i*127+13)%WIDTH,y=(i*73+9)%HEIGHT;circle(c,x,y,i%6===0?2:1,accent+(i%6===0?'55':'26'));}
  rect(c,22,17,856,42,12,'#0a1427','#3a4966');text(c,cap,38,38,20,accent);text(c,detail,861,38,17,'#e1edff','right');
}
function fruit(c,x,y,r,fill='#ff5479'){
  circle(c,x-r*.28,y,r*.76,fill);circle(c,x+r*.28,y,r*.76,fill);circle(c,x-r*.4,y-r*.22,r*.23,'#ffffff8a');
  line(c,x,y-r*.57,x+r*.16,y-r*1.1,'#ffd9a8',2);
  c.save();c.translate(x+r*.31,y-r*.76);c.rotate(-.53);c.beginPath();c.ellipse(0,0,r*.47,r*.21,0,0,7);c.fillStyle='#abff91';c.fill();c.restore();
}
function crystal(c,x,y,r,fill){
  c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.78,y-r*.28);c.lineTo(x,y+r);c.lineTo(x-r*.78,y-r*.28);c.closePath();c.fillStyle=fill;c.fill();
  line(c,x,y-r,x,y+r,'#ffffff75',1);line(c,x-r*.78,y-r*.28,x+r*.78,y-r*.28,'#ffffff88',1);
}
function keyDir(input){
  return Object.keys(direction).find(k=>input.tap(k));
}

function serpent(api){
  const C=26,R=14,S=29,X=73,Y=90, lime='#a8fb86',pink='#ff5a90';
  let body=[[7,7],[6,7],[5,7],[4,7]], heading=[1,0],turn=heading,apples=0,fruitPos=[14,7],elapsed=0,boost=0,boostTime=0,walls=[],done=false;
  function freeSpot(){
    const available=[];
    for(let y=1;y<R-1;y++) for(let x=1;x<C-1;x++) if(![...body,...walls].some(([i,j])=>i===x&&j===y)) available.push([x,y]);
    return available[rand(0,available.length-1)]??[2,2];
  }
  function advance(){
    heading=turn;const x=body[0][0]+heading[0],y=body[0][1]+heading[1];
    const eats=x===fruitPos[0]&&y===fruitPos[1];
    if(x<0||y<0||x>=C||y>=R||walls.some(([i,j])=>i===x&&j===y)||body.slice(0,eats?undefined:-1).some(([i,j])=>i===x&&j===y)){
      done=true;api.fx(X+x*S+S/2,Y+y*S+S/2,pink,16);api.sound('lose');api.end(false,'Змійка врізалася. Спробуй довший маршрут!');return;
    }
    body.unshift([x,y]);
    if(!eats){body.pop();return;}
    apples++;boost=Math.min(3,boost+1);api.score(apples*100);api.sound('coin');api.fx(X+x*S+S/2,Y+y*S+S/2,pink,11);
    if(apples%4===0){
      api.level(1+apples/4);
      walls.push(freeSpot());
    }
    fruitPos=freeSpot();
    if(apples>=16){done=true;api.end(true,'Усі 16 яблук зібрано!');}
  }
  return {
    update(dt,input){
      if(done)return;
      let next=direction[keyDir(input)];
      if(!next&&input.pointer.tapped){
        const dx=input.pointer.x-(X+(body[0][0]+.5)*S), dy=input.pointer.y-(Y+(body[0][1]+.5)*S);
        next=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];
      }
      if(next&&(next[0]*heading[0]+next[1]*heading[1]===0)&&(next[0]||next[1]))turn=next;
      if(input.tap('action')&&boost){boost--;boostTime=.6;api.sound('hit');}
      boostTime=Math.max(0,boostTime-dt);
      elapsed+=dt;const delay=(boostTime?.57:1)*Math.max(.073,.19-apples*.006);
      while(elapsed>=delay&&!done){elapsed-=delay;advance();}
    },
    draw(c){
      background(c,lime,'ЗМІЙКА · КОНТУР',`Яблука ${apples}/16  ·  Ривки ${boost}/3`);
      rect(c,X-8,Y-8,C*S+16,R*S+16,13,'#0c1826','#467661');
      for(let y=0;y<R;y++)for(let x=0;x<C;x++)rect(c,X+x*S+1,Y+y*S+1,S-2,S-2,4,(x+y)%2?'#142633':'#152b36');
      for(const [x,y] of walls){rect(c,X+x*S+3,Y+y*S+3,S-6,S-6,5,'#485575','#677799');line(c,X+x*S+7,Y+y*S+18,X+x*S+20,Y+y*S+8,'#7185a5');}
      fruit(c,X+(fruitPos[0]+.5)*S,Y+(fruitPos[1]+.51)*S,11,pink);
      for(let i=body.length-1;i>=0;i--){
        const [x,y]=body[i],px=X+x*S,py=Y+y*S;
        const col=i===0?(boostTime?'#fff590':lime):i%2?'#5cdb96':'#46be8d';
        rect(c,px+2,py+2,S-4,S-4,i===0?9:7,col);
        if(i===0){
          const [dx,dy]=heading;for(const side of [-1,1]){const ex=px+S/2+dx*5+dy*side*6,ey=py+S/2+dy*5+dx*side*6;circle(c,ex,ey,4,'#e7ffe0');circle(c,ex+dx,ey+dy,2.4,'#14223b');}
        }else if(i%2===0){circle(c,px+13,py+14,3,'#c6ffe16b');}
      }
    },
  };
}

function bubble(api){
  const hue=['#fa76a5','#81f8bf','#7cbcff','#eeb869','#ca92ff'];
  let phase=1,time=40,spawn=0,bubbles=[],score=0,chain=0,maxChain=0,aim=[450,300],type=0,cleared=0,done=false,miss=0,ready=0;
  function add(y=494){
    const r=rand(22,37),dir=rand(0,1)?1:-1;
    bubbles.push({x:rand(125,790),y,r,v:(35+phase*13+rand(0,30)),u:dir*rand(7,44),color:rand(0,4)});
  }
  for(let i=0;i<9;i++)add(145+i*40);
  function shoot(px,py){
    if(ready>0)return;
    ready=.13;
    let chosen=-1,dist=1000;
    for(let i=0;i<bubbles.length;i++){const b=bubbles[i],d=Math.hypot(b.x-px,b.y-py);if(d<=b.r+11&&d<dist){dist=d;chosen=i;}}
    if(chosen<0){chain=0;miss=.16;return;}
    const b=bubbles[chosen];
    if(b.color!==type){chain=0;miss=.16;b.y-=22;api.sound('hit');return;}
    bubbles.splice(chosen,1);const combo=++chain;maxChain=Math.max(chain,maxChain);score+=80+combo*25;api.score(score);api.fx(b.x,b.y,hue[b.color],14);api.sound('coin');cleared++;
    if(cleared%6===0){phase++;api.level(phase);time+=3;}
    if(cleared>=24){done=true;api.end(true,'Лабораторію очищено! Найдовша серія: '+maxChain+'.');}
  }
  return {
    update(dt,input){
      if(done)return;
      time-=dt;miss=Math.max(0,miss-dt);ready=Math.max(0,ready-dt);spawn-=dt;
      if(time<=0){done=true;api.end(false,'Час вийшов. Змінюй колір і збивай однакові бульбашки!');return;}
      if(spawn<=0){add();spawn=Math.max(.24,.62-.07*phase);}
      if(input.tap('alt'))type=(type+1)%hue.length;
      const p=input.pointer;
      if((p.active||p.tapped)&&p.y>82&&p.y<480){aim=[p.x,p.y];}
      else{
        const speed=440*dt;aim=[clamp(aim[0]+(Number(input.down('right'))-Number(input.down('left')))*speed,45,855),clamp(aim[1]+(Number(input.down('down'))-Number(input.down('up')))*speed,85,470)];
      }
      if(p.tapped&&p.y>=488){const i=Math.floor((p.x-285)/66);if(i>=0&&i<5)type=i;}
      else if(input.tap('action')||p.tapped)shoot(...aim);
      for(const b of bubbles){b.y-=b.v*dt;b.x+=b.u*dt;if(b.x<58+b.r||b.x>842-b.r)b.u=-b.u;}
      bubbles=bubbles.filter(b=>b.y+b.r>75);
    },
    draw(c){
      background(c,'#f3a9ff','ЛАБОРАТОРІЯ БУЛЬБАШОК',`Збиті ${cleared}/24  ·  Серія ×${chain}  ·  ${Math.ceil(time)} с`);
      rect(c,40,78,820,400,21,'#0b152caa','#635078');
      c.save();c.beginPath();c.roundRect(41,79,818,398,21);c.clip();
      for(const b of bubbles){
        const gradient=c.createRadialGradient(b.x-b.r*.22,b.y-b.r*.38,1,b.x,b.y,b.r);gradient.addColorStop(0,'#ffffffaa');gradient.addColorStop(.45,hue[b.color]+'a8');gradient.addColorStop(1,hue[b.color]+'33');
        circle(c,b.x,b.y,b.r,gradient,hue[b.color]);circle(c,b.x-b.r*.29,b.y-b.r*.38,Math.max(3,b.r*.15),'#ffffff9c');circle(c,b.x+b.r*.33,b.y+b.r*.32,b.r*.07,'#ffffff55');
      }
      c.restore();
      circle(c,...aim,16,'#11192f60',miss?'#ff466e':hue[type]);line(c,aim[0]-22,aim[1],aim[0]-10,aim[1],hue[type]);line(c,aim[0]+10,aim[1],aim[0]+22,aim[1],hue[type]);line(c,aim[0],aim[1]-22,aim[0],aim[1]-10,hue[type]);line(c,aim[0],aim[1]+10,aim[0],aim[1]+22,hue[type]);
      for(let i=0;i<5;i++){
        const x=318+i*66;rect(c,x-29,486,58,45,10,type===i?'#332f54':'#151d37',type===i?hue[i]:'#364764');circle(c,x,508,13,hue[i]);circle(c,x-4,504,4,'#ffffff88');
      }
    },
  };
}

function skyline(api){
  const colors=['#ffc082','#8adeff','#d29cff','#8bf2bd','#ff8ca8'], unit=26;
  let pieces=[{x:310,w:280}],moving={x:99,w:280},dir=1,score=0,perfect=0,done=false,falling=[],scroll=0;
  function place(){
    const base=pieces.at(-1),start=Math.max(base.x,moving.x),end=Math.min(base.x+base.w,moving.x+moving.w),width=end-start;
    if(width<12){done=true;api.sound('lose');api.end(false,'Башта похитнулася. Став поверх попереднього поверху.');return;}
    const accurate=Math.abs(base.x-moving.x)<13;
    const id=pieces.length;
    const cutLeft=Math.max(0,start-moving.x),cutRight=Math.max(0,moving.x+moving.w-end);
    if(!accurate&&cutLeft>1)falling.push({i:id,x:moving.x,w:cutLeft,offset:0,v:0});
    if(!accurate&&cutRight>1)falling.push({i:id,x:end,w:cutRight,offset:0,v:0});
    pieces.push(accurate?{x:base.x,w:base.w}:{x:start,w:width});
    perfect=accurate?perfect+1:0;score+=100+perfect*55;api.score(score);api.level(1+Math.floor(id/4));api.sound(accurate?'coin':'hit');
    if(accurate)api.fx(start+width/2,450-id*unit+scroll,'#f9d984',18);
    if(id===18){done=true;api.end(true,'Хмарочос готовий! 18 поверхів.');return;}
    dir=id%2===0?1:-1;moving={x:dir===1?98:802-pieces.at(-1).w,w:pieces.at(-1).w};
  }
  function building(c,x,y,w,idx){
    const k=colors[idx%colors.length];rect(c,x,y,w,unit-2,5,k+'ce');rect(c,x+2,y+2,Math.max(0,w-4),4,2,k);
    if(w>16)for(let o=9;o<w-7;o+=18)rect(c,x+o,y+8,7,9,2,idx%2===0?'#142b44':'#263450');
  }
  return {
    update(dt,input){
      if(done)return;
      moving.x+=dir*(140+pieces.length*21)*dt;
      if(moving.x<98||moving.x+moving.w>802){moving.x=clamp(moving.x,98,802-moving.w);dir=-dir;}
      if(input.tap('action')||input.pointer.tapped)place();
      scroll+=(Math.max(0,(pieces.length-11)*unit)-scroll)*Math.min(1,dt*9);
      for(const p of falling){p.v+=730*dt;p.offset+=p.v*dt;}
      falling=falling.filter(p=>p.offset<500);
    },
    draw(c){
      background(c,'#ffb478','НЕОНОВИЙ ХМАРОЧОС',`Поверхи ${pieces.length-1}/18  ·  Ідеальна серія ×${perfect}`);
      for(let i=0;i<8;i++){const h=55+(i*83%157);rect(c,i*119,500-h,95,h+45,5,'#18243b');for(let j=0;j<h-12;j+=17)for(let k=0;k<4;k++)if((i+j+k)%3!==0)rect(c,i*119+10+k*20,512-h+j,7,6,2,'#27536a');}
      c.save();c.beginPath();c.rect(25,70,850,430);c.clip();
      const base=pieces.at(-1), y=450-pieces.length*unit+scroll;
      line(c,base.x,y,base.x,493,'#f5df927e',1);line(c,base.x+base.w,y,base.x+base.w,493,'#f5df927e',1);
      for(let i=0;i<pieces.length;i++)building(c,pieces[i].x,450-i*unit+scroll,pieces[i].w,i);
      for(const p of falling)building(c,p.x,450-p.i*unit+scroll+p.offset,p.w,p.i);
      if(!done){line(c,moving.x+moving.w/2,75,moving.x+moving.w/2,y,'#8097b1',2);building(c,moving.x,y,moving.w,pieces.length);}
      c.restore();line(c,68,493,832,493,'#6c96ad',3);
      text(c,'Доторкнися, коли поверхи збігаються',450,515,16,'#ffddac','center');
    },
  };
}

function lantern(api){
  const C=19,R=11,S=37,X=98,Y=88,amber='#ffd489';
  let board,p,goal,lanterns=[],wisps=[],stage=1,collected=0,score=0,lives=3,walk=0,threat=0,heading='right',invul=0,done=false;
  function fresh(){
    board=Array.from({length:R},()=>Array(C).fill(1));p=[1,1];goal=[C-2,R-2];board[1][1]=0;
    const stack=[[1,1]];
    while(stack.length){
      const [x,y]=stack.at(-1),options=Object.values(direction).filter(([dx,dy])=>x+dx*2>0&&x+dx*2<C-1&&y+dy*2>0&&y+dy*2<R-1&&board[y+dy*2][x+dx*2]);
      if(!options.length){stack.pop();continue;}
      const [dx,dy]=options[rand(0,options.length-1)];board[y+dy][x+dx]=board[y+dy*2][x+dx*2]=0;stack.push([x+dx*2,y+dy*2]);
    }
    const cells=[];
    for(let y=1;y<R-1;y++)for(let x=1;x<C-1;x++)if(board[y][x]===0&&x+y>6&&(x!==goal[0]||y!==goal[1]))cells.push([x,y]);
    const take=()=>cells.splice(rand(0,cells.length-1),1)[0];
    lanterns=Array.from({length:3+stage},take);wisps=Array.from({length:stage},()=>({pos:take(),last:[]}));collected=0;walk=0;invul=.55;
  }
  fresh();
  function visit(){
    const i=lanterns.findIndex(([x,y])=>x===p[0]&&y===p[1]);
    if(i!==-1){
      lanterns.splice(i,1);collected++;score+=150;api.score(score);api.fx(X+(p[0]+.5)*S,Y+(p[1]+.5)*S,amber,16);api.sound('coin');
    }
    if(!lanterns.length&&goal[0]===p[0]&&goal[1]===p[1]){
      score+=300;api.score(score);
      if(stage===3){done=true;api.end(true,'Усі три лабіринти пройдено!');}
      else {stage++;api.level(stage);fresh();}
    }
  }
  function step(k){
    if(!direction[k])return;
    heading=k;const [dx,dy]=direction[k],x=p[0]+dx,y=p[1]+dy;
    if(board[y]?.[x]===0){p=[x,y];visit();}
  }
  return {
    update(dt,input){
      if(done)return;
      walk=Math.max(0,walk-dt);invul=Math.max(0,invul-dt);threat-=dt;
      let k=keyDir(input);
      if(!k&&walk===0)k=Object.keys(direction).find(d=>input.down(d));
      if(input.pointer.tapped){
        const x=input.pointer.x-(X+(p[0]+.5)*S),y=input.pointer.y-(Y+(p[1]+.5)*S);
        k=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
      }
      if(k){step(k);walk=.12;}
      if(done)return;
      if(threat<=0){
        threat=.49-(stage-1)*.075;
        for(const w of wisps){
          const [x,y]=w.pos;
          const all=Object.values(direction).map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>board[b]?.[a]===0), forward=all.filter(([a,b])=>a!==w.last[0]||b!==w.last[1]),options=forward.length?forward:all;
          if(options.length){w.last=w.pos;w.pos=options[rand(0,options.length-1)];}
        }
      }
      if(invul<=0&&wisps.some(w=>w.pos[0]===p[0]&&w.pos[1]===p[1])){
        lives--;api.fx(X+(p[0]+.5)*S,Y+(p[1]+.5)*S,'#b49bff',15);api.sound('hit');
        if(!lives){done=true;api.end(false,'Ліхтар згас. Уникай фіолетових духів.');}
        else {p=[1,1];invul=1.6;}
      }
    },
    draw(c){
      background(c,amber,'ЛІХТАРНИЙ ЛАБІРИНТ',`Лабіринт ${stage}/3  ·  Ліхтарі ${collected}/${stage+3}  ·  Життя ${lives}`);
      rect(c,X-5,Y-5,C*S+10,R*S+10,10,'#10142a','#554768');
      for(let y=0;y<R;y++)for(let x=0;x<C;x++){
        const px=X+x*S,py=Y+y*S,w=board[y][x];
        rect(c,px+1,py+1,S-2,S-2,4,w?'#283253':(y+x)%2?'#141c31':'#161e33');
        if(w){line(c,px+5,py+7,px+S-6,py+7,'#43577b');line(c,px+6,py+20,px+S-5,py+20,'#1d2845');}
      }
      const gx=X+(goal[0]+.5)*S,gy=Y+(goal[1]+.5)*S;
      rect(c,gx-12,gy-14,24,29,6,lanterns.length?'#56365c':'#388d72',lanterns.length?'#bf76aa':'#95ffb5');
      text(c,lanterns.length?'×':'↗',gx,gy+1,16,'#fcf0fb','center');
      for(const [x,y] of lanterns){
        const u=X+(x+.5)*S,v=Y+(y+.5)*S;circle(c,u,v,15,'#ffd17424');rect(c,u-5,v-8,10,15,3,'#ffb56a','#fff2a1');line(c,u-5,v-10,u+5,v-10,'#ffe6a1',2);
      }
      for(const w of wisps){
        const x=X+(w.pos[0]+.5)*S,y=Y+(w.pos[1]+.5)*S;circle(c,x,y,15,'#a581ff35');rect(c,x-10,y-10,20,19,7,'#ab8aff');circle(c,x-4,y-2,2.4,'#273052');circle(c,x+4,y-2,2.4,'#273052');
      }
      const x=X+(p[0]+.5)*S,y=Y+(p[1]+.5)*S;circle(c,x,y,16,invul?'#86f9d56d':'#86f9d539');
      circle(c,x,y,10,'#62e8c7');const [dx,dy]=direction[heading];circle(c,x+dx*4,y+dy*4,3.8,'#103154');
      text(c,lanterns.length?'Збери ліхтарі, щоб відкрити вихід':'Вихід відкрито!',450,517,16,'#ffdfa5','center');
    },
  };
}

function rhythm(api){
  const laneNames=['←','↓','↑','→'],actions=['left','down','up','right'],cols=['#ff86b4','#7ee9ff','#a2ffb5','#ffd58a'];
  const X=169,W=140,bt=444,speed=265;
  const patterns=[[0,1,2,3,2,1,0,3],[0,2,1,3,2,0,3,1],[0,3,1,2,3,0,1,2]];
  let elapsed=0,score=0,lives=7,streak=0,feedback='Дочекайся, коли нота дійде до риски',feedbackTime=1.8,pulse=[0,0,0,0],idxLevel=1,done=false;
  const notes=[];let when=2;
  for(let i=0;i<48;i++){
    const stage=Math.floor(i/16), seq=patterns[stage];
    notes.push({lane:seq[i%seq.length],time:when,stage:stage+1});when+=[.61,.49,.39][stage];
  }
  function take(lane){
    pulse[lane]=.18;
    const note=notes.find(n=>n.lane===lane&&Math.abs(elapsed-n.time)<=.23);
    if(!note){feedback='Зачекай на ноту';feedbackTime=.5;return;}
    notes.splice(notes.indexOf(note),1);
    const perfect=Math.abs(elapsed-note.time)<=.105;
    streak++;score+=(perfect?150:85)+Math.min(16,streak)*16;api.score(score);api.sound('coin');api.fx(X+W*lane+W/2,bt,cols[lane],perfect?18:8);
    feedback=perfect?'ТОЧНО!':'ВЛУЧИВ!';feedbackTime=.42;
  }
  return {
    update(dt,input){
      if(done)return;
      elapsed+=dt;feedbackTime-=dt;pulse=pulse.map(p=>Math.max(0,p-dt));
      if(notes[0]&&notes[0].stage>idxLevel){idxLevel=notes[0].stage;api.level(idxLevel);}
      const p=input.pointer,laneTouch=p.tapped&&p.y>220?Math.floor((p.x-X)/W):-1;
      for(let i=0;i<4;i++)if(input.tap(actions[i])||laneTouch===i)take(i);
      while(notes[0]&&elapsed-notes[0].time>.23){notes.shift();lives--;streak=0;feedback='ПРОПУСК';feedbackTime=.38;api.sound('hit');if(!lives){done=true;api.end(false,'Ритм збився. Натискай, коли нота на світлій рисці.');return;}}
      if(!notes.length){done=true;api.end(true,'Трек зіграно!');}
    },
    draw(c){
      background(c,'#f596eb','БІТ-ҐРІД',`Темп ${idxLevel}/3  ·  Серія ×${streak}  ·  Запас ${lives}`);
      for(let i=0;i<4;i++){
        const x=X+W*i;rect(c,x+3,75,W-6,422,13,pulse[i]?cols[i]+'3d':'#121930',cols[i]+'55');
        rect(c,x+13,bt-18,W-26,36,9,pulse[i]?cols[i]+'a8':'#263050',cols[i]);text(c,laneNames[i],x+W/2,bt,26,'#ffffff','center');
        for(let y=91;y<bt-42;y+=44)line(c,x+12,y,x+W-12,y,'#819dba24',1);
      }
      c.save();c.beginPath();c.rect(X,76,4*W,405);c.clip();
      for(const n of notes){
        const y=bt+(elapsed-n.time)*speed;if(y<68||y>488)continue;
        const x=X+n.lane*W+W/2;
        rect(c,x-34,y-12,68,24,8,cols[n.lane], '#ffffff85');crystal(c,x,y,9,'#354267');
      }
      c.restore();
      text(c,feedbackTime>0?feedback:'Натискай стрілки або торкайся доріжок',450,516,19,feedback==='ПРОПУСК'?'#ff8b89':'#f9d7fc','center');
    },
  };
}

export const newA=[
  {id:'snake-circuit',title:'Змійка: Контур',genre:'Аркада',tag:'16 яблук',description:'Збирай яблука, накопичуй ривки й обходь нові перешкоди.',accent:'#a8fb86',controls:[...arrows,['action','Ривок']],create:serpent},
  {id:'bubble-lab',title:'Лабораторія бульбашок',genre:'Реакція',tag:'Кольорові серії',description:'Обирай колір, збивай однакові бульбашки й тримай серію до кінця таймера.',accent:'#f3a9ff',controls:[...arrows,['action','Збити'],['alt','Колір']],create:bubble},
  {id:'skyline-stack',title:'Неоновий хмарочос',genre:'Таймінг',tag:'18 поверхів',description:'Клади поверхи один на один. Точна серія збереже ширину і дасть більше очок.',accent:'#ffb478',controls:[['action','Поставити']],create:skyline},
  {id:'lantern-maze',title:'Ліхтарний лабіринт',genre:'Пригода',tag:'3 лабіринти',description:'Збирай ліхтарі, тікай від духів і знаходь вихід із випадкових лабіринтів.',accent:'#ffd489',controls:arrows,create:lantern},
  {id:'beat-grid',title:'Біт-ґрід',genre:'Ритм',tag:'3 темпи',description:'Лови ноти на чотирьох доріжках і збирай серії, поки темп зростає.',accent:'#f596eb',controls:arrows,create:rhythm},
];
