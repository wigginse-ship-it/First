const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:552},deviceScaleFactor:1});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8766/index.html');await p.waitForTimeout(2500);await p.click('#newBtn');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.updatePlayer=function(){};window.updateWorld=function(){};window.drawBossRoom=function(){};window.mechList=function(){};window.mechBoxes=function(){};window.secretList=function(){};window.secretBoxes=function(){};window.shadow=function(){};
 for(const s of ['#hud','#controls','#banner','#combo','#go']){const e=document.querySelector(s);if(e)e.style.display='none'}
 enemies.length=0;props.length=0;P.x=-900;P.y=-900;
 window.THM='bloom';for(const k in THEMES){if(THEMES[k].grade)THEMES[k].grade.vig='rgba(255,255,255,0)'}window.drawWorld=function(id,cx,t){drawFloor(window.THM,THEMES[window.THM],cx,5)}; const d=window.drawScene;});
const out='cl/bg';fs.mkdirSync(out,{recursive:true});
const zones=[['bloom',2200],['bloom2',1700],['bloomBoss',1000]];
for(const [th,len] of zones){
  const dat=await p.evaluate((th)=>{window.THM=th;stage.theme=th;bgKey='';buildBackground(th,stageIdx*97+13);
    const T=THEMES[th];const c=document.createElement('canvas');c.width=1280;c.height=476;const g=c.getContext('2d');
    const gr=g.createLinearGradient(0,0,0,476);gr.addColorStop(0,T.sky[0]);gr.addColorStop(.45,T.sky[1]);gr.addColorStop(.82,T.sky[2]);gr.addColorStop(1,T.sky[3]);g.fillStyle=gr;g.fillRect(0,0,1280,476);
    const sx=1280*T.sun[0]/ (1) *0+ 1280*.5*T.sun[0]*2/2, sy=476*T.sun[1];
    const sg=g.createRadialGradient(sx,sy,8,sx,sy,320);sg.addColorStop(0,`rgba(${T.sun[2]},.95)`);sg.addColorStop(.15,`rgba(${T.sun[2]},.5)`);sg.addColorStop(1,`rgba(${T.sun[2]},0)`);g.fillStyle=sg;g.fillRect(sx-320,sy-320,640,640);
    return {far:bgFar.toDataURL('image/png'),mid:bgMid.toDataURL('image/png'),sky:c.toDataURL('image/png'),th:T.name};},th);
  for(const k of ['far','mid','sky']) fs.writeFileSync(`${out}/${th}_${k}.png`,Buffer.from(dat[k].split(',')[1],'base64'));
  for(let cx=0;cx<len;cx+=640){const c2=Math.min(cx,len-640);
    await p.evaluate((c)=>{camX=c},c2);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.waitForTimeout(80);
    await p.screenshot({path:`${out}/${th}_floor_${c2}.png`,clip:{x:0,y:308,width:1280,height:244}});
    if(c2!==cx)break;}
  console.log(th,dat.th);
}
await b.close()})();
