const {chromium}=require('playwright');
const fs=require('fs');
const job=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:job.vp||{width:960,height:540},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8766/index.html');await p.waitForTimeout(2500);await p.click('#newBtn');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.updatePlayer=function(){};window.updateWorld=function(){};window.BGC='#000';window.drawWorld=function(){ctx.fillStyle=window.BGC;ctx.fillRect(-3000,-3000,9000,9000)};window.drawBossRoom=function(){};
 window.shadow=function(){};window.mechList=function(){};window.mechBoxes=function(){};window.secretList=function(){};window.secretBoxes=function(){};
 for(const s of ['#hud','#controls','#banner','#combo','#go']){const e=document.querySelector(s);if(e)e.style.display='none'}
 enemies.length=0;props.length=0;P.x=-900;P.y=-900;camX=0;window.FIXT=3;const _hp=window.humanEnemyPose;const _dt=window.drawTell;window.drawTell=function(e,t){if(window.TELL)_dt(e,t)};window.humanEnemyPose=function(e){const p=_hp(e);if(e.DK){p.downK=e.DK;}return p};
 const _d=window.drawEnemy;window.drawEnemy=function(e,t){ if(e!==window.E){return;} const m=ctx.getTransform();const cv=mainCtx.canvas,r=cv.getBoundingClientRect();window.GROUND=[r.left+(m.a*e.x+m.c*e.y+m.e)*r.width/cv.width, r.top+(m.b*e.x+m.d*e.y+m.f)*r.height/cv.height];window.FOOT=[r.left+(m.a*e.x+m.c*(e.y-e.z)+m.e)*r.width/cv.width, r.top+(m.b*e.x+m.d*(e.y-e.z)+m.f)*r.height/cv.height]; _d(e,window.FIXT)};});
const KK=await p.evaluate(()=>K*document.querySelector('canvas').getBoundingClientRect().width/mainCtx.canvas.width);const out=job.out;fs.mkdirSync(out,{recursive:true});const meta={};
for(const f of job.foes){
  await p.evaluate((f)=>{enemies.length=0;corpses.length=0;const e=spawnEnemy(f.type,1,!!f.boss);e.x=f.x||320;e.y=f.y||300;e.facing=1;e.hp=e.maxHp=1e9;e.cd=1e9;window.E=e;window.FX0=e.x;},f);await p.waitForTimeout(1500);
  for(const c of f.clips){
    for(let i=0;i<c.frames.length;i++){
      const fr=c.frames[i];
      await p.evaluate(([f,fr])=>{const e=window.E;Object.assign(e,{state:'idle',t:0,windMax:1,plan:null,z:(f.hover||0),vx:0,vz:0,sq:1,sqx:1,sqy:1,rotA:0,DK:0,enraged:false,stunAt:0,phase:1,air:false,dead:false,flash:0,jit:0,walk:0,x:window.FX0},fr.set||{});window.FIXT=fr.ft!==undefined?fr.ft:3;},[f,fr]);await p.evaluate((tl)=>{window.TELL=tl},!!c.tell);
      const sh={};
      for(const bg of ['#000','#fff']){
        await p.evaluate((c)=>{BGC=c},bg);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.waitForTimeout(60);
        const foot=await p.evaluate(()=>window.FOOT); if(!foot){console.log('no foot',f.type,c.name,i);continue}
        const W=f.w||240,H=f.h||260,fx=f.fx||.5,fy=f.fy||.82;
        const x=Math.round(foot[0]-W*fx),y=Math.round(foot[1]-H*fy);
        await p.screenshot({path:`${out}/${f.type}__${c.name}__${i}_${bg=='#000'?'b':'w'}.png`,clip:{x:Math.max(0,x),y:Math.max(0,y),width:W,height:H}});
        sh.clip=[x,y,W,H];sh.foot=foot;
      }
      const gr=await p.evaluate(()=>window.GROUND);meta[`${f.type}__${c.name}__${i}`]={foot:sh.foot,clip:sh.clip,ground:gr,cg:!!c.clipGround};
    }
  }
}
meta._K=KK;fs.writeFileSync(`${out}/meta.json`,JSON.stringify(meta));
await b.close()})();
