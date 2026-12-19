import React, { useEffect, useRef, useState } from "react";

const LEVELS = [
  { name:"LUNAR GARDENS", subtitle:"The enchanted blossom path", sky:"#07112c", haze:"#31598c", glow:"#91cdf5", planet:"#5f719e", accent:"#bfe9ff", mechanic:"Gentle path · collect stardust" },
  { name:"CRYSTAL CAVERNS", subtitle:"The singing crystal tunnels", sky:"#08152f", haze:"#35658f", glow:"#70c8ee", planet:"#587da8", accent:"#b4e8f8", mechanic:"Crystal clusters · wider safe landings" },
  { name:"SOLAR WASTELANDS", subtitle:"Across the amber sky", sky:"#32172c", haze:"#b46a72", glow:"#ffd09b", planet:"#bd816f", accent:"#ffe0ae", mechanic:"Meteor showers · watch the glowing sky" },
  { name:"THE STARFALL", subtitle:"The final bridge between stars", sky:"#041526", haze:"#286a82", glow:"#91eee8", planet:"#4d8797", accent:"#adf5ef", mechanic:"Aurora winds · master your leaps" },
  { name:"THE CELESTIAL KINGDOM", subtitle:"The enchanted moon castle", sky:"#050a24", haze:"#31558a", glow:"#8ecff0", planet:"#5877a7", accent:"#c6eafb", mechanic:"Castle corridors · reach the celestial throne" }
];
const PHASES = ["NEW MOON","WAXING CRESCENT","FIRST QUARTER","WAXING GIBBOUS","FULL MOON","WANING GIBBOUS","LAST QUARTER","WANING CRESCENT"];
const PHASE_ASSETS = [
  "phase-new-moon.png",
  "phase-waxing-crescent.png",
  "phase-first-quarter.png",
  "phase-waxing-gibbous.png",
  "phase-full-moon.png",
  "phase-waning-gibbous.png",
  "phase-last-quarter.png",
  "phase-waning-crescent.png"
];
const CAT_ASSETS = {
  idle: "cat-idle.png",
  run: "cat-run.png",
  crouch: "cat-crouch.png",
  jump: "cat-jump.png",
  land: "cat-land.png",
  fall: "cat-fall.png"
};

function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawMoon(ctx,x,y,r,phase,glow,rot=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);
  ctx.shadowColor=glow;ctx.shadowBlur=22;
  ctx.fillStyle="#24263f";ctx.beginPath();ctx.ellipse(0,9,r*1.12,r*.72,0,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
  const g=ctx.createRadialGradient(-r*.3,-r*.38,r*.08,0,0,r*1.2);g.addColorStop(0,"#fff8e8");g.addColorStop(.55,"#c6c9df");g.addColorStop(1,"#777d9d");
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
  const p=phase%8;
  if(p===0){ctx.fillStyle="#20243e";ctx.fillRect(-r,-r,r*2,r*2);}
  else if(p!==4){
    const waxing=p<4;const amount=[0,.28,.5,.76,1,.76,.5,.28][p];
    ctx.fillStyle="#343852";ctx.beginPath();ctx.arc(waxing?(1-amount)*r*1.8:(amount-1)*r*1.8,0,r,0,Math.PI*2);ctx.fill();
    if(p===2||p===6){ctx.fillStyle="#343852";ctx.fillRect(waxing?0:-r,-r,r,r*2);}
  }
  ctx.globalAlpha=.16;ctx.fillStyle="#515775";
  for(let i=0;i<7;i++){const a=i*2.4,rr=r*(.2+(i%3)*.19);ctx.beginPath();ctx.ellipse(Math.cos(a)*rr,Math.sin(a)*rr, r*.09,r*.055,a,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  ctx.strokeStyle="rgba(255,255,255,.45)";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r-1,0,Math.PI*2);ctx.stroke();
  ctx.restore();
}
function drawCat(ctx,x,y,scale,pose,frame,dir=1){
  ctx.save();ctx.translate(x,y);ctx.scale(scale*dir,scale);
  const stretch=pose==="jump"?1.16:pose==="land"?.82:1;
  ctx.translate(0,pose==="jump"?-5:0);
  ctx.shadowColor="rgba(115,185,255,.55)";ctx.shadowBlur=18;
  const blue=ctx.createLinearGradient(-25,-60,28,30);blue.addColorStop(0,"#b5e8ff");blue.addColorStop(.48,"#68b8f4");blue.addColorStop(1,"#387ed1");
  // tail
  ctx.strokeStyle="#579fe8";ctx.lineWidth=9;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-17,2);ctx.bezierCurveTo(-43,-4,-47,-36+Math.sin(frame*.12)*5,-27,-42+Math.sin(frame*.12)*5);ctx.stroke();
  // body
  ctx.fillStyle=blue;ctx.beginPath();ctx.ellipse(0,0,25,31*stretch,-.12,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
  // belly
  ctx.fillStyle="#d8f2ff";ctx.beginPath();ctx.ellipse(5,8,13,18,0,0,Math.PI*2);ctx.fill();
  // ears
  ctx.fillStyle=blue;ctx.beginPath();ctx.moveTo(-22,-38);ctx.lineTo(-23,-67);ctx.quadraticCurveTo(-5,-58,-5,-38);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(5,-39);ctx.lineTo(17,-67);ctx.quadraticCurveTo(30,-49,24,-34);ctx.closePath();ctx.fill();
  ctx.fillStyle="#f4a9c9";ctx.beginPath();ctx.moveTo(-18,-43);ctx.lineTo(-19,-59);ctx.lineTo(-9,-42);ctx.fill();ctx.beginPath();ctx.moveTo(11,-43);ctx.lineTo(17,-59);ctx.lineTo(21,-40);ctx.fill();
  // face
  ctx.fillStyle=blue;ctx.beginPath();ctx.ellipse(0,-35,29,25,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(-11,-37,7,9,0,0,Math.PI*2);ctx.ellipse(11,-37,7,9,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#24375e";ctx.beginPath();ctx.ellipse(-10,-36,3.2,6,0,0,Math.PI*2);ctx.ellipse(10,-36,3.2,6,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(-11,-39,1.7,0,Math.PI*2);ctx.arc(9,-39,1.7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#ffd1df";ctx.beginPath();ctx.moveTo(-3,-27);ctx.lineTo(3,-27);ctx.lineTo(0,-23);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#324c78";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-23);ctx.quadraticCurveTo(-5,-18,-9,-22);ctx.moveTo(0,-23);ctx.quadraticCurveTo(5,-18,9,-22);ctx.stroke();
  // paws
  ctx.fillStyle="#d8f2ff";const pawY=pose==="jump"?20:25+Math.sin(frame*.18)*2;
  ctx.beginPath();ctx.ellipse(-16,pawY,9,6,-.25,0,Math.PI*2);ctx.ellipse(16,pawY,9,6,.25,0,Math.PI*2);ctx.fill();
  ctx.restore();
}

export default function App(){
  const canvasRef=useRef(null),gameRef=useRef(null);
  const [score,setScore]=useState(0),[level,setLevel]=useState(1),[dust,setDust]=useState(0),[lives,setLives]=useState(3),[message,setMessage]=useState("TAP LEAP TO BEGIN"),[phaseCollection,setPhaseCollection]=useState([]);
  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas.getContext("2d");let raf,frame=0,last=0,keys={};
    const W={w:innerWidth,h:innerHeight,dpr:1,cam:0,camX:0,cat:{x:0,y:0,vx:0,vy:0,pose:"idle",grounded:true,dir:1},platforms:[],particles:[],stars:[],score:0,level:1,dust:0,lives:3,dead:false,started:false,checkpoint:null,phaseCollection:[],finalSequence:false,finalStart:0,castleMode:false,castleComplete:false};
    gameRef.current=W;
    const resize=()=>{W.w=innerWidth;W.h=innerHeight;W.dpr=Math.min(devicePixelRatio||1,2);canvas.width=W.w*W.dpr;canvas.height=W.h*W.dpr;canvas.style.width=W.w+"px";canvas.style.height=W.h+"px";ctx.setTransform(W.dpr,0,0,W.dpr,0,0);};
    resize();window.addEventListener("resize",resize);
    for(let i=0;i<180;i++)W.stars.push({x:Math.random()*W.w,y:Math.random()*W.h,z:.2+Math.random()*.8,r:.5+Math.random()*1.5,tw:Math.random()*6});
    const assetUrl=name=>`${process.env.PUBLIC_URL}/assets/moon-dust/${name}`;
    const loadImage=name=>{const image=new Image();image.src=assetUrl(name);return image;};
    const sectorGlow=level=>level===1?20:level===2?28:level===3?24:32;
    const lunarBackground=loadImage("lunar-gardens-background.png");
    const worldBackgrounds={
      2:loadImage("crystal-caverns-background.png"),
      3:loadImage("solar-wastelands-background.png"),
      4:loadImage("starfall-background.png"),
      5:loadImage("celestial-kingdom-start.jpeg")
    };
    const starfallFinale=loadImage("starfall-finale.png");
    const celestialKingdomEnd=loadImage("celestial-kingdom-end.jpeg");
    const phaseImages=PHASE_ASSETS.map(loadImage);
    const catImages=Object.fromEntries(Object.entries(CAT_ASSETS).map(([pose,name])=>[pose,loadImage(name)]));
    const makePlatforms=()=>{
      W.platforms=[];
      W.castleMode=false;
      const base=W.h-150;
      // A deliberate, readable diagonal route across the screen (not random vertical spawning).
      const route=[.12,.31,.50,.68,.84,.69,.48,.27,.15,.34,.55,.74,.88,.66,.44,.23,.12,.36,.58,.78];
      let previousX=Math.max(76,Math.min(W.w-76,W.w*route[0]));
      const maxStep=Math.min(132,Math.max(68,W.w*.20));
      for(let i=0;i<route.length;i++){
        const desiredX=Math.max(76,Math.min(W.w-76,W.w*route[i]));
        const x=i===0?desiredX:Math.max(76,Math.min(W.w-76,previousX+Math.max(-maxStep,Math.min(maxStep,desiredX-previousX))));
        previousX=x;
        W.platforms.push({x,y:base-i*104,phase:i%8,idx:i,rot:(i%2?-.08:.08),radius:78});
      }
      W.cat.x=W.platforms[0].x;W.cat.y=base-30;W.cat.vx=0;W.cat.vy=0;W.cat.grounded=true;W.support=W.platforms[0];W.checkpoint=W.platforms[0];W.cam=0;
    };
    makePlatforms();
    const setupCastle=()=>{
      W.castleMode=true;
      W.camX=0;
      const floorY=W.h-120;
      W.castlePlatforms=[
        {x:-80,y:floorY,w:410,h:34,kind:"floor"},
        {x:350,y:floorY,w:310,h:34,kind:"floor"},
        {x:700,y:floorY-45,w:260,h:26,kind:"raised"},
        {x:980,y:floorY,w:320,h:34,kind:"floor"},
        {x:1320,y:floorY-65,w:380,h:32,kind:"throne"}
      ];
      W.castlePhases=[
        {x:120,y:floorY-48,phase:0,collected:false},
        {x:500,y:floorY-48,phase:1,collected:false},
        {x:810,y:floorY-93,phase:2,collected:false},
        {x:1060,y:floorY-48,phase:3,collected:false},
        {x:1170,y:floorY-48,phase:4,collected:false},
        {x:1390,y:floorY-113,phase:5,collected:false},
        {x:1510,y:floorY-113,phase:6,collected:false},
        {x:1620,y:floorY-113,phase:7,collected:false}
      ];
      W.cat.x=40;W.cat.y=floorY-31;W.cat.vx=0;W.cat.vy=0;W.cat.grounded=true;W.cat.pose="idle";W.support=W.castlePlatforms[0];W.checkpoint=W.castlePlatforms[0];
    };
    W.resetLevel=(levelNumber)=>{
      W.level=levelNumber;
      W.score=0;W.dust=0;W.lives=3;W.dead=false;W.started=false;
      W.phaseCollection=[];W.castleComplete=false;W.finalSequence=false;
      W.checkpoint=null;W.autoTarget=null;
      if(levelNumber===5)setupCastle();
      else makePlatforms();
      setScore(0);setDust(0);setLives(3);setPhaseCollection([]);setLevel(levelNumber);
      setMessage("TAP LEAP TO BEGIN");
    };
    const burst=(x,y,color)=>{for(let i=0;i<18;i++)W.particles.push({x,y,vx:(Math.random()-.5)*5,vy:-Math.random()*4-1,life:35+Math.random()*20,color});};
    const jump=()=>{
      if(W.dead){
        // A retry restores lives and the starting route, but does not erase earned sector progress.
        W.dead=false;W.lives=3;
        makePlatforms();
        setLives(3);
        setMessage("WELCOME BACK · "+LEVELS[Math.min(LEVELS.length-1,Math.max(0,W.level-1))].name);
        setTimeout(()=>setMessage(""),1800);
        return;
      }
      if(!W.started){W.started=true;setMessage("");}
      if(W.cat.grounded){
        if(W.castleMode){
          const takeoffIndex=Math.max(0,W.castlePlatforms.indexOf(W.support));
          W.takeoffCastleIndex=takeoffIndex;
          const forwardPlatforms=W.castlePlatforms
            .map((platform,index)=>({platform,index}))
            .filter(({platform,index})=>index>=takeoffIndex&&platform.x+platform.w*.5>W.cat.x+30)
            .sort((a,b)=>a.platform.x-b.platform.x);
          const target=forwardPlatforms[0]?.platform;
          W.cat.vx=target?Math.max(-7.2,Math.min(7.2,(target.x+target.w*.5-W.cat.x)/18)):(W.cat.dir||1)*2.2;
          W.cat.vy=-16.8;W.cat.grounded=false;W.cat.pose="jump";burst(W.cat.x,W.cat.y+25,"#f5d88a");return;
        }
        const current=W.support||W.platforms.reduce((nearest,p)=>Math.abs(p.y-W.cat.y)<Math.abs(nearest.y-W.cat.y)?p:nearest,W.platforms[0]);
        const next=W.platforms
          .filter(p=>p.y<current.y-20)
          .sort((a,b)=>b.y-a.y)[0];
        W.autoTarget=next||null;
        if(next){
          // Strong launch guidance is maintained throughout the arc, not just at take-off.
          W.cat.vx=Math.max(-7.8,Math.min(7.8,(next.x-W.cat.x)/22));
        }
        W.cat.vy=-15.5;W.cat.grounded=false;W.cat.pose="jump";burst(W.cat.x,W.cat.y+25,"#bcecff");
      }
    };
    const onKey=e=>{if(["ArrowLeft","ArrowRight","Space","ArrowUp","a","d","A","D"].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.code==="Space"||e.key==="ArrowUp")jump();};
    const onUp=e=>{keys[e.key]=false;};
    const onTap=e=>{if(e.target===canvas)jump();};
    window.addEventListener("keydown",onKey);window.addEventListener("keyup",onUp);canvas.addEventListener("pointerdown",onTap);
    const drawBackground=(time)=>{
      const L=LEVELS[Math.min(LEVELS.length-1,Math.max(0,W.level-1))];const bg=ctx.createLinearGradient(0,0,0,W.h);bg.addColorStop(0,L.sky);bg.addColorStop(1,"#080b20");ctx.fillStyle=bg;ctx.fillRect(0,0,W.w,W.h);
      if(W.level===1&&lunarBackground.complete&&lunarBackground.naturalWidth){
        const scale=Math.max(W.w/lunarBackground.naturalWidth,W.h/lunarBackground.naturalHeight);
        const width=lunarBackground.naturalWidth*scale,height=lunarBackground.naturalHeight*scale;
        ctx.drawImage(lunarBackground,(W.w-width)/2,(W.h-height)/2,width,height);
        // Lunar Gardens uses its dedicated painted background. Later worlds are
        // composed from their own illustrated scene layers below.
      }
      // painted nebula clouds
      if(!lunarBackground.complete||!lunarBackground.naturalWidth){
        for(let i=0;i<4;i++){const x=W.w*(.12+i*.28)+Math.sin(time*.00015+i)*45,y=W.h*(.2+(i%2)*.27);const g=ctx.createRadialGradient(x,y,5,x,y,W.w*.3);g.addColorStop(0,L.haze+"55");g.addColorStop(1,L.haze+"00");ctx.fillStyle=g;ctx.fillRect(0,0,W.w,W.h);}
      }
      W.stars.forEach(s=>{let y=(s.y+(time*.008*s.z))%(W.h+10);ctx.globalAlpha=.35+.55*Math.sin(time*.002+s.tw)**2;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc((s.x-W.cat.x*.02*s.z+W.w)%W.w,y,s.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      // Each sector gets its own animated atmosphere layered over the shared illustrated world.
      const sector=Math.min(LEVELS.length-1,Math.max(0,W.level-1));
      ctx.save();
      if(sector===0){
        // Lunar Gardens: drifting cherry-blossom petals.
        for(let i=0;i<18;i++){
          const x=(i*137+time*.018*(i%2?1:-1))%(W.w+30)-15;
          const y=(i*83+time*.026)%(W.h+30)-15;
          ctx.save();ctx.translate(x,y);ctx.rotate(time*.001+i);
          ctx.globalAlpha=.35;ctx.fillStyle=i%2?"#ffc4ec":"#ffe4fa";
          ctx.beginPath();ctx.ellipse(0,0,3.5,6,0,0,Math.PI*2);ctx.fill();ctx.restore();
        }
      }else if(sector===1){
        // Crystal Caverns: glowing crystal formations along the edges.
        for(let side=0;side<2;side++)for(let i=0;i<5;i++){
          const x=side?W.w-18-i*19:18+i*19,y=W.h*.35+i*W.h*.115;
          ctx.globalAlpha=.16+.08*Math.sin(time*.002+i);
          ctx.fillStyle=i%2?"#efaaff":"#9eeaff";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=18;
          ctx.beginPath();ctx.moveTo(x,y+28);ctx.lineTo(x-8,y);ctx.lineTo(x,y-30-(i%3)*8);ctx.lineTo(x+9,y);ctx.closePath();ctx.fill();
        }
      }else if(sector===2){
        // Solar Wastelands: distant amber dunes and slow meteor streaks.
        ctx.globalAlpha=.22;ctx.fillStyle="#e59a83";
        ctx.beginPath();ctx.moveTo(0,W.h*.72);ctx.quadraticCurveTo(W.w*.24,W.h*.59,W.w*.48,W.h*.72);ctx.quadraticCurveTo(W.w*.75,W.h*.84,W.w,W.h*.68);ctx.lineTo(W.w,W.h);ctx.lineTo(0,W.h);ctx.fill();
        for(let i=0;i<4;i++){
          const x=((time*.075+i*W.w*.31)%(W.w+100))-50,y=90+i*83;
          ctx.strokeStyle="#ffd09b";ctx.globalAlpha=.42;ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-34,y+13);ctx.stroke();
        }
      }else{
        // Starfall: layered aurora ribbons and tiny falling stars.
        for(let i=0;i<4;i++){
          ctx.beginPath();ctx.moveTo(-20,W.h*(.18+i*.09));
          ctx.bezierCurveTo(W.w*.28,W.h*(.02+i*.1)+Math.sin(time*.0005+i)*28,W.w*.62,W.h*(.32+i*.07),W.w+20,W.h*(.12+i*.1));
          ctx.strokeStyle=i%2?"#9dfff0":"#9baaff";ctx.globalAlpha=.13;ctx.lineWidth=18-i*3;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=22;ctx.stroke();
        }
      }
      // Distinct illustrated landmarks make every world read as a new place.
      if(sector===1){
        // Crystal Caverns: giant faceted geodes, stalactites and underground pools.
        ctx.save();
        for(let i=0;i<9;i++){
          const x=i*W.w/8+Math.sin(time*.0003+i)*12;
          const h=90+(i%4)*45;
          ctx.globalAlpha=.20+(i%3)*.045;
          ctx.fillStyle=i%2?"#c59aff":"#75e8ff";
          ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=24;
          ctx.beginPath();ctx.moveTo(x-30,0);ctx.lineTo(x-12,h*.55);ctx.lineTo(x,h);ctx.lineTo(x+13,h*.52);ctx.lineTo(x+31,0);ctx.closePath();ctx.fill();
          ctx.beginPath();ctx.moveTo(x-25,W.h);ctx.lineTo(x-8,W.h-h*.7);ctx.lineTo(x,W.h-h);ctx.lineTo(x+11,W.h-h*.65);ctx.lineTo(x+28,W.h);ctx.closePath();ctx.fill();
        }
        ctx.globalAlpha=.20;ctx.shadowBlur=0;ctx.fillStyle="#4d7eae";
        ctx.beginPath();ctx.moveTo(0,W.h*.88);ctx.quadraticCurveTo(W.w*.3,W.h*.79,W.w*.55,W.h*.88);ctx.quadraticCurveTo(W.w*.8,W.h*.95,W.w,W.h*.84);ctx.lineTo(W.w,W.h);ctx.lineTo(0,W.h);ctx.fill();
        ctx.restore();
      }else if(sector===2){
        // Solar Wastelands: layered ochre mesas, broken arches and heat shimmer.
        ctx.save();
        for(let layer=0;layer<3;layer++){
          const y=W.h*(.68+layer*.09);
          ctx.globalAlpha=.24-layer*.045;ctx.fillStyle=["#a95758","#d17b55","#e6a56c"][layer];
          ctx.beginPath();ctx.moveTo(0,W.h);
          for(let x=0;x<=W.w+80;x+=80){const yy=y+Math.sin(x*.009+layer*2)*24+Math.cos(x*.004)*18;ctx.lineTo(x,yy);}
          ctx.lineTo(W.w,W.h);ctx.closePath();ctx.fill();
        }
        ctx.globalAlpha=.35;ctx.strokeStyle="#ffd49b";ctx.lineWidth=3;
        for(let i=0;i<3;i++){const x=W.w*(.18+i*.31),y=W.h*(.61+(i%2)*.08);ctx.beginPath();ctx.moveTo(x-32,y+45);ctx.lineTo(x-32,y-8);ctx.quadraticCurveTo(x,y-60,x+32,y-8);ctx.lineTo(x+32,y+45);ctx.stroke();}
        ctx.restore();
      }else if(sector===3){
        // The Starfall: distant celestial citadel, floating spires and aurora.
        ctx.save();
        const base=W.h*.77;
        ctx.globalAlpha=.30;ctx.fillStyle="#173b59";ctx.strokeStyle="#a9fff0";ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(W.w*.55,base);ctx.lineTo(W.w*.55,base-110);ctx.lineTo(W.w*.61,base-110);ctx.lineTo(W.w*.61,base-190);ctx.lineTo(W.w*.67,base-190);ctx.lineTo(W.w*.67,base-125);ctx.lineTo(W.w*.73,base-125);ctx.lineTo(W.w*.73,base-165);ctx.lineTo(W.w*.79,base-165);ctx.lineTo(W.w*.79,base);ctx.closePath();ctx.fill();ctx.stroke();
        for(let i=0;i<18;i++){const x=(i*97+time*.012)%(W.w+20),y=(i*61+time*.025)%(W.h*.75);ctx.globalAlpha=.35+.4*Math.sin(time*.002+i)**2;ctx.fillStyle=i%2?"#b8fff3":"#ffe6b4";ctx.beginPath();ctx.arc(x,y,1.5+(i%3),0,Math.PI*2);ctx.fill();}
        ctx.restore();
      }
      ctx.restore();
      // Full painted environments for worlds 2–4, matched to the Lunar Gardens art direction.
      const worldArt=worldBackgrounds[W.level];
      if(W.level!==5&&worldArt&&worldArt.complete&&worldArt.naturalWidth){
        const scale=Math.max(W.w/worldArt.naturalWidth,W.h/worldArt.naturalHeight);
        const width=worldArt.naturalWidth*scale,height=worldArt.naturalHeight*scale;
        ctx.drawImage(worldArt,(W.w-width)/2,(W.h-height)/2,width,height);
      }else if(W.level===2){
        const cave=ctx.createLinearGradient(0,0,W.w,W.h);
        cave.addColorStop(0,"#09051b");cave.addColorStop(.55,"#241044");cave.addColorStop(1,"#09051b");
        ctx.fillStyle=cave;ctx.fillRect(0,0,W.w,W.h);
        for(let i=0;i<16;i++){
          const x=(i%8)*W.w/7+((i>7?1:-1)*37),baseY=W.h*(i%2?.82:.72);
          ctx.save();ctx.translate(x,baseY);ctx.fillStyle=i%2?"#a866d8":"#67d5d4";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=22;
          ctx.beginPath();ctx.moveTo(-28,25);ctx.lineTo(-10,-70-(i%4)*18);ctx.lineTo(8,-20);ctx.lineTo(24,-95-(i%3)*12);ctx.lineTo(32,25);ctx.closePath();ctx.fill();ctx.restore();
        }
      }else if(W.level===3){
        const desert=ctx.createLinearGradient(0,0,0,W.h);
        desert.addColorStop(0,"#40202d");desert.addColorStop(.65,"#9b4f52");desert.addColorStop(1,"#d18a63");
        ctx.fillStyle=desert;ctx.fillRect(0,0,W.w,W.h);
        ctx.fillStyle="#6d3944";
        ctx.beginPath();ctx.moveTo(0,W.h*.78);ctx.quadraticCurveTo(W.w*.22,W.h*.60,W.w*.48,W.h*.76);ctx.quadraticCurveTo(W.w*.72,W.h*.88,W.w,W.h*.67);ctx.lineTo(W.w,W.h);ctx.lineTo(0,W.h);ctx.fill();
        ctx.fillStyle="#bb7567";
        ctx.beginPath();ctx.moveTo(0,W.h*.88);ctx.quadraticCurveTo(W.w*.30,W.h*.72,W.w*.58,W.h*.86);ctx.quadraticCurveTo(W.w*.78,W.h*.96,W.w,W.h*.78);ctx.lineTo(W.w,W.h);ctx.lineTo(0,W.h);ctx.fill();
      }else if(W.level===4){
        const starfall=ctx.createLinearGradient(0,0,0,W.h);
        starfall.addColorStop(0,"#031426");starfall.addColorStop(.55,"#123b57");starfall.addColorStop(1,"#07101f");
        ctx.fillStyle=starfall;ctx.fillRect(0,0,W.w,W.h);
        for(let i=0;i<5;i++){
          ctx.save();ctx.strokeStyle=i%2?"#9dfff0":"#9baaff";ctx.lineWidth=14-i*2;ctx.globalAlpha=.18;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=24;
          ctx.beginPath();ctx.moveTo(-30,W.h*(.18+i*.09));ctx.bezierCurveTo(W.w*.28,W.h*(.05+i*.1),W.w*.62,W.h*(.30+i*.07),W.w+30,W.h*(.12+i*.1));ctx.stroke();ctx.restore();
        }
      }
      // Keep the extra ringed planet only as a fallback while a world illustration loads.
      if(W.level!==5&&(!worldArt||!worldArt.complete||!worldArt.naturalWidth)){
        const px=W.w*.82,py=W.h*.22;ctx.save();ctx.translate(px,py);ctx.globalAlpha=.78;ctx.strokeStyle=L.glow+"66";ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,65,18,-.25,0,Math.PI*2);ctx.stroke();const pg=ctx.createRadialGradient(-17,-20,3,0,0,48);pg.addColorStop(0,"#fff2e4");pg.addColorStop(1,L.planet);ctx.fillStyle=pg;ctx.beginPath();ctx.arc(0,0,39,0,Math.PI*2);ctx.fill();ctx.restore();
      }

      // Premium illustrated depth passes for worlds 1-4. These are layered over
      // the existing painted world assets and intentionally sit behind gameplay.
      if(sector===0){
        // Lunar Gardens: distant floating islands, blossom canopy, waterfalls,
        // luminous flowers and drifting petals.
        ctx.save();
        for(let i=0;i<5;i++){
          const ix=(i*W.w*.27-W.cat.x*.018)%(W.w+240)-120,iy=W.h*(.18+(i%3)*.09);
          ctx.globalAlpha=.38;ctx.fillStyle="#4d557f";
          ctx.beginPath();ctx.ellipse(ix,iy,92,19,-.08,0,Math.PI*2);ctx.fill();
          ctx.fillStyle="#263654";ctx.beginPath();ctx.moveTo(ix-70,iy+8);ctx.lineTo(ix-28,iy+58);ctx.lineTo(ix+18,iy+14);ctx.lineTo(ix+55,iy+48);ctx.lineTo(ix+68,iy+8);ctx.closePath();ctx.fill();
        }
        ctx.globalAlpha=.68;
        [-.02,.82].forEach((edge,j)=>{
          const tx=W.w*edge,ty=W.h*.82;
          ctx.fillStyle="#26352f";ctx.beginPath();ctx.moveTo(tx-28,ty+35);ctx.quadraticCurveTo(tx-38,ty-100,tx+8,ty-245);ctx.quadraticCurveTo(tx+48,ty-110,tx+28,ty+35);ctx.fill();
          ctx.fillStyle=j?"#df9dbd":"#eeafd0";
          for(let k=0;k<11;k++){const ax=tx+(k%5-2)*38+(j?-12:12),ay=ty-190+(k%3)*38;ctx.beginPath();ctx.arc(ax,ay,18+(k%3)*4,0,Math.PI*2);ctx.fill();}
          ctx.fillStyle="#ffd7ea";
          for(let k=0;k<18;k++){ctx.beginPath();ctx.arc(tx+(k%6-2.5)*26,ty-205+(k%3)*31,4+(k%2),0,Math.PI*2);ctx.fill();}
        });
        ctx.globalAlpha=.32;ctx.fillStyle="#bfeaff";
        [W.w*.28,W.w*.68].forEach((x,i)=>{
          ctx.beginPath();ctx.moveTo(x,W.h*.18);ctx.bezierCurveTo(x-18,W.h*.43,x+24,W.h*.63,x,W.h*.82);ctx.bezierCurveTo(x+18,W.h*.63,x-8,W.h*.43,x+10,W.h*.18);ctx.closePath();ctx.fill();
        });
        ctx.restore();
        for(let i=0;i<28;i++){
          const x=(i*113+time*.018*(i%2?1:-1))%(W.w+40)-20;
          const y=(i*67+time*.030*(.6+i%3*.18))%(W.h*.82)+35;
          ctx.save();ctx.translate(x,y);ctx.rotate(time*.001+i);ctx.globalAlpha=.22+.28*(.5+.5*Math.sin(time*.002+i));ctx.fillStyle=i%3?"#ffd8ec":"#fff0ba";
          ctx.beginPath();ctx.ellipse(0,0,5,2.5,i*.4,0,Math.PI*2);ctx.fill();ctx.restore();
        }
        for(let i=0;i<18;i++){
          const x=(i*83+37)%W.w,y=W.h*(.76+(i%4)*.045);
          ctx.globalAlpha=.45;ctx.fillStyle=i%2?"#87e0ca":"#ffd6a0";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=12;
          ctx.beginPath();ctx.arc(x,y,3+(i%3),0,Math.PI*2);ctx.fill();
        }
        ctx.globalAlpha=1;ctx.shadowBlur=0;
      }else if(sector===1){
        // Crystal Caverns: faceted mineral walls, stalactites, pools and
        // animated crystal light.
        ctx.save();
        ctx.fillStyle="rgba(10,5,35,.28)";ctx.fillRect(0,0,W.w,W.h);
        for(let i=0;i<22;i++){
          const x=(i*73-W.camX*.05)% (W.w+140)-70;
          const h=70+(i%6)*28;
          ctx.globalAlpha=.20+(i%4)*.08;
          ctx.fillStyle=i%3?"#54d7e8":"#b56cff";
          ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=18;
          ctx.beginPath();ctx.moveTo(x-h*.16,0);ctx.lineTo(x+h*.12,h);ctx.lineTo(x+h*.32,h*.74);ctx.lineTo(x+h*.48,0);ctx.closePath();ctx.fill();
        }
        ctx.shadowBlur=0;
        for(let i=0;i<10;i++){
          const x=i*W.w/9+(i%2)*35,y=W.h*(.78+(i%3)*.055);
          ctx.globalAlpha=.72;ctx.fillStyle=i%2?"#63e1dc":"#bc78ff";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=24;
          ctx.beginPath();ctx.moveTo(x-28,y+18);ctx.lineTo(x-12,y-105-(i%4)*28);ctx.lineTo(x+8,y-38);ctx.lineTo(x+29,y+18);ctx.closePath();ctx.fill();
          ctx.beginPath();ctx.moveTo(x-18,y+18);ctx.lineTo(x+5,y-50-(i%3)*20);ctx.lineTo(x+22,y+18);ctx.closePath();ctx.fillStyle="rgba(230,255,255,.32)";
        }
        const pool=ctx.createLinearGradient(0,W.h*.78,0,W.h);
        pool.addColorStop(0,"rgba(91,205,231,.72)");
        pool.addColorStop(1,"rgba(35,44,103,.88)");
        ctx.globalAlpha=.65;ctx.fillStyle=pool;
        ctx.beginPath();ctx.moveTo(0,W.h*.84);ctx.quadraticCurveTo(W.w*.25,W.h*.78,W.w*.5,W.h*.84);ctx.quadraticCurveTo(W.w*.76,W.h*.91,W.w,W.h*.82);ctx.lineTo(W.w,W.h);ctx.lineTo(0,W.h);ctx.fill();
        ctx.restore();
        for(let i=0;i<26;i++){const x=(i*131+time*.014)%W.w,y=(i*79+time*.025)%W.h;ctx.globalAlpha=.18+.25*(.5+.5*Math.sin(time*.002+i));ctx.fillStyle=i%2?"#86efff":"#d79cff";ctx.beginPath();ctx.arc(x,y,1.2+(i%3),0,Math.PI*2);ctx.fill();}
        ctx.globalAlpha=1;
      }else if(sector===2){
        // Solar Wastelands: enormous sun, monumental ruins, dunes, fissures
        // and meteor trails.
        ctx.save();
        const sunX=W.w*.74,sunY=W.h*.23;
        const sun=ctx.createRadialGradient(sunX,sunY,20,sunX,sunY,W.w*.19);
        sun.addColorStop(0,"#fffbd2");sun.addColorStop(.18,"#fff0a1");sun.addColorStop(.48,"rgba(255,164,72,.52)");sun.addColorStop(1,"rgba(255,116,64,0)");
        ctx.fillStyle=sun;ctx.beginPath();ctx.arc(sunX,sunY,W.w*.19,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha=.45;ctx.strokeStyle="#ffd18a";ctx.lineWidth=3;
        for(let i=0;i<16;i++){const a=i*Math.PI*2/16;ctx.beginPath();ctx.moveTo(sunX+Math.cos(a)*60,sunY+Math.sin(a)*60);ctx.lineTo(sunX+Math.cos(a)*(90+i%3*18),sunY+Math.sin(a)*(90+i%3*18));ctx.stroke();}
        ctx.globalAlpha=.55;
        for(let i=0;i<4;i++){
          const bx=W.w*(.12+i*.25),base=W.h*.78;
          ctx.fillStyle="#8f4f46";ctx.fillRect(bx-58,base-150,116,150);
          ctx.fillStyle="#d68a62";ctx.beginPath();ctx.moveTo(bx-86,base-150);ctx.lineTo(bx,base-210);ctx.lineTo(bx+86,base-150);ctx.closePath();ctx.fill();
          ctx.strokeStyle="#ffd18a";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(bx-86,base-150);ctx.lineTo(bx,base-210);ctx.lineTo(bx+86,base-150);ctx.stroke();
          ctx.fillStyle="#382839";ctx.fillRect(bx-22,base-88,44,88);
        }
        ctx.globalAlpha=.7;
        for(let i=0;i<3;i++){
          const x=(i*W.w*.38+W.w*.18+Math.sin(time*.0002+i)*20)%W.w,y=W.h*(.28+i*.12);
          ctx.fillStyle="#b87966";ctx.beginPath();ctx.moveTo(x-45,y+18);ctx.lineTo(x-18,y-38);ctx.lineTo(x+36,y+8);ctx.lineTo(x+58,y+24);ctx.closePath();ctx.fill();
        }
        ctx.restore();
        ctx.save();ctx.globalAlpha=.38;ctx.strokeStyle="#ffcf73";ctx.lineWidth=2;
        for(let i=0;i<5;i++){const y=W.h*(.68+i*.045);ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(W.w*.25,y+Math.sin(time*.001+i)*8,W.w*.72,y-Math.sin(time*.001+i)*8,W.w,y);ctx.stroke();}
        ctx.restore();
        for(let i=0;i<8;i++){const x=((time*.11+i*W.w*.27)%(W.w+180))-90,y=65+i*73;ctx.globalAlpha=.28;ctx.strokeStyle="#ffe6a5";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-55,y+22);ctx.stroke();}
        ctx.globalAlpha=1;
      }else if(sector===3){
        // Starfall: floating islands, waterfalls, aurora, planets and celestial
        // crystal architecture.
        ctx.save();
        const px=W.w*.78,py=W.h*.20;
        const planet=ctx.createRadialGradient(px-25,py-30,8,px,py,90);
        planet.addColorStop(0,"#fff6d5");planet.addColorStop(.36,"#89c8dd");planet.addColorStop(1,"#384c87");
        ctx.fillStyle=planet;ctx.beginPath();ctx.arc(px,py,75,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle="rgba(194,239,255,.7)";ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(px,py,130,25,-.18,0,Math.PI*2);ctx.stroke();
        for(let i=0;i<7;i++){
          const ix=i*W.w*.18-W.cat.x*.012,iy=W.h*(.31+(i%3)*.13);
          ctx.globalAlpha=.72;ctx.fillStyle=i%2?"#273f69":"#4a4778";
          ctx.beginPath();ctx.moveTo(ix-72,iy);ctx.quadraticCurveTo(ix,iy+18,ix+70,iy);ctx.lineTo(ix+38,iy+52);ctx.lineTo(ix-30,iy+48);ctx.closePath();ctx.fill();
          ctx.fillStyle="rgba(147,241,255,.55)";ctx.beginPath();ctx.moveTo(ix-18,iy+8);ctx.quadraticCurveTo(ix-8,iy+100,ix+12,iy+132);ctx.quadraticCurveTo(ix+30,iy+75,ix+28,iy+8);ctx.closePath();ctx.fill();
          ctx.fillStyle="#9cfff0";ctx.shadowColor="#9cfff0";ctx.shadowBlur=14;
          ctx.beginPath();ctx.moveTo(ix-55,iy-8);ctx.lineTo(ix-36,iy-64);ctx.lineTo(ix-18,iy-8);ctx.closePath();ctx.fill();
        }
        ctx.shadowBlur=0;
        ctx.globalCompositeOperation="screen";
        for(let i=0;i<5;i++){
          ctx.globalAlpha=.14;ctx.strokeStyle=i%2?"#75ffd9":"#b89cff";ctx.lineWidth=30-i*3;
          ctx.beginPath();ctx.moveTo(-20,W.h*(.12+i*.11));ctx.bezierCurveTo(W.w*.25,W.h*(.02+i*.12)+Math.sin(time*.0006+i)*25,W.w*.68,W.h*(.30+i*.07),W.w+20,W.h*(.10+i*.11));ctx.stroke();
        }
        ctx.restore();
        for(let i=0;i<30;i++){const x=(i*137+time*.018)%(W.w+30)-15,y=(i*71+time*.034)%W.h;ctx.globalAlpha=.25+.45*(.5+.5*Math.sin(time*.002+i));ctx.fillStyle=i%3?"#dffff8":"#ffe7ad";ctx.beginPath();ctx.arc(x,y,1+(i%2),0,Math.PI*2);ctx.fill();}
        ctx.globalAlpha=1;
      }
      // shooting stars
      for(let i=0;i<3;i++){const sx=((time*.12+i*W.w*.43)%(W.w+200))-100,sy=80+i*95;ctx.strokeStyle="#fff9";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-45,sy+20);ctx.stroke();}
    };
    const drawCastle=(time)=>{
      const start=worldBackgrounds[5];
      const camX=W.camX;
      const bg=ctx.createLinearGradient(0,0,0,W.h);
      bg.addColorStop(0,"#040a20");bg.addColorStop(.48,"#163159");bg.addColorStop(1,"#050817");
      ctx.fillStyle=bg;ctx.fillRect(0,0,W.w,W.h);

      // Painted celestial reference image anchors the distant palace while
      // architectural layers provide depth and readable gameplay space.
      if(start&&start.complete&&start.naturalWidth){
        ctx.save();ctx.globalAlpha=.48;
        const cover=Math.max(W.w/start.naturalWidth,W.h/start.naturalHeight);
        const iw=start.naturalWidth*cover,ih=start.naturalHeight*cover;
        ctx.drawImage(start,(W.w-iw)/2-(camX*.025),(W.h-ih)/2,iw,ih);
        ctx.restore();
      }

      // Volumetric moonlight and atmospheric depth.
      const moonX=W.w*.72-camX*.05;
      const beam=ctx.createLinearGradient(moonX,0,moonX,W.h);
      beam.addColorStop(0,"rgba(205,226,255,.34)");
      beam.addColorStop(.58,"rgba(153,158,255,.10)");
      beam.addColorStop(1,"rgba(91,65,150,0)");
      ctx.save();ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(moonX-90,0);ctx.lineTo(moonX+90,0);ctx.lineTo(moonX+260,W.h);ctx.lineTo(moonX-220,W.h);ctx.closePath();ctx.fill();ctx.restore();
      const haze=ctx.createRadialGradient(W.w*.5,W.h*.48,20,W.w*.5,W.h*.48,W.w*.7);
      haze.addColorStop(0,"rgba(153,134,222,.16)");
      haze.addColorStop(1,"rgba(8,8,45,0)");
      ctx.fillStyle=haze;ctx.fillRect(0,0,W.w,W.h);

      // Distant throne room.
      ctx.save();ctx.translate(-camX*.10,0);
      ctx.fillStyle="rgba(13,10,43,.78)";
      ctx.beginPath();ctx.moveTo(W.w*.38,W.h*.20);ctx.quadraticCurveTo(W.w*.50,W.h*.04,W.w*.62,W.h*.20);ctx.lineTo(W.w*.62,W.h*.70);ctx.lineTo(W.w*.38,W.h*.70);ctx.closePath();ctx.fill();
      ctx.strokeStyle="#d7b96b";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W.w*.38,W.h*.20);ctx.quadraticCurveTo(W.w*.50,W.h*.04,W.w*.62,W.h*.20);ctx.stroke();
      ctx.fillStyle="#8d72bd";ctx.beginPath();ctx.moveTo(W.w*.47,W.h*.58);ctx.lineTo(W.w*.50,W.h*.43);ctx.lineTo(W.w*.53,W.h*.58);ctx.closePath();ctx.fill();
      ctx.strokeStyle="#f0d88d";ctx.lineWidth=2;ctx.stroke();
      ctx.restore();

      // Massive layered Gothic arches and carved foreground columns.
      ctx.save();ctx.translate(-camX*.18,0);
      for(let i=-2;i<Math.ceil(W.w/270)+3;i++){
        const x=i*270+Math.sin(i)*18;
        ctx.strokeStyle="rgba(203,171,104,.72)";ctx.lineWidth=8;
        ctx.beginPath();ctx.moveTo(x+18,W.h*.82);ctx.lineTo(x+18,W.h*.19);ctx.quadraticCurveTo(x+18,W.h*.06,x+135,W.h*.06);ctx.quadraticCurveTo(x+252,W.h*.06,x+252,W.h*.19);ctx.lineTo(x+252,W.h*.82);ctx.stroke();
        ctx.strokeStyle="rgba(102,75,143,.95)";ctx.lineWidth=19;ctx.beginPath();ctx.moveTo(x+34,W.h*.82);ctx.lineTo(x+34,W.h*.23);ctx.quadraticCurveTo(x+34,W.h*.10,x+135,W.h*.10);ctx.quadraticCurveTo(x+236,W.h*.10,x+236,W.h*.23);ctx.lineTo(x+236,W.h*.82);ctx.stroke();
        ctx.strokeStyle="rgba(229,201,126,.52)";ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(x+34,W.h*.82);ctx.lineTo(x+34,W.h*.23);ctx.quadraticCurveTo(x+34,W.h*.10,x+135,W.h*.10);ctx.quadraticCurveTo(x+236,W.h*.10,x+236,W.h*.23);ctx.lineTo(x+236,W.h*.82);ctx.stroke();
        ctx.fillStyle="#20184a";
        ctx.beginPath();ctx.moveTo(x-8,W.h*.18);ctx.lineTo(x+34,W.h*.18);ctx.lineTo(x+34,W.h*.76);ctx.lineTo(x-16,W.h*.76);ctx.closePath();ctx.fill();
        ctx.fillStyle="#8068a5";
        for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(x+3,j*W.h*.11+W.h*.22);ctx.lineTo(x+17,j*W.h*.11+W.h*.18);ctx.lineTo(x+31,j*W.h*.11+W.h*.22);ctx.lineTo(x+17,j*W.h*.11+W.h*.27);ctx.closePath();ctx.fill();}
        ctx.fillStyle="#d1b968";ctx.fillRect(x-18,W.h*.18,60,10);ctx.fillRect(x-24,W.h*.76,72,12);
      }
      ctx.restore();

      // Tall stained-glass windows with phase-like lunar medallions.
      for(let i=0;i<6;i++){
        const wx=(i*330+100-camX*.28)%(W.w+520)-120;
        if(wx<-115||wx>W.w+115)continue;
        ctx.save();ctx.translate(wx,W.h*.25);
        ctx.fillStyle="#151343";ctx.beginPath();ctx.moveTo(-66,98);ctx.lineTo(-66,-42);ctx.quadraticCurveTo(0,-118,66,-42);ctx.lineTo(66,98);ctx.closePath();ctx.fill();
        ctx.strokeStyle="#d8bd70";ctx.lineWidth=5;ctx.stroke();
        ctx.strokeStyle="#8f78bc";ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(0,-103);ctx.lineTo(0,98);ctx.moveTo(-66,20);ctx.lineTo(66,20);ctx.moveTo(-66,-42);ctx.quadraticCurveTo(0,-4,66,-42);ctx.stroke();
        const pane=ctx.createRadialGradient(-10,-20,2,0,0,58);
        pane.addColorStop(0,"#fff4bd");pane.addColorStop(.18,"#a7d8ef");pane.addColorStop(.48,"#766bc1");pane.addColorStop(1,"rgba(44,35,112,.15)");
        ctx.fillStyle=pane;ctx.beginPath();ctx.arc(0,-18,50,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="rgba(255,255,255,.8)";
        for(let s=0;s<9;s++){const a=s*2.1,r=18+(s%3)*12;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r-18,1.3,0,Math.PI*2);ctx.fill();}
        ctx.restore();
      }

      // Chandeliers and crystals.
      for(let i=0;i<5;i++){
        const x=(i*390+210-camX*.36)%(W.w+520)-100;
        ctx.save();ctx.translate(x,20);
        ctx.strokeStyle="#d4b85f";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,92);ctx.stroke();
        ctx.strokeStyle="#b99655";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-48,96);ctx.quadraticCurveTo(0,145,48,96);ctx.stroke();
        ctx.fillStyle="#fff3b5";ctx.shadowColor="#ffd98a";ctx.shadowBlur=18;
        [-38,0,38].forEach(dx=>{ctx.beginPath();ctx.arc(dx,112+(dx?18:8),5,0,Math.PI*2);ctx.fill();});
        ctx.restore();
      }

      // Floating magical dust, kept behind platforms and the cat.
      for(let i=0;i<34;i++){
        const x=(i*197-camX*.14+Math.sin(time*.00025+i)*18)%(W.w+120)-60;
        const y=(i*83+time*.018*(i%3+1))%(W.h*.68)+35;
        ctx.globalAlpha=.15+.25*(.5+.5*Math.sin(time*.001+i));
        ctx.fillStyle=i%4?"#d8cff8":"#ffe7a2";ctx.beginPath();ctx.arc(x,y,i%5===0?2.2:1.1,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;

      W.castlePlatforms.forEach(p=>{
        const x=p.x-camX,y=p.y;
        if(x+p.w<-40||x>W.w+40)return;
        ctx.save();
        ctx.shadowColor=p.kind==="throne"?"#ffd87a":"#9f91dc";ctx.shadowBlur=p.kind==="throne"?18:10;
        const stone=ctx.createLinearGradient(0,y,0,y+p.h+18);
        stone.addColorStop(0,"#d8d2e7");stone.addColorStop(.10,"#756b91");stone.addColorStop(.30,"#383153");stone.addColorStop(1,"#17142e");
        ctx.fillStyle=stone;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+p.w,y);ctx.lineTo(x+p.w-8,y+p.h+16);ctx.lineTo(x+8,y+p.h+16);ctx.closePath();ctx.fill();
        ctx.shadowBlur=0;
        ctx.strokeStyle="#f1d37e";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+1);ctx.lineTo(x+p.w,y+1);ctx.stroke();
        ctx.strokeStyle="rgba(255,241,184,.42)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+12,y+7);ctx.lineTo(x+p.w-12,y+7);ctx.stroke();
        ctx.fillStyle="rgba(31,26,57,.65)";
        for(let sx=x+38;sx<x+p.w-18;sx+=52){ctx.beginPath();ctx.moveTo(sx,y+9);ctx.lineTo(sx+18,y+9);ctx.lineTo(sx+12,y+p.h*.55);ctx.lineTo(sx+5,y+p.h*.55);ctx.closePath();ctx.fill();}
        ctx.strokeStyle="rgba(255,220,137,.65)";ctx.lineWidth=1;
        ctx.beginPath();ctx.arc(x+p.w*.5,y+p.h*.18,13,0,Math.PI*2);ctx.moveTo(x+p.w*.5-8,y+p.h*.18);ctx.lineTo(x+p.w*.5+8,y+p.h*.18);ctx.moveTo(x+p.w*.5,y+p.h*.18-8);ctx.lineTo(x+p.w*.5,y+p.h*.18+8);ctx.stroke();
        ctx.restore();
      });

      W.castlePhases.forEach((p,i)=>{
        if(p.collected)return;
        const x=p.x-camX,y=p.y+Math.sin(time*.002+i*.73)*5;
        if(x<-70||x>W.w+70)return;
        ctx.save();ctx.translate(x,y);
        const halo=ctx.createRadialGradient(0,0,5,0,0,38);
        halo.addColorStop(0,"rgba(255,247,205,.70)");
        halo.addColorStop(.45,"rgba(255,216,137,.22)");
        halo.addColorStop(1,"rgba(255,216,137,0)");
        ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,38,0,Math.PI*2);ctx.fill();
        ctx.shadowColor="#fff1ad";ctx.shadowBlur=22;
        drawMoon(ctx,0,0,17,p.phase,"#fff1ad",time*.00018+i*.12);
        ctx.shadowBlur=0;
        for(let k=0;k<5;k++){
          const a=time*.0011+i+k*1.35,r=25+(k%2)*8;
          ctx.fillStyle=k%2?"#fff1ae":"#d8d5ff";ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a*.7)*r,1.2,0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
      });
      ctx.globalAlpha=1;
    };
    const drawCastleCat=(screenY)=>{
      const c=W.cat,catPose=!c.grounded&&c.vy>2?"fall":c.grounded&&Math.abs(c.vx)>1?"run":c.pose;
      const catImage=catImages[catPose]||catImages.idle;
      ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
      if(catImage.complete&&catImage.naturalWidth){
        const width=Math.max(142,Math.min(168,W.w*.105)),height=width*catImage.naturalHeight/catImage.naturalWidth;
        ctx.translate(c.x-W.camX,screenY);ctx.scale(c.dir,1);ctx.drawImage(catImage,-width/2,-height+31,width,height);
      }else drawCat(ctx,c.x-W.camX,screenY,1.05,catPose,frame,c.dir);
      ctx.restore();
    };
    const render=(time)=>{
      drawBackground(time);
      if(W.castleMode){
        drawCastle(time);
        if(W.castleComplete&&celestialKingdomEnd.complete&&celestialKingdomEnd.naturalWidth){
          const scale=Math.max(W.w/celestialKingdomEnd.naturalWidth,W.h/celestialKingdomEnd.naturalHeight);
          const width=celestialKingdomEnd.naturalWidth*scale,height=celestialKingdomEnd.naturalHeight*scale;
          ctx.save();ctx.globalAlpha=.78;ctx.drawImage(celestialKingdomEnd,(W.w-width)/2,(W.h-height)/2,width,height);ctx.restore();
        }
        drawCastleCat(W.cat.y);
        return;
      }
      if(W.finalSequence&&starfallFinale.complete&&starfallFinale.naturalWidth){
        const scale=Math.max(W.w/starfallFinale.naturalWidth,W.h/starfallFinale.naturalHeight);
        const width=starfallFinale.naturalWidth*scale,height=starfallFinale.naturalHeight*scale;
        ctx.drawImage(starfallFinale,(W.w-width)/2,(W.h-height)/2,width,height);
      }
      const L=LEVELS[Math.min(LEVELS.length-1,Math.max(0,W.level-1))],cam=W.cam;
      // far floating moon landscape
      ctx.save();ctx.globalAlpha=.24;ctx.fillStyle=L.planet;ctx.beginPath();ctx.ellipse(W.w*.18,W.h+65, W.w*.45,130,0,Math.PI,Math.PI*2);ctx.fill();ctx.restore();
      W.platforms.forEach(p=>{
        const sy=p.y-cam+Math.sin(time*.0014+p.idx*.73)*3;if(sy<-100||sy>W.h+100)return;
        const phaseImage=phaseImages[p.phase%phaseImages.length];
        ctx.save();
        ctx.translate(p.x,sy);
        ctx.rotate(Math.sin(time*.0007+p.idx)*.035);
        const platformWidth=Math.max(128,Math.min(174,W.w*.105));
        ctx.shadowColor=L.glow;ctx.shadowBlur=sectorGlow(W.level);
        if(phaseImage.complete&&phaseImage.naturalWidth){
          const width=platformWidth,height=width*phaseImage.naturalHeight/phaseImage.naturalWidth;
          const breath=1+Math.sin(time*.0018+p.idx*.61)*.006;
          ctx.scale(breath,breath);
          ctx.drawImage(phaseImage,-width/2,-height/2,width,height);
          ctx.scale(1/breath,1/breath);
          ctx.save();
          ctx.globalAlpha=.18+.10*(.5+.5*Math.sin(time*.0022+p.idx));
          ctx.globalCompositeOperation="screen";
          const glint=ctx.createLinearGradient(-width*.55,-height*.2,width*.55,height*.2);
          glint.addColorStop(0,"rgba(255,255,255,0)");
          glint.addColorStop(.48,"rgba(255,249,210,.85)");
          glint.addColorStop(.54,"rgba(255,255,255,.25)");
          glint.addColorStop(1,"rgba(255,255,255,0)");
          ctx.fillStyle=glint;
          ctx.beginPath();ctx.ellipse(width*(.18+.12*Math.sin(time*.0018+p.idx)),-height*.18,width*.16,height*.48,-.7,0,Math.PI*2);ctx.fill();
          ctx.restore();
        }else{
          ctx.shadowBlur=0;
          drawMoon(ctx,0,-5,36,p.phase,L.glow,p.rot+time*.00012);
        }
        ctx.shadowBlur=0;
        ctx.font="700 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
        const labelY=Math.max(65,(phaseImage.naturalHeight||224)*.48);
        const labelWidth=ctx.measureText(PHASES[p.phase]).width+16;
        ctx.globalAlpha=.96;
        const labelGradient=ctx.createLinearGradient(-labelWidth/2,0,labelWidth/2,0);
        const shine=.5+.5*Math.sin(time*.0022+p.idx);
        labelGradient.addColorStop(0,"rgba(255,250,225,.96)");
        labelGradient.addColorStop(Math.max(.05,shine-.08),"rgba(255,255,255,.98)");
        labelGradient.addColorStop(Math.min(.95,shine+.08),"rgba(224,209,255,.96)");
        labelGradient.addColorStop(1,"rgba(255,241,194,.96)");
        ctx.fillStyle=labelGradient;
        ctx.beginPath();ctx.roundRect(-labelWidth/2,labelY-9,labelWidth,18,9);ctx.fill();
        ctx.strokeStyle="rgba(255,248,215,.95)";ctx.lineWidth=1;ctx.stroke();
        ctx.fillStyle="#1b1740";ctx.shadowColor="rgba(255,255,255,.9)";ctx.shadowBlur=2;ctx.fillText(PHASES[p.phase],0,labelY);ctx.shadowBlur=0;ctx.restore();
      });
      W.particles=W.particles.filter(p=>p.life>0);W.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.life--;ctx.globalAlpha=Math.max(0,p.life/50);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      // Draw the vignette behind the character so it cannot tint or wash out the cat.
      const vg=ctx.createRadialGradient(W.w/2,W.h/2,W.h*.25,W.w/2,W.h/2,W.w*.75);vg.addColorStop(0,"#0000");vg.addColorStop(1,"#03051688");ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.fillStyle=vg;ctx.fillRect(0,0,W.w,W.h);
      const cat=W.cat,screenY=cat.y-cam;
      let catPose=cat.pose;
      if(!cat.grounded&&cat.vy>2)catPose="fall";
      else if(cat.grounded&&Math.abs(cat.vx)>1)catPose="run";
      const catImage=catImages[catPose]||catImages.idle;
      ctx.save();
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation="source-over";
      ctx.filter="none";
      ctx.shadowBlur=0;
      if(catImage.complete&&catImage.naturalWidth){
        const width=Math.max(142,Math.min(168,W.w*.105)),height=width*catImage.naturalHeight/catImage.naturalWidth;
        ctx.translate(cat.x,screenY);
        ctx.scale(cat.dir,1);
        ctx.drawImage(catImage,-width/2,-height+31,width,height);
      }else{
        drawCat(ctx,cat.x,screenY,1.05,cat.pose,frame,cat.dir);
      }
      ctx.restore();
    };
    const updateCastle=dt=>{
      if(W.castleComplete)return;
      const c=W.cat,left=keys.ArrowLeft||keys.a||keys.A,right=keys.ArrowRight||keys.d||keys.D;
      if(c.grounded&&W.support){
        if(c.x<W.support.x-20||c.x>W.support.x+W.support.w+20){c.grounded=false;W.support=null;}
        else{c.y=W.support.y-31;c.vy=0;}
      }
      if(left||right){W.autoTarget=null;c.vx+=(left?-0.82:0.82)*dt;c.dir=left?-1:1;}
      c.vx*=Math.pow(.82,dt);c.vx=Math.max(-7.2,Math.min(7.2,c.vx));c.x+=c.vx*dt;
      c.x=Math.max(18,Math.min(1680,c.x));
      const oldBottom=c.y+31;
      if(!c.grounded){c.vy+=.48*dt;c.y+=c.vy*dt;}
      if(!c.grounded&&c.vy>0){
        const newBottom=c.y+31;
        for(let platformIndex=0;platformIndex<W.castlePlatforms.length;platformIndex++){
          if(platformIndex<(W.takeoffCastleIndex||0))continue;
          const p=W.castlePlatforms[platformIndex];
          if(oldBottom<=p.y+3&&newBottom>=p.y&&c.x+24>p.x&&c.x-24<p.x+p.w){
            c.y=p.y-31;c.vy=0;c.grounded=true;W.support=p;W.checkpoint=p;c.pose="land";break;
          }
        }
      }
      if(c.y>W.h+70){
        const safe=W.checkpoint||W.castlePlatforms[0];
        c.x=Math.max(safe.x+35,Math.min(safe.x+safe.w-35,c.x));c.y=safe.y-31;c.vx=0;c.vy=0;c.grounded=true;c.pose="land";W.support=safe;
        setMessage("SAFE RETURN · KEEP GOING");setTimeout(()=>setMessage(""),900);
      }
      if(c.grounded)c.pose=Math.abs(c.vx)>1?"run":"idle";
      W.castlePhases.forEach(p=>{
        if(p.collected)return;
        if(Math.abs(c.x-p.x)<38&&Math.abs(c.y-p.y)<55){
          p.collected=true;
          if(!W.phaseCollection.includes(p.phase)){
            W.phaseCollection=[...W.phaseCollection,p.phase].sort((a,b)=>a-b);setPhaseCollection(W.phaseCollection);
            setMessage("MOON PHASE FOUND · "+PHASES[p.phase]);setTimeout(()=>setMessage(""),1100);
          }
        }
      });
      const finalPlatform=W.castlePlatforms[W.castlePlatforms.length-1];
      if(W.phaseCollection.length===8&&c.x>finalPlatform.x+finalPlatform.w*.72&&c.grounded){
        W.castleComplete=true;W.finalSequence=true;W.finalStart=performance.now();c.vx=0;c.pose="idle";
        c.x=finalPlatform.x+finalPlatform.w/2;c.y=finalPlatform.y-31;c.grounded=true;c.support=finalPlatform;
        W.camX=Math.max(0,Math.min(1800-W.w,c.x-W.w/2));
        setMessage("✦ CELESTIAL KINGDOM COMPLETE · MOON DUST ODYSSEY ✦");
      }
      W.camX+=(Math.max(0,Math.min(1800-W.w,c.x-W.w*.38))-W.camX)*.08;
    };
    const update=dt=>{
      if(W.castleMode){updateCastle(dt);return;}
      if(W.finalSequence){
        const c=W.cat,doorX=W.w*.56;
        if(c.x<doorX-48){c.x=Math.min(doorX-48,c.x+2.7*dt);c.dir=1;c.pose="run";}
        else{c.pose="idle";if(performance.now()-W.finalStart>2600)setMessage("✦ MOON DUST ODYSSEY COMPLETE ✦");}
        return;
      }
      if(!W.started||W.dead)return;
      const c=W.cat;const left=keys.ArrowLeft||keys.a||keys.A,right=keys.ArrowRight||keys.d||keys.D;
      if(c.grounded&&W.support){if(Math.abs(c.x-W.support.x)<(W.support.radius||78)+14){c.y=W.support.y-30;c.vy=0;}else{c.grounded=false;W.support=null;}}
      if(left||right){
        W.autoTarget=null;
        if(left){c.vx-=.82*dt;c.dir=-1;}
        if(right){c.vx+=.82*dt;c.dir=1;}
      }else if(!c.grounded&&W.autoTarget){
        const desired=Math.max(-7.8,Math.min(7.8,(W.autoTarget.x-c.x)/11));
        c.vx+=(desired-c.vx)*.28*dt;
        if(Math.abs(desired)>.15)c.dir=desired<0?-1:1;
      }
      // Preserve momentum so the cat can cross the wider gaps between moon platforms.
      c.vx*=Math.pow(.96,dt);c.vx=Math.max(-8.2,Math.min(8.2,c.vx));c.x+=c.vx*dt;
      if(c.x<24){c.x=24;c.vx=Math.abs(c.vx)*.45;}if(c.x>W.w-24){c.x=W.w-24;c.vx=-Math.abs(c.vx)*.45;}
      const oldY=c.y;if(!c.grounded){c.vy+=.48*dt;c.y+=c.vy*dt;}
      if(!c.grounded&&c.vy>0){for(const p of W.platforms){if(oldY+25<=p.y+2&&c.y+25>=p.y+2&&Math.abs(c.x-p.x)<(p.radius||78)+24){c.y=p.y-30;c.vy=0;c.grounded=true;W.support=p;W.checkpoint=p;c.pose="land";W.autoTarget=null;burst(c.x,c.y+28,LIGHT());W.score++;setScore(W.score);if(W.score%5===0){W.dust++;setDust(W.dust);}
            const landedPhase=p.phase;
            if(!W.phaseCollection.includes(landedPhase)){
              W.phaseCollection=[...W.phaseCollection,landedPhase].sort((a,b)=>a-b);
              setPhaseCollection(W.phaseCollection);
              if(W.phaseCollection.length===8){
                if(W.level<LEVELS.length){
                  W.level+=1;setLevel(W.level);W.phaseCollection=[];setPhaseCollection([]);
                  const unlocked=LEVELS[W.level-1];
                  if(W.level===5){setupCastle();W.phaseCollection=[];setPhaseCollection([]);}
                  else makePlatforms();
                  setMessage("✦ WORLD DISCOVERED · "+unlocked.name+" ✦");
                  burst(c.x,c.y-18,unlocked.glow);
                  setTimeout(()=>setMessage(""),2600);
                }else{
                  W.finalSequence=true;W.finalStart=performance.now();
                  W.autoTarget=null;W.cat.vx=0;W.cat.vy=0;W.cat.grounded=true;W.cat.pose="run";
                  setMessage("ALL MOON PHASES FOUND · THE STARFALL GATE IS OPEN");
                }
              }else{
                setMessage("MOON PHASE FOUND · "+PHASES[landedPhase]);
                setTimeout(()=>setMessage(""),1100);
              }
            }break;}}}
      if(c.grounded){c.pose="idle";const below=W.platforms.filter(p=>p.y>c.y+80).sort((a,b)=>a.y-b.y)[0];if(below&&W.platforms[W.platforms.length-1].y>W.cam+W.h+100){
        W.platforms=W.platforms.filter(p=>p.y<W.cam+W.h+180);
        const route=[.12,.31,.50,.68,.84,.69,.48,.27,.15,.34,.55,.74,.88,.66,.44,.23,.12,.36,.58,.78];
        for(let i=0;i<6;i++){
          const idx=W.platforms.length?W.platforms[W.platforms.length-1].idx+1:W.score+i;
          const desiredX=Math.max(76,Math.min(W.w-76,W.w*route[idx%route.length]));
          const last=W.platforms[W.platforms.length-1];
          const maxStep=Math.min(132,Math.max(68,W.w*.20));
          const x=Math.max(76,Math.min(W.w-76,last.x+Math.max(-maxStep,Math.min(maxStep,desiredX-last.x))));
          W.platforms.push({x,y:last.y-104,phase:idx%8,idx,rot:(idx%2?-.08:.08),radius:78});
        }
      }}
      const target=Math.min(0,c.y-W.h*.62);W.cam+=(target-W.cam)*.09;
      // A fall is measured against the last safe landing, because the camera follows the player.
      const safe=W.checkpoint||W.platforms[0];
      if(safe&&c.y>safe.y+W.h*1.05){
        W.lives--;setLives(W.lives);
        if(W.lives<=0){W.dead=true;setMessage("THE STARS CAN WAIT · TAP TO TRY AGAIN");}
        else{
          c.x=safe.x;c.y=safe.y-30;c.vx=0;c.vy=0;c.grounded=true;c.pose="land";
          W.support=safe;W.autoTarget=null;W.cam=Math.min(0,safe.y-W.h*.62);
          setMessage("A LITTLE STARDUST RESET");setTimeout(()=>setMessage(""),1100);
        }
      }
    };
    const LIGHT=()=>LEVELS[Math.min(LEVELS.length-1,Math.max(0,W.level-1))].glow;
    const loop=time=>{raf=requestAnimationFrame(loop);const dt=Math.min(2.2,(time-last)/16.67||1);last=time;frame++;update(dt);render(time);};raf=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",onUp);canvas.removeEventListener("pointerdown",onTap);};
  },[]);
  const leap=()=>{const ev=new KeyboardEvent("keydown",{key:" ",code:"Space"});window.dispatchEvent(ev);};
  const pressDirection=(key,direction)=>{
    const ev=new KeyboardEvent("keydown",{key:direction||key});
    window.dispatchEvent(ev);
  };
  const releaseDirection=(key,direction)=>{
    const ev=new KeyboardEvent("keyup",{key:direction||key});
    window.dispatchEvent(ev);
  };
  const L=LEVELS[Math.min(LEVELS.length-1,Math.max(0,level-1))];
  return <div style={{position:"relative",width:"100%",height:"100%",overflow:"hidden",background:"#090d24",color:"#fff",fontFamily:"Georgia,serif"}}>
    <style>{`
      .touch-controls{display:none}
      .desktop-leap{display:block}
      @media (pointer:coarse),(max-width:900px){
        .touch-controls{display:flex}
        .desktop-leap{display:none}
        .journey-panel{
          top:118px !important;
          left:8px !important;
          max-width:150px !important;
          gap:3px !important;
          padding:6px 8px !important;
          font-size:8px !important;
          border-radius:10px !important;
        }
        .journey-panel button{font-size:8px !important;padding:0 !important;line-height:1.12}
        .journey-panel .journey-phase-grid{gap:3px !important}
        .journey-panel .journey-phase-grid div{height:6px !important}
      }
    `}</style>
    <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%",touchAction:"none"}}/>
    <div style={{position:"absolute",top:12,left:0,right:0,padding:"0 2.4%",display:"grid",gridTemplateColumns:"1fr 1.2fr 1fr",alignItems:"start",gap:10,pointerEvents:"none"}}>
      <div style={{justifySelf:"start",fontFamily:"Georgia,serif",fontStyle:"italic",fontWeight:700,fontSize:"clamp(20px,3.2vw,42px)",lineHeight:.9,color:"#eafaff",textShadow:"0 0 14px #84cfff,0 2px 3px #10213f"}}>
        Moon Dust<br/>Odyssey <span style={{color:"#ffd978"}}>☾</span>
      </div>
      <div style={{justifySelf:"center",minWidth:"min(100%,310px)",textAlign:"center",padding:"7px 20px 8px",border:"2px solid #e8bd68",borderRadius:24,background:"linear-gradient(90deg,#09172fd9,#153759d9,#09172fd9)",boxShadow:"0 0 18px #57b8df66",color:"#effaff"}}>
        <div style={{fontSize:"clamp(14px,1.7vw,22px)",fontWeight:700,letterSpacing:".04em"}}>Level {level} – {L.name}</div>
        <div style={{fontSize:"clamp(9px,1vw,12px)",marginTop:2,color:"#fff8dd",fontStyle:"italic",textShadow:"0 1px 3px #09091d"}}>{L.subtitle}</div>
        <div style={{fontSize:"clamp(8px,.9vw,10px)",marginTop:2,color:"#fff0d0"}}>{level===LEVELS.length?"FINAL WORLD · "+(score%8)+"/8 landings":(8-(score%8))+" landings to next world"}</div>
        <div style={{display:"flex",justifyContent:"center",gap:10,marginTop:5,fontSize:18,color:"#ead5ff"}}>{["●","◔","◑","◕","●","◕","◑","◔"].map((p,i)=><span key={i} style={{opacity:i===(score%8)?.98:.5,textShadow:i===(score%8)?"0 0 10px #e8c4ff":"none"}}>{p}</span>)}</div>
      </div>
      <div style={{justifySelf:"end",display:"flex",alignItems:"center",gap:8,fontFamily:"Georgia,serif",fontSize:"clamp(12px,1.5vw,19px)"}}>
        <span style={{padding:"8px 12px",border:"1px solid #bddff099",borderRadius:22,background:"#09172fcc",whiteSpace:"nowrap"}}>✧ {dust*48+score*12}</span>
        <span style={{padding:"8px 12px",border:"1px solid #bddff099",borderRadius:22,background:"#09172fcc",whiteSpace:"nowrap"}}>☾ {7850+score*25}</span>
        <span style={{color:"#ff79bd",fontSize:"clamp(19px,2.4vw,30px)",letterSpacing:2,whiteSpace:"nowrap"}}>{"♥".repeat(lives)}</span>
      </div>
    </div>
    <div style={{position:"absolute",top:level>1?104:102,left:"50%",transform:"translateX(-50%)",width:"min(280px,38vw)",height:4,borderRadius:8,background:"#ffffff35",overflow:"hidden",pointerEvents:"none"}}>
      <div style={{height:"100%",width:(score%8)/8*100+"%",background:L.accent,boxShadow:"0 0 12px "+L.glow,transition:"width .3s"}}/>
    </div>
    <div className="journey-panel" style={{position:"absolute",left:14,top:"38%",display:"grid",gap:6,padding:"10px 12px",border:"1px solid #91bddc88",borderRadius:14,background:"#07152bcc",color:"#eefaff",fontFamily:"Georgia,serif",fontSize:"clamp(9px,1vw,12px)",pointerEvents:"auto",maxWidth:190}}>
      <div style={{fontWeight:800,letterSpacing:"0.12em",color:"#f4d28e",marginBottom:2}}>YOUR JOURNEY</div>
      {LEVELS.map((item,i)=><button key={item.name} type="button" onClick={()=>gameRef.current?.resetLevel?.(i+1)} title={"Play "+item.name} style={{border:0,background:"transparent",padding:"1px 0",textAlign:"left",fontFamily:"Georgia,serif",fontSize:"inherit",cursor:"pointer",opacity:level===i+1?1:.82,color:level===i+1?item.accent:"#eefaff",fontWeight:level===i+1?800:500}}>{level>i+1?"✓":level===i+1?"✦":"○"} {i+1}. {item.name}</button>)}
      <div style={{height:1,background:"#e8bd6855",margin:"4px 0"}}/>
      <div style={{fontWeight:800,color:"#f4d28e"}}>MOON PHASES · {phaseCollection.length}/8</div>
      <div className="journey-phase-grid" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:5}}>
        {PHASES.map((phase,i)=><div key={phase} title={phase} style={{height:9,borderRadius:9,background:phaseCollection.includes(i)?LEVELS[level-1].glow:"#ffffff25",boxShadow:phaseCollection.includes(i)?"0 0 9px "+LEVELS[level-1].glow:"none",border:"1px solid #ffffff35"}}/>)}
      </div>
    </div>
    {message&&<div style={{position:"absolute",left:"50%",top:"43%",transform:"translate(-50%,-50%)",width:"90%",textAlign:"center",fontWeight:900,letterSpacing:"0.1em",fontSize:"clamp(16px,3vw,27px)",fontFamily:"Georgia,serif",color:"#24183f",WebkitTextStroke:"0.35px #fff8dc",textShadow:"0 1px 0 #fff8dc,0 2px 8px rgba(255,248,220,.9)"}}>{message}</div>}
    <div style={{position:"absolute",bottom:17,left:"50%",transform:"translateX(-50%)",textAlign:"center",width:"min(90%,520px)",pointerEvents:"none"}}>
      <div style={{display:"inline-block",padding:"8px 16px",borderRadius:99,background:"#10294bbb",border:"1px solid #b9e4ff88",fontSize:11,color:"#effaff",fontFamily:"system-ui",letterSpacing:" .04em"}}>← → MOVE　·　SPACE / ↑ LEAP　·　LAND ON THE MOON PHASES</div>
      <div style={{fontSize:10,color:"#e0d1ff",marginTop:7,fontFamily:"system-ui"}}>{L.mechanic} · Find all 8 unique moon phases to unlock the next world</div>
    </div>
    <button className="desktop-leap" onClick={leap} aria-label="Leap" style={{position:"absolute",right:24,bottom:24,border:"2px solid #ffe0ff",borderRadius:"50%",width:88,height:88,background:"radial-gradient(circle at 35% 25%,#ffdfff,#9c61d5 72%,#49276e)",color:"#fff",fontSize:32,boxShadow:"0 0 22px #efb7ff, inset 0 0 12px #fff8",touchAction:"manipulation"}}>🐾</button>
    <div className="touch-controls" style={{position:"absolute",left:16,right:16,bottom:20,zIndex:20,justifyContent:"space-between",alignItems:"center",pointerEvents:"none"}}>
      <div style={{display:"flex",gap:10,pointerEvents:"auto"}}>
        {[
          {label:"‹",key:"ArrowLeft",direction:"ArrowLeft"},
          {label:"›",key:"ArrowRight",direction:"ArrowRight"}
        ].map(control=><button
          key={control.key}
          aria-label={control.key==="ArrowLeft"?"Move back":"Move forward"}
          onPointerDown={e=>{e.preventDefault();pressDirection(control.key,control.direction);e.currentTarget.setPointerCapture?.(e.pointerId);}}
          onPointerUp={()=>releaseDirection(control.key,control.direction)}
          onPointerCancel={()=>releaseDirection(control.key,control.direction)}
          onPointerLeave={()=>releaseDirection(control.key,control.direction)}
          style={{width:68,height:68,border:"2px solid #cdefff",borderRadius:"50%",background:"rgba(7,28,58,.92)",color:"#fff",fontSize:42,lineHeight:"58px",boxShadow:"0 0 18px #57b8df88",touchAction:"none",userSelect:"none"}}
        >{control.label}</button>)}
      </div>
      <button
        aria-label="Leap"
        onPointerDown={e=>{e.preventDefault();leap();}}
        style={{width:78,height:78,border:"2px solid #cdefff",borderRadius:"50%",background:"radial-gradient(circle at 35% 25%,#d9efff,#3f78a8 72%,#173a60)",color:"#fff",fontSize:30,boxShadow:"0 0 22px #57b8df,inset 0 0 12px #fff8",pointerEvents:"auto",touchAction:"none",userSelect:"none"}}
      >🐾</button>
    </div>
  </div>;
}
