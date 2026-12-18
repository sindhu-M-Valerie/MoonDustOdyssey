import React, { useEffect, useRef, useState } from "react";

const LEVELS = [
  { name:"LUNAR GARDENS", sky:"#10132f", haze:"#554c91", glow:"#b8c7ff", planet:"#777eae", accent:"#d9c8ff" },
  { name:"CRYSTAL CAVERNS", sky:"#1b1237", haze:"#754b9b", glow:"#efaaff", planet:"#9275b9", accent:"#f4c4ff" },
  { name:"SOLAR WASTELANDS", sky:"#32172c", haze:"#b46a72", glow:"#ffd09b", planet:"#bd816f", accent:"#ffe0ae" },
  { name:"THE STARFALL", sky:"#071f32", haze:"#347f91", glow:"#9dfff0", planet:"#5e9eaa", accent:"#b9fff3" }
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
  const [score,setScore]=useState(0),[level,setLevel]=useState(1),[dust,setDust]=useState(0),[lives,setLives]=useState(3),[points,setPoints]=useState(0),[bonusMessage,setBonusMessage]=useState(""),[message,setMessage]=useState("TAP LEAP TO BEGIN");
  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas.getContext("2d");let raf,frame=0,last=0,keys={};
    const W={w:innerWidth,h:innerHeight,dpr:1,cam:0,cat:{x:0,y:0,vx:0,vy:0,pose:"idle",grounded:true,dir:1},platforms:[],particles:[],stars:[],score:0,level:1,dust:0,lives:3,points:0,dead:false,started:false,assetsReady:false};
    gameRef.current=W;
    const resize=()=>{W.w=innerWidth;W.h=innerHeight;W.dpr=Math.min(devicePixelRatio||1,2);canvas.width=W.w*W.dpr;canvas.height=W.h*W.dpr;canvas.style.width=W.w+"px";canvas.style.height=W.h+"px";ctx.setTransform(W.dpr,0,0,W.dpr,0,0);};
    resize();window.addEventListener("resize",resize);
    for(let i=0;i<180;i++)W.stars.push({x:Math.random()*W.w,y:Math.random()*W.h,z:.2+Math.random()*.8,r:.5+Math.random()*1.5,tw:Math.random()*6});
    const assetUrl=name=>`${process.env.PUBLIC_URL}/assets/moon-dust/${name}`;
    const loadImage=name=>new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>resolve(null);
      image.src=assetUrl(name);
    });
    let lunarBackground=null,phaseImages=[],catImages={};
    Promise.all([
      loadImage("lunar-gardens-background.png"),
      ...PHASE_ASSETS.map(loadImage),
      ...Object.entries(CAT_ASSETS).map(([,name])=>loadImage(name))
    ]).then(results=>{
      lunarBackground=results[0];
      phaseImages=results.slice(1,9);
      catImages=Object.fromEntries(Object.keys(CAT_ASSETS).map((pose,index)=>[pose,results[index+9]]));
      W.assetsReady=Boolean(lunarBackground)&&phaseImages.every(Boolean)&&Object.values(catImages).every(Boolean);
    });
    const makePlatforms=()=>{
      W.platforms=[];
      const base=W.h-125;
      W.platforms.push({x:W.w*.5,y:base,phase:4,idx:0,rot:0});
      for(let i=1;i<18;i++){
        const prev=W.platforms[i-1];
        const horizontalRange=W.w*.22;
        W.platforms.push({
          x:Math.max(52,Math.min(W.w-52,prev.x+(Math.random()-.5)*horizontalRange)),
          y:base-i*(58+Math.random()*12),
          phase:(i-1)%8,
          idx:i,
          rot:Math.random()*.5
        });
      }
      W.cat.x=W.platforms[0].x;
      W.cat.y=base-30;
      W.cat.vx=0;
      W.cat.vy=0;
      W.cat.grounded=true;
      W.support=W.platforms[0];
      W.cam=0;
    };
    makePlatforms();
    const burst=(x,y,color)=>{for(let i=0;i<18;i++)W.particles.push({x,y,vx:(Math.random()-.5)*5,vy:-Math.random()*4-1,life:35+Math.random()*20,color});};
    const jump=()=>{
      if(W.dead){W.dead=false;W.lives=3;W.score=0;W.level=1;W.dust=0;W.points=0;makePlatforms();setScore(0);setLevel(1);setDust(0);setLives(3);setPoints(0);setBonusMessage("");setMessage("");return;}
      if(!W.started){W.started=true;setMessage("");}
      if(W.cat.grounded){
        const current=W.support||W.platforms.reduce((nearest,p)=>Math.abs(p.y-W.cat.y)<Math.abs(nearest.y-W.cat.y)?p:nearest,W.platforms[0]);
        const next=W.platforms
          .filter(p=>p.y<current.y-20)
          .sort((a,b)=>b.y-a.y)[0];
        W.autoTarget=next||null;
        if(next){
          W.cat.vx=Math.max(-4.5,Math.min(4.5,(next.x-W.cat.x)/35));
        }
        W.cat.vy=-13.8;W.cat.grounded=false;W.cat.pose="jump";burst(W.cat.x,W.cat.y+25,"#bcecff");
      }
    };
    const onKey=e=>{if(["ArrowLeft","ArrowRight","Space","ArrowUp","a","d","A","D"].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.code==="Space"||e.key==="ArrowUp")jump();};
    const onUp=e=>{keys[e.key]=false;};
    const onTap=e=>{if(e.target===canvas)jump();};
    window.addEventListener("keydown",onKey);window.addEventListener("keyup",onUp);canvas.addEventListener("pointerdown",onTap);
    const drawBackground=(time)=>{
      const L=LEVELS[(W.level-1)%LEVELS.length];const bg=ctx.createLinearGradient(0,0,0,W.h);bg.addColorStop(0,L.sky);bg.addColorStop(1,"#080b20");ctx.fillStyle=bg;ctx.fillRect(0,0,W.w,W.h);
      if(W.assetsReady&&lunarBackground&&lunarBackground.naturalWidth){
        const scale=Math.max(W.w/lunarBackground.naturalWidth,W.h/lunarBackground.naturalHeight);
        const width=lunarBackground.naturalWidth*scale,height=lunarBackground.naturalHeight*scale;
        ctx.drawImage(lunarBackground,(W.w-width)/2,(W.h-height)/2,width,height);
        if(W.level>1){
          ctx.globalAlpha=.38;
          ctx.fillStyle=L.haze;
          ctx.fillRect(0,0,W.w,W.h);
          ctx.globalAlpha=1;
        }
        if(W.level===2){
          const cave=ctx.createLinearGradient(0,0,0,W.h);
          cave.addColorStop(0,"#120a25f2");
          cave.addColorStop(.18,"#24104455");
          cave.addColorStop(1,"#08071a00");
          ctx.fillStyle=cave;
          ctx.fillRect(0,0,W.w,W.h);
          ctx.fillStyle="#12091fee";
          ctx.beginPath();
          ctx.moveTo(0,0);ctx.lineTo(W.w*.16,0);ctx.lineTo(W.w*.12,W.h*.18);ctx.lineTo(W.w*.06,W.h*.42);ctx.lineTo(0,W.h*.52);ctx.closePath();ctx.fill();
          ctx.beginPath();
          ctx.moveTo(W.w,0);ctx.lineTo(W.w*.84,0);ctx.lineTo(W.w*.88,W.h*.18);ctx.lineTo(W.w*.94,W.h*.42);ctx.lineTo(W.w,W.h*.52);ctx.closePath();ctx.fill();
          ctx.fillStyle="#79d7d6";
          ctx.globalAlpha=.45;
          for(let i=0;i<7;i++){
            const x=(i+1)*W.w/8+(i%2)*18;
            const y=W.h*(.16+(i%3)*.19);
            ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+24);ctx.lineTo(x+8,y+24);ctx.closePath();ctx.fill();
          }
          ctx.globalAlpha=1;
        }
      }
    };
    const render=(time)=>{
      drawBackground(time);
      const L=LEVELS[(W.level-1)%LEVELS.length],cam=W.cam;
      W.platforms.forEach(p=>{
        const sy=p.y-cam;if(sy<-100||sy>W.h+100)return;
        const phaseImage=phaseImages[p.phase%phaseImages.length];
        if(!W.assetsReady)return;
        ctx.save();
        ctx.translate(p.x,sy);
        ctx.rotate(Math.sin(time*.0007+p.idx)*.035);
        if(phaseImage){
          if(W.level===2)ctx.filter="hue-rotate(58deg) saturate(.85) brightness(.9)";
          const width=104,height=width*phaseImage.naturalHeight/phaseImage.naturalWidth;
          ctx.drawImage(phaseImage,-width/2,-height/2,width,height);
          ctx.filter="none";
        }
        ctx.fillStyle="#fff";ctx.font="8px system-ui";ctx.textAlign="center";ctx.globalAlpha=.65;ctx.fillText(PHASES[p.phase],0,51);ctx.restore();
      });
      W.particles=W.particles.filter(p=>p.life>0);W.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.life--;ctx.globalAlpha=Math.max(0,p.life/50);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      const cat=W.cat,screenY=cat.y-cam;
      let catPose=cat.pose;
      if(!cat.grounded&&cat.vy>2)catPose="fall";
      else if(cat.grounded&&Math.abs(cat.vx)>1)catPose="run";
      const catImage=catImages[catPose]||catImages.idle;
      if(!W.assetsReady)return;
      if(catImage){
        const width=88,height=width*catImage.naturalHeight/catImage.naturalWidth;
        ctx.save();
        ctx.translate(cat.x,screenY);
        ctx.scale(cat.dir,1);
        if(W.level===2)ctx.filter="hue-rotate(28deg) saturate(.82)";
        ctx.drawImage(catImage,-width/2,-height+31,width,height);
        ctx.restore();
      }
      // lower-screen dust trail and soft vignette
      const vg=ctx.createRadialGradient(W.w/2,W.h/2,W.h*.25,W.w/2,W.h/2,W.w*.75);vg.addColorStop(0,"#0000");vg.addColorStop(1,"#03051688");ctx.fillStyle=vg;ctx.fillRect(0,0,W.w,W.h);
    };
    const update=dt=>{
      if(!W.started||W.dead)return;
      const c=W.cat;const left=keys.ArrowLeft||keys.a||keys.A,right=keys.ArrowRight||keys.d||keys.D;
      if(c.grounded&&W.support){if(Math.abs(c.x-W.support.x)<88){c.y=W.support.y-30;c.vy=0;}else{c.grounded=false;W.support=null;}}
      if(left||right){
        W.autoTarget=null;
        if(left){c.vx-=.55*dt;c.dir=-1;}
        if(right){c.vx+=.55*dt;c.dir=1;}
      }else if(!c.grounded&&W.autoTarget){
        const desired=Math.max(-4.5,Math.min(4.5,(W.autoTarget.x-c.x)/14));
        c.vx+=(desired-c.vx)*.12*dt;
        if(desired!==0)c.dir=desired<0?-1:1;
      }
      c.vx*=Math.pow(.88,dt);c.vx=Math.max(-6,Math.min(6,c.vx));c.x+=c.vx*dt;
      if(c.x<24){c.x=24;c.vx=Math.abs(c.vx)*.45;}if(c.x>W.w-24){c.x=W.w-24;c.vx=-Math.abs(c.vx)*.45;}
      const oldY=c.y;      if(!c.grounded){c.vy+=.44*dt;c.y+=c.vy*dt;}
      if(!c.grounded&&c.vy>0){
        for(const p of W.platforms){
          if(oldY+25<=p.y-5&&c.y+25>=p.y-5&&Math.abs(c.x-p.x)<88){
            c.y=p.y-30;c.vy=0;c.grounded=true;W.support=p;c.pose="land";W.autoTarget=null;
            burst(c.x,c.y+28,LIGHT());
            W.score++;setScore(W.score);
            const phaseBonus=p.phase===4?250:p.phase===0||p.phase===2||p.phase===6?100:50;
            W.points+=100+phaseBonus;setPoints(W.points);
            setBonusMessage(`+${100+phaseBonus} · ${PHASES[p.phase]} BONUS`);
            setTimeout(()=>setBonusMessage(""),900);
            if(W.score%5===0){W.dust++;setDust(W.dust);}
            const nextLevel=Math.floor(W.score/8)+1;
            if(nextLevel!==W.level){W.level=nextLevel;setLevel(nextLevel);setMessage(LEVELS[(nextLevel-1)%LEVELS.length].name);setTimeout(()=>setMessage(""),1600);}
            break;
          }
        }
      }
      if(c.grounded){c.pose="idle";const below=W.platforms.filter(p=>p.y>c.y+80).sort((a,b)=>a.y-b.y)[0];if(below&&W.platforms[W.platforms.length-1].y>W.cam+W.h+100){W.platforms=W.platforms.filter(p=>p.y<W.cam+W.h+180);for(let i=0;i<5;i++){const last=W.platforms[W.platforms.length-1];W.platforms.push({x:Math.max(52,Math.min(W.w-52,last.x+(Math.random()-.5)*W.w*.22)),y:last.y-58-Math.random()*12,phase:(W.score+i)%8,idx:W.score+i,rot:Math.random()*.5});}}}
      const target=Math.min(0,c.y-W.h*.62);W.cam+=(target-W.cam)*.09;
      if(c.y-W.cam>W.h+120){W.lives--;setLives(W.lives);if(W.lives<=0){W.dead=true;setMessage("THE STARS CAN WAIT · TAP TO TRY AGAIN");}else{const p=W.platforms.filter(p=>p.y>W.cam+W.h*.4).sort((a,b)=>a.y-b.y)[0]||W.platforms[0];c.x=p.x;c.y=p.y-30;c.vx=0;c.vy=0;c.grounded=true;W.support=p;W.cam=Math.min(0,p.y-W.h*.7);setMessage("A LITTLE STARDUST RESET");setTimeout(()=>setMessage(""),1100);}}
    };
    const LIGHT=()=>LEVELS[(W.level-1)%LEVELS.length].glow;
    const loop=time=>{raf=requestAnimationFrame(loop);const dt=Math.min(2.2,(time-last)/16.67||1);last=time;frame++;update(dt);render(time);};raf=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",onUp);canvas.removeEventListener("pointerdown",onTap);};
  },[]);
  const leap=()=>{window.dispatchEvent(new KeyboardEvent("keydown",{key:" ",code:"Space"}));};
  const pressDirection=(key,pressed)=>{
    window.dispatchEvent(new KeyboardEvent(pressed?"keydown":"keyup",{key,code:key}));
  };
  const L=LEVELS[(level-1)%LEVELS.length];
  return <div style={{position:"relative",width:"100%",height:"100%",overflow:"hidden",background:"#090d24",color:"#fff",fontFamily:"Inter,system-ui,sans-serif"}}>
    <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%",touchAction:"none"}}/>
    <div style={{position:"absolute",top:18,left:"50%",transform:"translateX(-50%)",width:"min(94%,900px)",display:"flex",justifyContent:"space-between",alignItems:"center",pointerEvents:"none",gap:8}}>
      <div style={{padding:"9px 13px",borderRadius:14,background:"#111832bb",border:"1px solid #ffffff30",fontSize:12}}>✦ {score} LEAPS</div>
      <div style={{textAlign:"center",textShadow:"0 2px 16px #b9aaff"}}><div style={{fontWeight:900,letterSpacing:".13em",fontSize:"clamp(14px,2.5vw,25px)"}}>☾ MOON DUST ODYSSEY</div><div style={{fontSize:9,letterSpacing:".22em",color:"#d6d4f4",marginTop:4}}>SECTOR {String(level).padStart(2,"0")} · {L.name}</div></div>
      <div style={{padding:"9px 13px",borderRadius:14,background:"#111832bb",border:"1px solid #ffffff30",fontSize:12,textAlign:"right"}}><div>♥ {lives}　✧ {dust}</div><div style={{color:"#ffe9a6",marginTop:3}}>★ {points} PTS</div></div>
    </div>
    {bonusMessage&&<div style={{position:"absolute",left:"50%",top:"31%",transform:"translate(-50%,-50%)",textAlign:"center",fontWeight:900,letterSpacing:".08em",fontSize:"clamp(13px,2.5vw,22px)",color:"#fff0a8",textShadow:"0 0 18px #ffd76a",pointerEvents:"none"}}>{bonusMessage}</div>}
    {message&&<div style={{position:"absolute",left:"50%",top:"42%",transform:"translate(-50%,-50%)",width:"90%",textAlign:"center",fontWeight:900,letterSpacing:".12em",fontSize:"clamp(16px,3vw,27px)",color:"#fff1c9",textShadow:"0 0 25px #b9aaff"}}>{message}</div>}
    <div style={{position:"absolute",bottom:18,left:"50%",transform:"translateX(-50%)",textAlign:"center",width:"95%",pointerEvents:"none"}}>
      <div style={{display:"inline-block",padding:"8px 14px",borderRadius:99,background:"#10172dbb",border:"1px solid #ffffff25",fontSize:11,color:"#e6e4ff"}}>← → MOVE　·　SPACE / ↑ LEAP　·　LAND ON THE MOON PHASES</div>
      <div style={{fontSize:9,color:"#aaaed0",marginTop:7}}>Collect stardust · Reach 8 leaps to discover the next celestial world</div>
    </div>
    <div style={{position:"absolute",left:16,bottom:"max(18px,env(safe-area-inset-bottom))",display:"flex",gap:12,zIndex:3}}>
      {[
        {label:"←",key:"ArrowLeft"},
        {label:"→",key:"ArrowRight"}
      ].map(control=><button
        key={control.key}
        aria-label={control.key==="ArrowLeft"?"Move left":"Move right"}
        onPointerDown={event=>{event.preventDefault();pressDirection(control.key,true);}}
        onPointerUp={()=>pressDirection(control.key,false)}
        onPointerCancel={()=>pressDirection(control.key,false)}
        onPointerLeave={()=>pressDirection(control.key,false)}
        style={{border:"1px solid #ffffff55",borderRadius:"50%",width:"clamp(58px,16vw,76px)",height:"clamp(58px,16vw,76px)",background:"#111832dd",color:"#fff",fontSize:28,touchAction:"none",userSelect:"none"}}
      >{control.label}</button>)}
    </div>
    <button
      onPointerDown={event=>{event.preventDefault();leap();}}
      aria-label="Leap"
      style={{position:"absolute",right:16,bottom:"max(18px,env(safe-area-inset-bottom))",border:"1px solid #ffffff55",borderRadius:"50%",width:"clamp(68px,18vw,86px)",height:"clamp(68px,18vw,86px)",background:"linear-gradient(145deg,#fff0b5,#c7a9ff)",color:"#21183c",fontWeight:900,letterSpacing:".06em",boxShadow:"0 5px 28px #bca5ff66",touchAction:"none",zIndex:3,userSelect:"none"}}
    >LEAP</button>
  </div>;
}
