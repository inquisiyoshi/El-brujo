const UI = (() => {
  const $=id=>document.getElementById(id);
  let dialogueLines=[],dialogueIndex=0,dialogueId=null;
  function show(id){$(id).classList.remove("hidden");}
  function hide(id){$(id).classList.add("hidden");}
  function toast(msg){const el=$("toast");el.textContent=msg;show("toast");clearTimeout(toast.timer);toast.timer=setTimeout(()=>hide("toast"),2300);}
  function updateHUD(){
    const s=Game.getState(),p=s.player;if(!p)return;
    $("hud-name").textContent=p.name;$("hud-school").textContent=SCHOOLS[p.school].name;
    $("health-fill").style.width=(p.hp/p.maxHp*100)+"%";$("health-text").textContent=Math.ceil(p.hp)+"/"+p.maxHp;
    $("stamina-fill").style.width=(p.stamina/p.maxStamina*100)+"%";$("stamina-text").textContent=Math.ceil(p.stamina)+"/"+p.maxStamina;
    $("sign-name").textContent=SIGNS[s.signIndex].name;
  }
  function updateQuest(){
    const s=Game.getState();let title="Rumores en Valdombra",progress="";
    if(s.questStage===0)progress="Habla con Alda, la aldeana.";
    else if(s.questStage===1)progress="Investiga el bosque y derrota a 3 criaturas. ("+s.kills+"/3)";
    else if(s.questStage===2)progress="Regresa con Alda para informar.";
    else {title="Contrato completado";progress="Valdombra recordará tu ayuda.";}
    if(s.questStage===1&&s.kills>=3){s.questStage=2;progress="Regresa con Alda para informar.";}
    $("quest-title").textContent=title;$("quest-progress").textContent=progress;
  }
  function openDialogue(id){
    const s=Game.getState();
    if(id==="alda"&&s.questStage===2){dialogueLines=["Has cumplido tu palabra. La aldea podrá dormir en paz esta noche.","No es mucho, pero acepta estas coronas. Y que tu medallón siga vibrando solo por buenas razones."];dialogueId="alda-report";}
    else if(id==="alda"&&s.questStage>=3){dialogueLines=["La aldea sigue en pie gracias a ti, brujo. No lo olvidaremos."];dialogueId=id;}
    else{dialogueLines=DIALOGUES[id]||["No tengo nada que decirte."];dialogueId=id;}
    dialogueIndex=0;$("speaker").textContent=id==="guard"?"Guardia": "Alda";$("dialogue-text").textContent=dialogueLines[0];show("dialogue");
  }
  function nextDialogue(){
    dialogueIndex++;
    if(dialogueIndex>=dialogueLines.length){
      hide("dialogue");
      if(dialogueId==="alda-report"){const s=Game.getState();s.questStage=3;toast("Contrato completado · Recompensa: 80 coronas.");}
      else Game.dialogueDone(dialogueId);
      updateQuest();return;
    }
    $("dialogue-text").textContent=dialogueLines[dialogueIndex];
  }
  function startGame(name,school){
    hide("start-screen");hide("creator-screen");show("hud");
    if(matchMedia("(pointer: coarse)").matches)show("mobile-controls");
    Game.start(name,school);updateHUD();updateQuest();
  }
  function init(){
    $("new-game").onclick=()=>{hide("start-screen");show("creator-screen");};
    $("back-start").onclick=()=>{hide("creator-screen");show("start-screen");};
    $("school-select").onchange=()=>{$("school-description").textContent=SCHOOLS[$("school-select").value].desc;};
    $("create-player").onclick=()=>{const name=$("player-name").value.trim()||"Brujo";startGame(name,$("school-select").value);};
    $("continue-game").onclick=()=>{if(Game.load()){hide("start-screen");show("hud");if(matchMedia("(pointer: coarse)").matches)show("mobile-controls");updateQuest();}else toast("No hay una partida guardada.");};
    $("save-btn").onclick=()=>Game.save();
    $("help-btn").onclick=()=>show("help-panel");$("close-help").onclick=()=>hide("help-panel");
    $("dialogue-next").onclick=nextDialogue;
    document.addEventListener("keydown",e=>{
      const k=e.key;
      if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(k))e.preventDefault();
      if(k===" "){Game.attack();return;}if(k.toLowerCase()==="e"){if(!$("dialogue").classList.contains("hidden"))nextDialogue();else Game.interact();return;}
      if(k.toLowerCase()==="q"){Game.castSign();return;}if(k.toLowerCase()==="r"){Game.reset();return;}
      if("12345".includes(k))Game.setSign(Number(k)-1);
      Game.getState().keys[k]=true;
    });
    document.addEventListener("keyup",e=>{Game.getState().keys[e.key]=false;});
    document.querySelectorAll("[data-move]").forEach(btn=>{
      const dir=btn.dataset.move;btn.addEventListener("pointerdown",e=>{e.preventDefault();Game.setMove(dir,true);});
      ["pointerup","pointercancel","pointerleave"].forEach(ev=>btn.addEventListener(ev,()=>Game.setMove(dir,false)));
    });
    $("mobile-attack").onclick=()=>Game.attack();$("mobile-sign").onclick=()=>Game.castSign();$("mobile-interact").onclick=()=>Game.interact();
    updateQuest();
  }
  return {init,toast,updateHUD,updateQuest,openDialogue};
})();
window.addEventListener("load",UI.init);