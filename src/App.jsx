import React, { useEffect, useRef, useState } from "react";

const THEMES = [
  { name: "LUNAR GARDENS", sky: 0x090d27, fog: 0x111638, moon: 0x8793b8, platform: 0x9bb8d8, glow: 0x8eeaff, accent: "#a9e9ff", subtitle: "The quiet side of the moon" },
  { name: "CRYSTAL CAVERNS", sky: 0x160d2d, fog: 0x241342, moon: 0x8065a8, platform: 0xb38adf, glow: 0xe5a7ff, accent: "#e4b2ff", subtitle: "Follow the singing crystals" },
  { name: "SOLAR WASTELANDS", sky: 0x281323, fog: 0x492139, moon: 0xb87865, platform: 0xd69a78, glow: 0xffc47d, accent: "#ffd09a", subtitle: "Where the starlight burns" },
  { name: "THE VOID", sky: 0x071d29, fog: 0x0b3540, moon: 0x5d9e9b, platform: 0x73c9bd, glow: 0x83ffe0, accent: "#9bffea", subtitle: "One last leap into the unknown" }
];

const STYLE = `
  *{box-sizing:border-box}html,body,#root{width:100%;height:100%;margin:0;overflow:hidden}
  body{background:#070b1d;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
  .odyssey{position:relative;width:100%;height:100%;overflow:hidden;color:#f7f2ff;background:radial-gradient(ellipse at 50% 45%,#24234d 0%,#10152f 55%,#070b1d 100%)}
  .odyssey canvas{display:block;width:100%;height:100%;outline:none}
  .hud{position:absolute;z-index:2;top:22px;left:50%;transform:translateX(-50%);width:min(94vw,1050px);display:flex;align-items:center;justify-content:space-between;gap:14px;pointer-events:none}
  .brand{text-align:center;flex:1}.brand h1{margin:0;font-size:clamp(17px,2.8vw,30px);letter-spacing:.14em;font-weight:900;text-shadow:0 0 25px #b98bff}
  .brand p{margin:6px 0 0;color:#c2c9e8;font-size:10px;letter-spacing:.24em;text-transform:uppercase}
  .stat{min-width:94px;padding:10px 14px;border:1px solid rgba(193,190,255,.25);border-radius:15px;background:rgba(10,15,39,.62);backdrop-filter:blur(14px);text-align:center;box-shadow:0 8px 30px #03061555}
  .stat small{display:block;color:#aab5dc;font-size:9px;letter-spacing:.16em;text-transform:uppercase}.stat strong{display:block;margin-top:3px;font-size:19px;color:#fff1b8}
  .levelbar{position:absolute;z-index:2;top:102px;left:50%;transform:translateX(-50%);width:min(70vw,420px);text-align:center;pointer-events:none}
  .levelname{font-size:10px;letter-spacing:.2em;font-weight:800;color:#d7d9ff}.track{height:4px;margin-top:9px;border-radius:9px;background:#ffffff24;overflow:hidden}.fill{height:100%;border-radius:9px;transition:width .35s ease}
  .bottom{position:absolute;z-index:2;left:50%;bottom:24px;transform:translateX(-50%);width:min(92vw,600px);text-align:center}
  .hint{display:inline-block;padding:10px 17px;border:1px solid rgba(189,190,255,.25);border-radius:999px;background:rgba(8,13,35,.68);color:#e0e4ff;font-size:12px;backdrop-filter:blur(12px)}
  .jump{margin-top:12px;border:1px solid #fff7;border-radius:999px;padding:13px 34px;color:#19132e;background:linear-gradient(135deg,#fff0b5,#d0a8ff 60%,#9fe8ff);font-weight:900;letter-spacing:.16em;cursor:pointer;box-shadow:0 8px 35px #b18eff55}
  .jump:active{transform:translateY(2px) scale(.98)}
  .toast{position:absolute;z-index:3;left:50%;top:26%;transform:translate(-50%,-50%);color:#ffe6a6;font-size:clamp(20px,3vw,34px);font-weight:900;letter-spacing:.13em;text-shadow:0 0 24px #ffcf7b;pointer-events:none;animation:rise 1.5s ease forwards;white-space:nowrap}
  .leveltoast{top:36%;color:#fff;font-size:clamp(16px,2.6vw,27px);text-align:center}
  @keyframes rise{from{opacity:0;translate:0 14px}15%{opacity:1}to{opacity:0;translate:0 -45px}}
  @media(max-width:600px){.hud{top:12px;gap:6px}.stat{min-width:65px;padding:8px 8px}.brand p{display:none}.brand h1{font-size:14px;letter-spacing:.08em}.levelbar{top:76px;width:65vw}.hint{font-size:10px}.bottom{bottom:15px}}
`;

function makeCat(T) {
  const cat = new T.Group();
  const fur = new T.MeshStandardMaterial({color:0xb9dcff,roughness:.62});
  const cream = new T.MeshStandardMaterial({color:0xf3f4ff,roughness:.55});
  const pink = new T.MeshStandardMaterial({color:0xffa9cf,roughness:.5});
  const ink = new T.MeshStandardMaterial({color:0x17213e,roughness:.25});
  const body = new T.Mesh(new T.SphereGeometry(.42,32,24),fur); body.scale.set(.82,1.08,.88); body.position.y=.48; cat.add(body);
  const bib = new T.Mesh(new T.SphereGeometry(.29,24,18),cream); bib.scale.set(.82,1,.55); bib.position.set(0,.48,.29); cat.add(bib);
  const head = new T.Mesh(new T.SphereGeometry(.43,36,28),fur); head.position.set(0,1.13,.08); cat.add(head);
  for(const s of [-1,1]){
    const ear=new T.Mesh(new T.ConeGeometry(.19,.43,5),fur);ear.position.set(s*.28,1.49,.02);ear.rotation.z=s*-.18;cat.add(ear);
    const inner=new T.Mesh(new T.ConeGeometry(.105,.27,5),pink);inner.position.set(s*.28,1.5,.14);inner.rotation.z=s*-.18;cat.add(inner);
    const eye=new T.Mesh(new T.SphereGeometry(.055,16,12),ink);eye.position.set(s*.15,1.17,.475);cat.add(eye);
    const shine=new T.Mesh(new T.SphereGeometry(.018,10,8),cream);shine.position.set(s*.15-.014,1.19,.518);cat.add(shine);
    const paw=new T.Mesh(new T.SphereGeometry(.16,20,14),cream);paw.scale.set(1.15,.62,1);paw.position.set(s*.23,.17,.18);cat.add(paw);
    for(let w=0;w<2;w++){const whisk=new T.Mesh(new T.CylinderGeometry(.006,.006,.22,6),cream);whisk.position.set(s*(.22+w*.04),1.0,.49);whisk.rotation.z=s*(Math.PI/2-.12);cat.add(whisk);}
  }
  const muzzle=new T.Mesh(new T.SphereGeometry(.13,20,14),cream);muzzle.scale.set(1.25,.7,.65);muzzle.position.set(0,1.0,.46);cat.add(muzzle);
  const nose=new T.Mesh(new T.SphereGeometry(.045,14,10),pink);nose.position.set(0,1.08,.55);cat.add(nose);
  const tailCurve=new T.CatmullRomCurve3([new T.Vector3(0,.45,-.32),new T.Vector3(.28,.42,-.58),new T.Vector3(.53,.62,-.62),new T.Vector3(.55,.95,-.48)]);
  const tail=new T.Mesh(new T.TubeGeometry(tailCurve,28,.07,10,false),fur);cat.add(tail);cat.userData.tail=tail;
  cat.userData.parts=[body,head];return cat;
}

function makePlatform(T, index, theme) {
  const group=new T.Group();
  const material=new T.MeshStandardMaterial({color:theme.platform,roughness:.78,metalness:.08});
  const topMat=new T.MeshStandardMaterial({color:0xe0dfff,roughness:.45,metalness:.12,emissive:theme.glow,emissiveIntensity:.12});
  const shape=index%4;
  let geo;
  if(shape===0) geo=new T.CylinderGeometry(.83,.94,.32,8,1);
  else if(shape===1) geo=new T.DodecahedronGeometry(.88,0);
  else if(shape===2) geo=new T.CylinderGeometry(.72,.95,.34,6,1);
  else geo=new T.CylinderGeometry(.82,.82,.25,10,1);
  const rock=new T.Mesh(geo,material);rock.castShadow=true;rock.receiveShadow=true;group.add(rock);
  if(shape!==1){const cap=new T.Mesh(new T.CylinderGeometry(.78,.84,.075,shape===2?6:10),topMat);cap.position.y=.18;cap.castShadow=true;group.add(cap);}
  const ring=new T.Mesh(new T.TorusGeometry(.68,.025,8,40),new T.MeshBasicMaterial({color:theme.glow,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;ring.position.y=.23;group.add(ring);
  const crystal=new T.Mesh(new T.OctahedronGeometry(.16,0),new T.MeshStandardMaterial({color:theme.glow,emissive:theme.glow,emissiveIntensity:1.2,roughness:.25}));
  crystal.position.set(.5,.35,.18);crystal.scale.y=1.5;group.add(crystal);
  group.userData.crystal=crystal;
  return group;
}

export default function App(){
  const mountRef=useRef(null),gameRef=useRef(null);
  const [score,setScore]=useState(0),[dust,setDust]=useState(0),[toast,setToast]=useState(""),[level,setLevel]=useState(1);
  const jump=()=>{
    const g=gameRef.current;if(!g||g.jumping)return;
    const next=(g.platformIndex+1)%g.platforms.length;
    g.jumping=true;g.progress=0;g.from.copy(g.cat.position);
    g.platforms[next].getWorldPosition(g.to);g.to.y+=.58;
  };
  useEffect(()=>{
    const T=window.THREE,mount=mountRef.current;if(!mount)return;
    if(!T){mount.innerHTML='<div style="display:grid;place-items:center;height:100%;color:white">3D engine unavailable. Refresh when connected to the internet.</div>';return;}
    const scene=new T.Scene();scene.background=new T.Color(THEMES[0].sky);scene.fog=new T.FogExp2(THEMES[0].fog,.012);
    const camera=new T.PerspectiveCamera(43,mount.clientWidth/mount.clientHeight,.1,180);camera.position.set(0,8,16);camera.lookAt(0,1,0);
    const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(mount.clientWidth,mount.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;mount.appendChild(renderer.domElement);
    scene.add(new T.HemisphereLight(0xc5d6ff,0x21152e,1.7));
    const key=new T.DirectionalLight(0xffe7ce,3.4);key.position.set(-7,12,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-15;key.shadow.camera.right=15;key.shadow.camera.top=15;key.shadow.camera.bottom=-15;scene.add(key);
    const rim=new T.PointLight(0x8f7aff,55,32);rim.position.set(6,5,-7);scene.add(rim);
    const starsGeo=new T.BufferGeometry(),starPos=[];for(let i=0;i<1800;i++){const r=20+Math.random()*65,a=Math.random()*Math.PI*2;starPos.push(Math.cos(a)*r,(Math.random()-.5)*55,Math.sin(a)*r-15);}starsGeo.setAttribute("position",new T.Float32BufferAttribute(starPos,3));
    const stars=new T.Points(starsGeo,new T.PointsMaterial({color:0xe5eaff,size:.095,transparent:true,opacity:.9,sizeAttenuation:true}));scene.add(stars);
    const nebula=new T.Mesh(new T.SphereGeometry(52,32,24),new T.MeshBasicMaterial({color:0x28265e,side:T.BackSide,transparent:true,opacity:.14}));nebula.scale.set(1,.55,1);scene.add(nebula);
    const planet=new T.Group();scene.add(planet);
    const globe=new T.Mesh(new T.SphereGeometry(2.65,64,48),new T.MeshStandardMaterial({color:THEMES[0].moon,roughness:1}));globe.position.set(0,-.2,0);globe.receiveShadow=true;globe.castShadow=true;planet.add(globe);
    const craterMat=new T.MeshStandardMaterial({color:0x555d7d,roughness:1});
    for(let i=0;i<34;i++){const a=i*2.399,r=.55+(i%7)*.27;const c=new T.Mesh(new T.CircleGeometry(.10+(i%4)*.055,18),craterMat);c.position.set(Math.cos(a)*r,-.2+Math.sin(a)*r,2.57);c.scale.set(1,.72,1);planet.add(c);}
    const halo=new T.Mesh(new T.TorusGeometry(3.05,.025,8,160),new T.MeshBasicMaterial({color:0xaaa0ff,transparent:true,opacity:.55}));halo.rotation.x=Math.PI/2.35;halo.position.y=-.35;planet.add(halo);
    const platformGroup=new T.Group();scene.add(platformGroup);let platforms=[];
    const cat=makeCat(T);scene.add(cat);
    const ground=new T.Mesh(new T.CircleGeometry(9,80),new T.MeshBasicMaterial({color:0x514b9a,transparent:true,opacity:.12,side:T.DoubleSide}));ground.rotation.x=-Math.PI/2;ground.position.y=-3.3;scene.add(ground);
    const dustGeo=new T.BufferGeometry(),dustPoints=[];for(let i=0;i<220;i++){const a=Math.random()*Math.PI*2,r=4+Math.random()*13;dustPoints.push(Math.cos(a)*r,(Math.random()-.5)*8,Math.sin(a)*r);}dustGeo.setAttribute("position",new T.Float32BufferAttribute(dustPoints,3));
    const motes=new T.Points(dustGeo,new T.PointsMaterial({color:0xc9baff,size:.045,transparent:true,opacity:.65}));scene.add(motes);
    const buildLevel=(n)=>{
      const theme=THEMES[(n-1)%THEMES.length];
      scene.background.setHex(theme.sky);scene.fog.color.setHex(theme.fog);globe.material.color.setHex(theme.moon);key.color.setHex(n%2?0xffe7ce:0xd7caff);rim.color.setHex(theme.glow);
      platforms.forEach(p=>{platformGroup.remove(p);p.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});});
      platforms.length=0;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+(n-1)*.18,rad=4.1+(i%3)*.38;
        const p=makePlatform(T,i,theme);p.position.set(Math.cos(a)*rad,(i%2?-.12:.18)+Math.sin(i*1.7+n)*.24,Math.sin(a)*rad);
        p.rotation.y=a*.3;platformGroup.add(p);platforms.push(p);
      }
      cat.position.copy(platforms[0].position);cat.position.y+=.58;
      return theme;
    };
    let theme=buildLevel(1);
    const game={cat,platforms,jumping:false,progress:0,platformIndex:0,from:new T.Vector3(),to:new T.Vector3(),rotation:0,level:1};gameRef.current=game;
    let frame=0,raf;
    const animate=()=>{
      raf=requestAnimationFrame(animate);frame++;
      game.rotation+=.0011;platformGroup.rotation.y=Math.sin(game.rotation)*.035;planet.rotation.y+=.00045;stars.rotation.y-=.00006;motes.rotation.y+=.0003;
      game.platforms.forEach((p,i)=>{p.userData.crystal.rotation.y+=.018;p.userData.crystal.position.y=.35+Math.sin(frame*.045+i)*.07;p.children[0].rotation.y=Math.sin(frame*.01+i)*.025;});
      if(!game.jumping){const p=game.platforms[game.platformIndex];const wp=p.getWorldPosition(new T.Vector3());cat.position.set(wp.x,wp.y+.58+Math.sin(frame*.06)*.045,wp.z);}
      cat.rotation.z=game.jumping?cat.rotation.z:Math.sin(frame*.04)*.025;if(cat.userData.tail)cat.userData.tail.rotation.x=Math.sin(frame*.075)*.2;
      if(game.jumping){
        game.progress=Math.min(1,game.progress+.019);const t=game.progress;
        cat.position.lerpVectors(game.from,game.to,t);cat.position.y+=Math.sin(t*Math.PI)*2.55;
        cat.rotation.z=Math.sin(t*Math.PI)*-.22;
        camera.position.x+=(cat.position.x*.18-camera.position.x)*.012;camera.position.y+=(cat.position.y+7.3-camera.position.y)*.018;camera.position.z+=(16-camera.position.z)*.012;camera.lookAt(cat.position.x*.16,1.1,0);
        if(t>=1){
          game.jumping=false;game.platformIndex=(game.platformIndex+1)%game.platforms.length;
          const landed=game.platforms[game.platformIndex].getWorldPosition(new T.Vector3());cat.position.copy(landed);cat.position.y+=.58;
          const nextScore=scoreRef.current+1;scoreRef.current=nextScore;setScore(nextScore);
          if(nextScore%8===0){game.level++;theme=buildLevel(game.level);game.platformIndex=0;game.cat.position.copy(game.platforms[0].position);game.cat.position.y+=.58;setLevel(game.level);setToast(THEMES[(game.level-1)%THEMES.length].name);window.setTimeout(()=>setToast(""),1600);}
          else if(nextScore%5===0){setDust(d=>d+1);setToast("STAR DUST +1 ✨");window.setTimeout(()=>setToast(""),1100);}
        }
      }else{camera.position.x*=.995;camera.position.y+=(8-camera.position.y)*.008;camera.lookAt(0,1,0);}
      renderer.render(scene,camera);
    };
    const scoreRefLocal=scoreRef;scoreRefLocal.current=0;animate();
    const resize=()=>{const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};window.addEventListener("resize",resize);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);renderer.dispose();if(mount.contains(renderer.domElement))mount.removeChild(renderer.domElement);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});gameRef.current=null;};
  },[]);
  const scoreRef=useRef(0);
  useEffect(()=>{const onKey=e=>{if(e.code==="Space"||e.code==="ArrowUp"){e.preventDefault();jump();}};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[]);
  const current=THEMES[(level-1)%THEMES.length];
  return <div className="odyssey" onPointerDown={e=>{if(e.target===e.currentTarget)jump();}}>
    <style>{STYLE}</style><div ref={mountRef} style={{position:"absolute",inset:0}}/>
    <div className="hud"><div className="stat"><small>Leap score</small><strong>{score}</strong></div><div className="brand"><h1>☾ MOON DUST ODYSSEY</h1><p>A little leap across the lunar skies</p></div><div className="stat"><small>Star dust</small><strong>✧ {dust}</strong></div></div>
    <div className="levelbar"><div className="levelname">SECTOR {String(level).padStart(2,"0")} · {current.name}</div><div className="track"><div className="fill" style={{width:`${(score%8)/8*100}%`,background:current.accent}}/></div></div>
    {toast&&<div className={toast.includes("SECTOR")||toast.includes("GARDENS")||toast.includes("CAVERNS")||toast.includes("WASTELANDS")||toast==="THE VOID"?"toast leveltoast":"toast"}>{toast}</div>}
    <div className="bottom"><div className="hint">{current.subtitle} · Land 8 times to unlock the next sector · SPACE / ↑ / TAP</div><br/><button className="jump" onClick={jump}>LEAP ✦</button></div>
  </div>;
}

