import React, { useEffect, useRef, useState } from "react";

const LEVELS = [
  { name:"LUNAR GARDENS", subtitle:"The enchanted blossom path", sky:"#10132f", haze:"#554c91", glow:"#b8c7ff", planet:"#777eae", accent:"#d9c8ff", mechanic:"Gentle path · collect stardust" },
  { name:"CRYSTAL CAVERNS", subtitle:"The singing crystal tunnels", sky:"#1b1237", haze:"#754b9b", glow:"#efaaff", planet:"#9275b9", accent:"#f4c4ff", mechanic:"Crystal clusters · wider safe landings" },
  { name:"SOLAR WASTELANDS", subtitle:"Across the amber sky", sky:"#32172c", haze:"#b46a72", glow:"#ffd09b", planet:"#bd816f", accent:"#ffe0ae", mechanic:"Meteor showers · watch the glowing sky" },
  { name:"THE STARFALL", subtitle:"The final bridge between stars", sky:"#071f32", haze:"#347f91", glow:"#9dfff0", planet:"#5e9eaa", accent:"#b9fff3", mechanic:"Aurora winds · master your leaps" }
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
    const W={w:innerWidth,h:innerHeight,dpr:1,cam:0,cat:{x:0,y:0,vx:0,vy:0,pose:"idle",grounded:true,dir:1},platforms:[],particles:[],stars:[],score:0,level:1,dust:0,lives:3,dead:false,started:false,checkpoint:null,phaseCollection:[],finalSequence:false,finalStart:0};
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
      4:loadImage("starfall-background.png")
    };
    const starfallFinale=loadImage("starfall-finale.png");
    const phaseImages=PHASE_ASSETS.map(loadImage);
    const catImages=Object.fromEntries(Object.entries(CAT_ASSETS).map(([pose,name])=>[pose,loadImage(name)]));
    const makePlatforms=()=>{
      W.platforms=[];
      const base=W.h-150;
      // A deliberate, readable diagonal route across the screen (not random vertical spawning).
      const route=[.16,.29,.43,.57,.71,.83,.69,.54,.39,.24,.13,.27,.42,.57,.72,.84,.70,.55,.40,.25];
      let previousX=Math.max(76,Math.min(W.w-76,W.w*route[0]));
      const maxStep=Math.min(132,Math.max(68,W.w*.20));
      for(let i=0;i<route.length;i++){
        const desiredX=Math.max(76,Math.min(W.w-76,W.w*route[i]));
        const x=i===0?desiredX:Math.max(76,Math.min(W.w-76,previousX+Math.max(-maxStep,Math.min(maxStep,desiredX-previousX))));
        previousX=x;
        W.platforms.push({x,y:base-i*94,phase:i%8,idx:i,rot:(i%2?-.08:.08),radius:78});
      }
      W.cat.x=W.platforms[0].x;W.cat.y=base-30;W.cat.vx=0;W.cat.vy=0;W.cat.grounded=true;W.support=W.platforms[0];W.checkpoint=W.platforms[0];W.cam=0;
    };
    makePlatforms();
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
      if(worldArt&&worldArt.complete&&worldArt.naturalWidth){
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
      if(!worldArt||!worldArt.complete||!worldArt.naturalWidth){
        const px=W.w*.82,py=W.h*.22;ctx.save();ctx.translate(px,py);ctx.globalAlpha=.78;ctx.strokeStyle=L.glow+"66";ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,65,18,-.25,0,Math.PI*2);ctx.stroke();const pg=ctx.createRadialGradient(-17,-20,3,0,0,48);pg.addColorStop(0,"#fff2e4");pg.addColorStop(1,L.planet);ctx.fillStyle=pg;ctx.beginPath();ctx.arc(0,0,39,0,Math.PI*2);ctx.fill();ctx.restore();
      }
      // shooting stars
      for(let i=0;i<3;i++){const sx=((time*.12+i*W.w*.43)%(W.w+200))-100,sy=80+i*95;ctx.strokeStyle="#fff9";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-45,sy+20);ctx.stroke();}
    };
    const render=(time)=>{
      drawBackground(time);
      if(W.finalSequence&&starfallFinale.complete&&starfallFinale.naturalWidth){
        const scale=Math.max(W.w/starfallFinale.naturalWidth,W.h/starfallFinale.naturalHeight);
        const width=starfallFinale.naturalWidth*scale,height=starfallFinale.naturalHeight*scale;
        ctx.drawImage(starfallFinale,(W.w-width)/2,(W.h-height)/2,width,height);
      }
      const L=LEVELS[Math.min(LEVELS.length-1,Math.max(0,W.level-1))],cam=W.cam;
      // far floating moon landscape
      ctx.save();ctx.globalAlpha=.24;ctx.fillStyle=L.planet;ctx.beginPath();ctx.ellipse(W.w*.18,W.h+65, W.w*.45,130,0,Math.PI,Math.PI*2);ctx.fill();ctx.restore();
      W.platforms.forEach(p=>{
        const sy=p.y-cam;if(sy<-100||sy>W.h+100)return;
        const phaseImage=phaseImages[p.phase%phaseImages.length];
        ctx.save();
        ctx.translate(p.x,sy);
        ctx.rotate(Math.sin(time*.0007+p.idx)*.035);
        const platformWidth=Math.max(128,Math.min(174,W.w*.105));
        ctx.shadowColor=L.glow;ctx.shadowBlur=sectorGlow(W.level);
        if(phaseImage.complete&&phaseImage.naturalWidth){
          const width=platformWidth,height=width*phaseImage.naturalHeight/phaseImage.naturalWidth;
          ctx.drawImage(phaseImage,-width/2,-height/2,width,height);
        }else{
          ctx.shadowBlur=0;
          drawMoon(ctx,0,-5,36,p.phase,L.glow,p.rot+time*.00012);
        }
        ctx.shadowBlur=0;
        ctx.fillStyle="#fff";ctx.font="700 10px system-ui";ctx.textAlign="center";ctx.globalAlpha=.9;ctx.shadowColor="#17132f";ctx.shadowBlur=5;ctx.fillText(PHASES[p.phase],0,Math.max(65,(phaseImage.naturalHeight||224)*.48));ctx.shadowBlur=0;ctx.restore();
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
    const update=dt=>{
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
        const route=[.16,.29,.43,.57,.71,.83,.69,.54,.39,.24,.13,.27,.42,.57,.72,.84];
        for(let i=0;i<6;i++){
          const idx=W.platforms.length?W.platforms[W.platforms.length-1].idx+1:W.score+i;
          const desiredX=Math.max(76,Math.min(W.w-76,W.w*route[idx%route.length]));
          const last=W.platforms[W.platforms.length-1];
          const maxStep=Math.min(132,Math.max(68,W.w*.20));
          const x=Math.max(76,Math.min(W.w-76,last.x+Math.max(-maxStep,Math.min(maxStep,desiredX-last.x))));
          W.platforms.push({x,y:last.y-94,phase:idx%8,idx,rot:(idx%2?-.08:.08),radius:78});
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
  const L=LEVELS[Math.min(LEVELS.length-1,Math.max(0,level-1))];
  return <div style={{position:"relative",width:"100%",height:"100%",overflow:"hidden",background:"#090d24",color:"#fff",fontFamily:"Georgia,serif"}}>
    <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%",touchAction:"none"}}/>
    <div style={{position:"absolute",top:12,left:0,right:0,padding:"0 2.4%",display:"grid",gridTemplateColumns:"1fr 1.2fr 1fr",alignItems:"start",gap:10,pointerEvents:"none"}}>
      <div style={{justifySelf:"start",fontFamily:"Georgia,serif",fontStyle:"italic",fontWeight:700,fontSize:"clamp(20px,3.2vw,42px)",lineHeight:.9,color:"#fff2ff",textShadow:"0 0 14px #e3aaff,0 2px 3px #22113f"}}>
        Moon Dust<br/>Odyssey <span style={{color:"#ffd978"}}>☾</span>
      </div>
      <div style={{justifySelf:"center",minWidth:"min(100%,310px)",textAlign:"center",padding:"7px 20px 8px",border:"2px solid #e8bd68",borderRadius:24,background:"linear-gradient(90deg,#171337dd,#29204ddd,#171337dd)",boxShadow:"0 0 18px #d7a4ff66",color:"#fff3d6"}}>
        <div style={{fontSize:"clamp(14px,1.7vw,22px)",fontWeight:700,letterSpacing:".04em"}}>Level {level} – {L.name}</div>
        <div style={{fontSize:"clamp(9px,1vw,12px)",marginTop:2,color:L.accent,fontStyle:"italic"}}>{L.subtitle}</div>
        <div style={{fontSize:"clamp(8px,.9vw,10px)",marginTop:2,color:"#fff0d0"}}>{level===LEVELS.length?"FINAL WORLD · "+(score%8)+"/8 landings":(8-(score%8))+" landings to next world"}</div>
        <div style={{display:"flex",justifyContent:"center",gap:10,marginTop:5,fontSize:18,color:"#ead5ff"}}>{["●","◔","◑","◕","●","◕","◑","◔"].map((p,i)=><span key={i} style={{opacity:i===(score%8)?.98:.5,textShadow:i===(score%8)?"0 0 10px #e8c4ff":"none"}}>{p}</span>)}</div>
      </div>
      <div style={{justifySelf:"end",display:"flex",alignItems:"center",gap:8,fontFamily:"Georgia,serif",fontSize:"clamp(12px,1.5vw,19px)"}}>
        <span style={{padding:"8px 12px",border:"1px solid #e7d5ff99",borderRadius:22,background:"#171337cc",whiteSpace:"nowrap"}}>✧ {dust*48+score*12}</span>
        <span style={{padding:"8px 12px",border:"1px solid #e7d5ff99",borderRadius:22,background:"#171337cc",whiteSpace:"nowrap"}}>☾ {7850+score*25}</span>
        <span style={{color:"#ff79bd",fontSize:"clamp(19px,2.4vw,30px)",letterSpacing:2,whiteSpace:"nowrap"}}>{"♥".repeat(lives)}</span>
      </div>
    </div>
    <div style={{position:"absolute",top:level>1?104:102,left:"50%",transform:"translateX(-50%)",width:"min(280px,38vw)",height:4,borderRadius:8,background:"#ffffff35",overflow:"hidden",pointerEvents:"none"}}>
      <div style={{height:"100%",width:(score%8)/8*100+"%",background:L.accent,boxShadow:"0 0 12px "+L.glow,transition:"width .3s"}}/>
    </div>
    <div style={{position:"absolute",left:14,top:"38%",display:"grid",gap:6,padding:"10px 12px",border:"1px solid #e8bd6888",borderRadius:14,background:"#100e2dcc",color:"#fff2dc",fontFamily:"Georgia,serif",fontSize:"clamp(9px,1vw,12px)",pointerEvents:"none",maxWidth:190}}>
      <div style={{fontWeight:800,letterSpacing:".12em",color:"#f4d28e",marginBottom:2}}>YOUR JOURNEY</div>
      {LEVELS.map((item,i)=><div key={item.name} style={{opacity:level===i+1?1:level>i+1?.82:.48,color:level===i+1?item.accent:"#fff2dc",fontWeight:level===i+1?800:500}}>{level>i+1?"✓":level===i+1?"✦":"○"} {i+1}. {item.name}</div>)}
      <div style={{height:1,background:"#e8bd6855",margin:"4px 0"}}/>
      <div style={{fontWeight:800,color:"#f4d28e"}}>MOON PHASES · {phaseCollection.length}/8</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:5}}>
        {PHASES.map((phase,i)=><div key={phase} title={phase} style={{height:9,borderRadius:9,background:phaseCollection.includes(i)?LEVELS[level-1].glow:"#ffffff25",boxShadow:phaseCollection.includes(i)?"0 0 9px "+LEVELS[level-1].glow:"none",border:"1px solid #ffffff35"}}/>)}
      </div>
    </div>
    {message&&<div style={{position:"absolute",left:"50%",top:"43%",transform:"translate(-50%,-50%)",width:"90%",textAlign:"center",fontWeight:900,letterSpacing:".1em",fontSize:"clamp(16px,3vw,27px)",fontFamily:"Georgia,serif",color:"#fff1c9",textShadow:"0 0 25px #b9aaff"}}>{message}</div>}
    <div style={{position:"absolute",bottom:17,left:"50%",transform:"translateX(-50%)",textAlign:"center",width:"min(90%,520px)",pointerEvents:"none"}}>
      <div style={{display:"inline-block",padding:"8px 16px",borderRadius:99,background:"#171337bb",border:"1px solid #e8d1ff88",fontSize:11,color:"#fff0df",fontFamily:"system-ui",letterSpacing:".04em"}}>← → MOVE　·　SPACE / ↑ LEAP　·　LAND ON THE MOON PHASES</div>
      <div style={{fontSize:10,color:"#e0d1ff",marginTop:7,fontFamily:"system-ui"}}>{L.mechanic} · Find all 8 unique moon phases to unlock the next world</div>
    </div>
    <button onClick={leap} aria-label="Leap" style={{position:"absolute",right:24,bottom:24,border:"2px solid #ffe0ff",borderRadius:"50%",width:88,height:88,background:"radial-gradient(circle at 35% 25%,#ffdfff,#9c61d5 72%,#49276e)",color:"#fff",fontSize:32,boxShadow:"0 0 22px #efb7ff, inset 0 0 12px #fff8",touchAction:"manipulation"}}>🐾</button>
  </div>;
}
