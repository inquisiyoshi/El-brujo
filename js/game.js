const Game = (() => {
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
  const state={running:false,player:null,enemies:[],npcs:[],camera:{x:0,y:0},keys:{},move:{x:0,y:0},dialogue:null,toastTimer:0,signIndex:0,questStage:0,kills:0,shield:0,worldTime:0};
  const iso=World.iso;
  function makePlayer(name,school){
    const s=SCHOOLS[school];
    return {name,school,x:11,y:8,hp:s.health,maxHp:s.health,stamina:s.stamina,maxStamina:s.stamina,damage:s.damage,level:1,attackCd:0,signCd:0,invuln:0};
  }
  function start(name,school){
    state.player=makePlayer(name,school);state.enemies=[
      {type:"ghoul",x:14,y:16,hp:42,maxHp:42,damage:9,aggro:false,cd:0},
      {type:"ghoul",x:17,y:17,hp:42,maxHp:42,damage:9,aggro:false,cd:0},
      {type:"drowner",x:7,y:18,hp:55,maxHp:55,damage:11,aggro:false,cd:0}
    ];
    state.npcs=[{id:"alda",name:"Alda",x:10,y:7,kind:"villager"},{id:"guard",name:"Guardia",x:13,y:8,kind:"guard"}];
    state.questStage=0;state.kills=0;state.running=true;state.camera={x:0,y:0};state.signIndex=0;
    requestAnimationFrame(loop);
  }
  function playerScreen(){return World.worldToScreen(state.player.x,state.player.y,state.camera.x,state.camera.y);}
  function movePlayer(dt){
    const p=state.player;if(!p)return;
    let dx=state.move.x,dy=state.move.y;
    if(state.keys["w"]||state.keys["ArrowUp"])dy-=1;
    if(state.keys["s"]||state.keys["ArrowDown"])dy+=1;
    if(state.keys["a"]||state.keys["ArrowLeft"])dx-=1;
    if(state.keys["d"]||state.keys["ArrowRight"])dx+=1;
    const len=Math.hypot(dx,dy);if(len>0){dx/=len;dy/=len;}
    const speed=3.1;
    let nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;
    if(!World.isBlocked(nx,p.y))p.x=nx;
    if(!World.isBlocked(p.x,ny))p.y=ny;
    p.stamina=Math.min(p.maxStamina,p.stamina+12*dt);
    p.attackCd=Math.max(0,p.attackCd-dt);p.signCd=Math.max(0,p.signCd-dt);p.invuln=Math.max(0,p.invuln-dt);
    state.camera.x=iso(p.x,p.y).x-canvas.width/2;
    state.camera.y=iso(p.x,p.y).y-canvas.height/2+35;
  }
  function attack(){
    const p=state.player;if(!p||p.attackCd>0||p.stamina<8)return;
    p.attackCd=.42;p.stamina-=8;
    let hit=false;
    state.enemies.forEach(e=>{if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<1.65){e.hp-=p.damage;hit=true;if(e.hp<=0){state.kills++;notify("Monstruo abatido.");}}});
    if(hit)UI.updateQuest();
  }
  function castSign(){
    const p=state.player,sign=SIGNS[state.signIndex];if(!p||p.signCd>0||p.stamina<sign.cost)return;
    p.stamina-=sign.cost;p.signCd=.8;
    if(state.signIndex===3){state.shield=1;notify("Quen activo: el próximo golpe será absorbido.");return;}
    let affected=0;
    state.enemies.forEach(e=>{if(e.hp<=0)return;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<3){
      if(state.signIndex===0){e.x+=(e.x-p.x)*.65;e.y+=(e.y-p.y)*.65;e.hp-=8;}
      if(state.signIndex===1)e.hp-=18;
      if(state.signIndex===2){e.slow=3;e.hp-=4;}
      if(state.signIndex===4)e.stun=2;
      affected++;
      if(e.hp<=0)state.kills++;
    }});
    notify(affected?sign.name+" alcanza a "+affected+" enemigo(s).":sign.name+" no alcanza a ningún enemigo.");
    UI.updateQuest();
  }
  function interact(){
    if(!state.player)return;
    let target=null,dist=99;
    [...state.npcs,...(state.questStage>=1?[{id:"marker",name:"Rastro del bosque",x:11,y:14,kind:"marker"}]:[])].forEach(n=>{
      const d=Math.hypot(n.x-state.player.x,n.y-state.player.y);if(d<1.8&&d<dist){target=n;dist=d;}
    });
    if(!target){notify("No hay nadie cerca con quien interactuar.");return;}
    if(target.id==="marker"){notify("Encuentras rastros que conducen hacia el claro. Busca a las criaturas.");return;}
    UI.openDialogue(target.id);
  }
  function updateEnemies(dt){
    const p=state.player;
    state.enemies.forEach(e=>{
      if(e.hp<=0)return;e.cd=Math.max(0,e.cd-dt);e.stun=Math.max(0,(e.stun||0)-dt);e.slow=Math.max(0,(e.slow||0)-dt);
      const d=Math.hypot(p.x-e.x,p.y-e.y);
      if(d<6)e.aggro=true;
      if(e.aggro&&e.stun<=0&&d>.85){const speed=(e.slow>0?.45:1)*1.05;const dx=(p.x-e.x)/d,dy=(p.y-e.y)/d;let nx=e.x+dx*speed*dt,ny=e.y+dy*speed*dt;if(!World.isBlocked(nx,e.y))e.x=nx;if(!World.isBlocked(e.x,ny))e.y=ny;}
      if(d<.95&&e.cd<=0){e.cd=1.15;if(p.invuln<=0){if(state.shield){state.shield=0;notify("Quen absorbió el impacto.");}else{p.hp=Math.max(0,p.hp-e.damage);p.invuln=.7;if(p.hp<=0){p.hp=0;notify("Has caído. Pulsa R para volver al último punto.");}}}}
    });
  }
  function drawCharacter(x,y,color,cloak=true){
    const p=World.worldToScreen(x,y,state.camera.x,state.camera.y);
    ctx.fillStyle="#10140f88";ctx.beginPath();ctx.ellipse(p.x,p.y+4,13,6,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=cloak?color:"#c8b58c";ctx.beginPath();ctx.moveTo(p.x,p.y-26);ctx.lineTo(p.x-11,p.y-5);ctx.lineTo(p.x,p.y+2);ctx.lineTo(p.x+11,p.y-5);ctx.closePath();ctx.fill();
    ctx.fillStyle="#d5c5a5";ctx.fillRect(p.x-5,p.y-32,10,10);
    ctx.fillStyle="#24221d";ctx.fillRect(p.x-5,p.y-29,10,3);
    ctx.strokeStyle="#b7b5a4";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+9,p.y-15);ctx.lineTo(p.x+19,p.y-34);ctx.stroke();
  }
  function drawEnemy(e){
    const p=World.worldToScreen(e.x,e.y,state.camera.x,state.camera.y);
    ctx.fillStyle="#1118";ctx.beginPath();ctx.ellipse(p.x,p.y+3,13,6,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=e.type==="ghoul"?"#82917b":"#5d8a83";ctx.beginPath();ctx.arc(p.x,p.y-9,10,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#d7c9a1";ctx.fillRect(p.x-5,p.y-12,3,2);ctx.fillRect(p.x+3,p.y-12,3,2);
    ctx.fillStyle="#2b1716";ctx.fillRect(p.x-13,p.y-25,26,3);ctx.fillStyle="#a64d43";ctx.fillRect(p.x-13,p.y-25,26*(e.hp/e.maxHp),3);
  }
  function drawNPC(n){
    drawCharacter(n.x,n.y,n.kind==="villager"?"#8c704e":"#6b7774",true);
    const p=World.worldToScreen(n.x,n.y,state.camera.x,state.camera.y);
    ctx.fillStyle="#f1dfb9";ctx.font="11px Inter";ctx.textAlign="center";ctx.fillText(n.name,p.x,p.y-43);
  }
  function render(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(!state.player)return;
    World.render(ctx,state.camera.x,state.camera.y,state);
    // Orden aproximado por profundidad
    const actors=[...state.npcs.map(n=>({kind:"npc",obj:n})),...state.enemies.filter(e=>e.hp>0).map(e=>({kind:"enemy",obj:e})),{kind:"player",obj:state.player}].sort((a,b)=>(a.obj.x+a.obj.y)-(b.obj.x+b.obj.y));
    actors.forEach(a=>{if(a.kind==="npc")drawNPC(a.obj);else if(a.kind==="enemy")drawEnemy(a.obj);else drawCharacter(a.obj.x,a.obj.y,"#6f8068");});
    // Indicador de interacción
    const near=[...state.npcs].some(n=>Math.hypot(n.x-state.player.x,n.y-state.player.y)<1.8);
    document.getElementById("interaction-hint").style.display=near&&!state.dialogue?"block":"none";
    if(state.player.hp<=0){ctx.fillStyle="#0009";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#f2e5ca";ctx.textAlign="center";ctx.font="28px Cinzel";ctx.fillText("HAS CAÍDO",canvas.width/2,canvas.height/2);ctx.font="14px Inter";ctx.fillText("Pulsa R para regresar al último punto",canvas.width/2,canvas.height/2+32);}
  }
  let last=0;
  function loop(t){if(!state.running)return;const dt=Math.min((t-last)/1000||0,.04);last=t;state.worldTime+=dt;
    if(state.player.hp>0){movePlayer(dt);updateEnemies(dt);}
    render();UI.updateHUD();requestAnimationFrame(loop);
  }
  function notify(msg){UI.toast(msg);}
  function setMove(dir,on){const map={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};if(on){state.move.x=map[dir][0];state.move.y=map[dir][1];}else{state.move.x=0;state.move.y=0;}}
  function save(){if(!state.player)return;const data={player:state.player,questStage:state.questStage,kills:state.kills,enemies:state.enemies};localStorage.setItem("witcherLegacySave",JSON.stringify(data));notify("Partida guardada.");}
  function load(){const raw=localStorage.getItem("witcherLegacySave");if(!raw)return false;try{const d=JSON.parse(raw);start(d.player.name,d.player.school);Object.assign(state.player,d.player);state.questStage=d.questStage;state.kills=d.kills;state.enemies=d.enemies;return true;}catch(e){return false;}}
  function setSign(i){state.signIndex=(i+5)%5;UI.updateHUD();notify("Señal seleccionada: "+SIGNS[state.signIndex].name);}
  function dialogueDone(id){if(id==="alda"&&state.questStage===0)state.questStage=1;UI.updateQuest();}
  function getState(){return state;}
  function reset(){if(state.player){state.player.hp=state.player.maxHp;state.player.x=11;state.player.y=8;state.enemies.forEach(e=>{if(e.hp<=0){e.hp=e.maxHp;e.x=14+Math.random()*3;e.y=16+Math.random()*2;}});notify("Has recuperado el conocimiento cerca de Valdombra.");}}
  return {start,attack,castSign,interact,setMove,save,load,setSign,dialogueDone,getState,reset};
})();