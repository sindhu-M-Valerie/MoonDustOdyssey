import React, { useEffect, useRef, useState } from "react";

const STYLE = `
  * { box-sizing: border-box; }
  html, body, #root { width: 100%; height: 100%; margin: 0; overflow: hidden; }
  body { background: #070b1d; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
  .odyssey { position: relative; width: 100%; height: 100%; overflow: hidden; color: #f7f2ff; background: radial-gradient(ellipse at 50% 42%, #22254d 0%, #10152f 48%, #070b1d 100%); }
  .odyssey canvas { display: block; width: 100%; height: 100%; outline: none; }
  .hud { position: absolute; z-index: 2; top: 22px; left: 50%; transform: translateX(-50%); width: min(92vw, 760px); display: flex; align-items: center; justify-content: space-between; gap: 14px; pointer-events: none; }
  .brand { text-align: center; flex: 1; }
  .brand h1 { margin: 0; font-size: clamp(18px, 3vw, 30px); letter-spacing: .12em; font-weight: 800; text-shadow: 0 0 22px #b98bff; }
  .brand p { margin: 5px 0 0; color: #b9c4e8; font-size: 10px; letter-spacing: .24em; text-transform: uppercase; }
  .stat { min-width: 86px; padding: 10px 14px; border: 1px solid rgba(193,190,255,.24); border-radius: 15px; background: rgba(10,15,39,.56); backdrop-filter: blur(12px); text-align: center; }
  .stat small { display: block; color: #aab5dc; font-size: 9px; letter-spacing: .16em; text-transform: uppercase; }
  .stat strong { display: block; margin-top: 3px; font-size: 19px; color: #fff1b8; }
  .bottom { position: absolute; z-index: 2; left: 50%; bottom: 25px; transform: translateX(-50%); width: min(92vw, 560px); text-align: center; }
  .hint { display: inline-block; padding: 11px 18px; border: 1px solid rgba(189,190,255,.25); border-radius: 999px; background: rgba(8,13,35,.62); color: #d7def9; font-size: 12px; backdrop-filter: blur(12px); }
  .jump { margin-top: 12px; border: 0; border-radius: 999px; padding: 12px 28px; color: #19132e; background: linear-gradient(135deg,#ffe7a3,#c9a7ff); font-weight: 800; letter-spacing: .12em; cursor: pointer; box-shadow: 0 8px 30px rgba(177,142,255,.3); }
  .jump:active { transform: translateY(2px) scale(.98); }
  .toast { position: absolute; z-index: 3; left: 50%; top: 27%; transform: translate(-50%,-50%); color: #ffe6a6; font-size: clamp(18px,3vw,28px); font-weight: 800; letter-spacing: .1em; text-shadow: 0 0 20px #ffcf7b; pointer-events: none; animation: rise 1.1s ease forwards; }
  @keyframes rise { from { opacity: 0; translate: 0 12px; } 15% { opacity: 1; } to { opacity: 0; translate: 0 -38px; } }
  @media (max-width: 540px) { .hud { top: 12px; gap: 6px; } .stat { min-width: 66px; padding: 8px 9px; } .brand p { display:none; } .hint { font-size: 10px; } }
`;

function makeCat(THREE) {
  const cat = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xb9d9ff, roughness: .72 });
  const pale = new THREE.MeshStandardMaterial({ color: 0xeaf3ff, roughness: .65 });
  const pink = new THREE.MeshStandardMaterial({ color: 0xf3a9c7, roughness: .6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x17213e, roughness: .35 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(.43, 28, 20), fur);
  body.scale.set(.82, 1.08, .9); body.position.y = .48; cat.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 24), fur);
  head.position.set(0, 1.12, .08); cat.add(head);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(.19, .42, 4), fur);
    ear.position.set(side * .27, 1.48, .04); ear.rotation.z = side * -.18; cat.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(.105, .25, 4), pink);
    inner.position.set(side * .27, 1.49, .16); inner.rotation.z = side * -.18; cat.add(inner);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 10), dark);
    eye.position.set(side * .145, 1.16, .455); cat.add(eye);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), pale);
    paw.scale.set(1.15,.65,1); paw.position.set(side*.24,.18,.15); cat.add(paw);
  }
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), pale);
  muzzle.scale.set(1.25,.72,.65); muzzle.position.set(0,.99,.43); cat.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), pink);
  nose.position.set(0,1.07,.52); cat.add(nose);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,.45,-.32), new THREE.Vector3(.28,.42,-.58),
    new THREE.Vector3(.52,.62,-.62), new THREE.Vector3(.55,.9,-.48)
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 24, .065, 8, false), fur);
  cat.add(tail);
  cat.userData.tail = tail;
  return cat;
}

export default function App() {
  const mountRef = useRef(null);
  const gameRef = useRef(null);
  const [score, setScore] = useState(0);
  const [dust, setDust] = useState(0);
  const [toast, setToast] = useState("");
  const [started, setStarted] = useState(false);

  const jump = () => {
    const game = gameRef.current;
    if (!game || game.jumping) return;
    game.jumping = true;
    game.progress = 0;
    game.from.copy(game.cat.position);
    game.to.copy(game.platforms[(game.platformIndex + 1) % game.platforms.length].position);
    game.to.y += .48;
    setStarted(true);
  };

  useEffect(() => {
    const THREE = window.THREE;
    const mount = mountRef.current;
    if (!mount) return;
    if (!THREE) {
      mount.innerHTML = '<div style="display:grid;place-items:center;width:100%;height:100%;padding:32px;color:#f7f2ff;text-align:center;font:16px system-ui;background:#090d22">The 3D engine could not load. Check your internet connection and refresh this preview.</div>';
      return;
    }
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");
      if (!gl) throw new Error("WebGL is unavailable");
    } catch (error) {
      mount.innerHTML = '<div style="display:grid;place-items:center;width:100%;height:100%;padding:32px;color:#f7f2ff;text-align:center;font:16px system-ui;background:#090d22">This browser or device does not currently support WebGL, which Moon Dust Odyssey needs for its 3D world.</div>';
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090d22, .018);
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, .1, 100);
    camera.position.set(0, 8.5, 17);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xabbcff, 0x171329, 1.7));
    const key = new THREE.DirectionalLight(0xffe5c1, 3.2);
    key.position.set(-6, 10, 7); key.castShadow = true; key.shadow.mapSize.set(1024,1024); scene.add(key);
    const rim = new THREE.PointLight(0x8b79ff, 35, 24); rim.position.set(5,3,-5); scene.add(rim);

    const starGeo = new THREE.BufferGeometry();
    const starPositions = [];
    for (let i=0;i<850;i++) {
      const r = 18 + Math.random()*28;
      const a = Math.random()*Math.PI*2;
      starPositions.push(Math.cos(a)*r, (Math.random()-.5)*28, Math.sin(a)*r-8);
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions,3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({color:0xdde5ff,size:.075,transparent:true,opacity:.9}));
    scene.add(stars);

    const moon = new THREE.Group(); scene.add(moon);
    const moonMat = new THREE.MeshStandardMaterial({color:0x858ca9, roughness:1, metalness:.04});
    const globe = new THREE.Mesh(new THREE.SphereGeometry(2.1,48,36), moonMat);
    globe.position.set(0,.1,0); globe.receiveShadow = true; globe.castShadow = true; moon.add(globe);
    for(let i=0;i<18;i++) {
      const a = i*2.4, r = .45 + (i%5)*.27;
      const crater = new THREE.Mesh(new THREE.CircleGeometry(.12+(i%3)*.07,20), new THREE.MeshStandardMaterial({color:0x59617c,roughness:1}));
      crater.position.set(Math.cos(a)*r, .1+Math.sin(a)*r, 1.98);
      crater.scale.set(1, .72, 1); moon.add(crater);
    }
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.45,.018,8,120), new THREE.MeshBasicMaterial({color:0x9b91ff,transparent:true,opacity:.45}));
    halo.rotation.x = Math.PI/2.4; halo.position.y = -.1; moon.add(halo);

    const platforms = [];
    const platformGroup = new THREE.Group(); scene.add(platformGroup);
    for(let i=0;i<8;i++) {
      const angle = i*Math.PI/4;
      const p = new THREE.Group();
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(.9,.78,.28,7,1), new THREE.MeshStandardMaterial({color:i%2?0x8b91b3:0xa4a5c8,roughness:.9}));
      rock.castShadow = true; rock.receiveShadow = true; p.add(rock);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(.82,.86,.08,7), new THREE.MeshStandardMaterial({color:0xc4c4df,roughness:.8}));
      top.position.y=.16; top.castShadow=true; p.add(top);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(.72,.018,6,32), new THREE.MeshBasicMaterial({color:0xb7a1ff,transparent:true,opacity:.65}));
      glow.rotation.x=Math.PI/2; glow.position.y=.22; p.add(glow);
      p.position.set(Math.cos(angle)*4.15, .25+Math.sin(i*1.7)*.25, Math.sin(angle)*4.15);
      platformGroup.add(p); platforms.push(p);
    }

    const cat = makeCat(THREE); cat.position.copy(platforms[0].position); cat.position.y += .48; scene.add(cat);
    const groundGlow = new THREE.Mesh(new THREE.CircleGeometry(7.5,64), new THREE.MeshBasicMaterial({color:0x332c70,transparent:true,opacity:.16,side:THREE.DoubleSide}));
    groundGlow.rotation.x=-Math.PI/2; groundGlow.position.y=-2.15; scene.add(groundGlow);

    const game = {cat,platforms,jumping:false,progress:0,platformIndex:0,from:new THREE.Vector3(),to:new THREE.Vector3(),rotation:0};
    gameRef.current = game;
    let frame = 0, raf;
    const animate = () => {
      raf = requestAnimationFrame(animate); frame++;
      game.rotation += .0015;
      platformGroup.rotation.y = Math.sin(game.rotation)*.12;
      moon.rotation.y += .0007;
      stars.rotation.y -= .00008;
      cat.position.y = game.jumping ? cat.position.y : platforms[game.platformIndex].position.y + .48 + Math.sin(frame*.055)*.035;
      cat.rotation.z = Math.sin(frame*.045)*.035;
      if(cat.userData.tail) cat.userData.tail.rotation.x = Math.sin(frame*.08)*.18;
      if(game.jumping) {
        game.progress = Math.min(1, game.progress + .018);
        const t = game.progress;
        cat.position.lerpVectors(game.from,game.to,t);
        cat.position.y += Math.sin(t*Math.PI)*2.25;
        cat.rotation.z = Math.sin(t*Math.PI)*-.18;
        if(t>=1) {
          game.jumping=false;
          game.platformIndex=(game.platformIndex+1)%platforms.length;
          cat.position.copy(platforms[game.platformIndex].position); cat.position.y += .48;
          setScore(s=>{const next=s+1;if(next%10===0){setDust(Math.floor(next/10));setToast("MOONDUST BONUS ✨");window.setTimeout(()=>setToast(""),1100);}return next;});
        }
      }
      renderer.render(scene,camera);
    };
    animate();

    const resize = () => {
      const w=mount.clientWidth,h=mount.clientHeight;
      camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
    };
    window.addEventListener("resize",resize);
    return () => {
      cancelAnimationFrame(raf); window.removeEventListener("resize",resize);
      renderer.dispose(); mount.removeChild(renderer.domElement);
      scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});
      gameRef.current=null;
    };
  }, []);

  useEffect(() => {
    const onKey = e => { if(e.code==="Space"||e.code==="ArrowUp"){e.preventDefault();jump();} };
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  }, []);

  return (
    <div className="odyssey" onPointerDown={()=>jump()}>
      <style>{STYLE}</style>
      <div ref={mountRef} style={{position:"absolute",inset:0}} />
      <div className="hud">
        <div className="stat"><small>Score</small><strong>{score}</strong></div>
        <div className="brand"><h1>☾ MOON DUST ODYSSEY</h1><p>A little leap across the lunar skies</p></div>
        <div className="stat"><small>Dust shards</small><strong>✧ {dust}</strong></div>
      </div>
      {toast && <div className="toast">{toast}</div>}
      <div className="bottom">
        <div className="hint">{started ? "Keep leaping • Land on the next glowing platform" : "Your tiny astronaut is ready. Make the first leap!"} · SPACE / ↑ / TAP</div><br/>
        <button className="jump" onClick={jump}>JUMP ✦</button>
      </div>
    </div>
  );
}
