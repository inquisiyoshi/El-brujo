// Renderizado isométrico sencillo con Canvas. Los mapas se construyen con rombos.
const World = (() => {
  const TILE_W=64, TILE_H=32, MAP_W=24, MAP_H=22;
  const obstacles = [
    {x:3,y:3,w:3,h:2,type:"house"},{x:10,y:2,w:3,h:2,type:"house"},
    {x:17,y:4,w:3,h:2,type:"house"},{x:5,y:12,w:3,h:2,type:"house"},
    {x:14,y:14,w:3,h:2,type:"house"},{x:19,y:10,w:2,h:2,type:"rock"}
  ];
  const trees = [];
  for(let i=0;i<38;i++){
    let x=(i*7+3)%MAP_W,y=(i*11+5)%MAP_H;
    if(y>7 && x>7 && x<17) continue;
    trees.push({x,y});
  }
  function iso(x,y){return {x:(x-y)*TILE_W/2+480,y:(x+y)*TILE_H/2+110};}
  function drawTile(ctx,x,y,color){
    const p=iso(x,y);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+TILE_W/2,p.y+TILE_H/2);ctx.lineTo(p.x,p.y+TILE_H);ctx.lineTo(p.x-TILE_W/2,p.y+TILE_H/2);ctx.closePath();ctx.fillStyle=color;ctx.fill();
    ctx.strokeStyle="#263c2b";ctx.lineWidth=.6;ctx.stroke();
  }
  function drawHouse(ctx,o){
    const p=iso(o.x+o.w/2,o.y+o.h/2);
    ctx.fillStyle="#59483a";ctx.fillRect(p.x-35,p.y-4,70,35);
    ctx.fillStyle="#392d2a";ctx.beginPath();ctx.moveTo(p.x-42,p.y-4);ctx.lineTo(p.x,p.y-38);ctx.lineTo(p.x+42,p.y-4);ctx.closePath();ctx.fill();
    ctx.fillStyle="#8b6745";ctx.fillRect(p.x-7,p.y+8,14,23);
    ctx.fillStyle="#d6a45e";ctx.fillRect(p.x+18,p.y+4,9,9);
  }
  function drawTree(ctx,x,y){
    const p=iso(x,y);ctx.fillStyle="#4b3428";ctx.fillRect(p.x-4,p.y-4,8,20);
    ctx.fillStyle="#1c3826";ctx.beginPath();ctx.moveTo(p.x,p.y-57);ctx.lineTo(p.x-25,p.y-8);ctx.lineTo(p.x+25,p.y-8);ctx.closePath();ctx.fill();
    ctx.fillStyle="#284a31";ctx.beginPath();ctx.moveTo(p.x,p.y-42);ctx.lineTo(p.x-30,p.y+1);ctx.lineTo(p.x+30,p.y+1);ctx.closePath();ctx.fill();
  }
  function render(ctx,cameraX,cameraY,game){
    ctx.save();ctx.translate(-cameraX,-cameraY);
    const gradient=ctx.createLinearGradient(0,0,0,700);gradient.addColorStop(0,"#253a2b");gradient.addColorStop(1,"#17291e");ctx.fillStyle=gradient;ctx.fillRect(-1000,-1000,3000,2500);
    for(let sum=0;sum<MAP_W+MAP_H;sum++){
      for(let x=0;x<MAP_W;x++){let y=sum-x;if(y<0||y>=MAP_H)continue;
        let color=((x+y)%2===0)?"#304b32":"#2d4630";
        if(y>8&&x>7&&x<17)color="#39452e";
        drawTile(ctx,x,y,color);
      }
    }
    // Camino de tierra
    for(let y=0;y<MAP_H;y++){let x=11;drawTile(ctx,x,y,"#62563c");}
    obstacles.forEach(o=>drawHouse(ctx,o));
    trees.forEach(t=>drawTree(ctx,t.x,t.y));
    // Señal de objetivo y elementos de ambiente
    const well=iso(11,7);ctx.fillStyle="#75674d";ctx.beginPath();ctx.ellipse(well.x,well.y,18,9,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#202b26";ctx.beginPath();ctx.ellipse(well.x,well.y-3,11,5,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function worldToScreen(x,y,cameraX,cameraY){const p=iso(x,y);return{x:p.x-cameraX,y:p.y-cameraY};}
  function isBlocked(x,y){
    if(x<0.5||y<0.5||x>MAP_W-1||y>MAP_H-1)return true;
    return obstacles.some(o=>x>o.x-.4&&x<o.x+o.w+.4&&y>o.y-.5&&y<o.y+o.h+.5);
  }
  return {render,iso,worldToScreen,isBlocked,TILE_W,TILE_H,MAP_W,MAP_H};
})();