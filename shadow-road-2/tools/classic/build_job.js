const fs=require('fs');
const FT=3.075, P=(i,n)=>n<2?0:i/(n-1), arc=(p,h)=>h*Math.sin(Math.PI*p);
const clipsFor=(type,o)=>{
  const C=[], plans=o.plans, human=o.human;
  const frames=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,n,P(i,n)));
  if(!o.fly) C.push({name:o.hop?'idle':'idle',frames:frames(4,(i,n)=>({ft:FT+i*o.period/n,set:{}}))});
  else C.push({name:'idle',frames:frames(4,(i,n)=>({ft:FT+i*o.period/n,set:{}}))});
  if(o.hop) C.push({name:'hop',frames:[[1.3,.82,0],[.85,1.18,22],[.8,1.22,34],[.92,1.08,18],[1.3,.82,0]].map(([sx,sy,z])=>({ft:FT,set:{state:'idle',sq:sy,z}}))});
  if(!o.fly&&!o.hop) C.push({name:'walk',frames:frames(6,(i,n)=>({ft:FT,set:{walk:i/n*6.2832+.01,vx:40}}))});
  C.push({name:'wind',frames:frames(3,(i,n)=>({ft:FT,set:{state:'wind',plan:plans[0],windMax:1,t:1-(i+.5)/n}}))});
  C.push({name:'hurt',frames:[{ft:FT,set:{state:'hurt',t:.3,sqx:1.12,sqy:.88,rotA:-.12,DK:.08}},{ft:FT,set:{state:'hurt',t:.15,sqx:.96,sqy:1.04,rotA:-.05}}]});
  if(!o.fly){
    if(o.hop){C.push({name:'down',frames:[{ft:FT,set:{state:'hurt',t:.2,sqx:1.2,sqy:.75}},{ft:FT,set:{state:'down',t:.8}}]});}
    else C.push({name:'down',frames:[{ft:FT,set:{state:'hurt',t:.3,rotA:-.55,DK:.4}},{ft:FT,set:{state:'hurt',t:.3,rotA:-1.05,DK:.75}},{ft:FT,set:{state:'down',t:.8}}]});
  }
  if(o.fly) C.push({name:'ko',frames:frames(4,(i,n,p)=>({ft:FT,set:{state:'hurt',t:.3,rotA:-.5*p*2.4,z:o.hover*(1-p*.85),sqy:1-.05*p}}))});
  else if(o.hop) C.push({name:'ko',frames:[{set:{state:'hurt',sqx:1.1,sqy:.9}},{set:{state:'hurt',sqx:1.25,sqy:.7}},{set:{state:'down',t:.8}},{set:{state:'down',t:.8,sqy:.9}}].map(f=>Object.assign({ft:FT},f))});
  else C.push({name:'ko',frames:[{set:{state:'hurt',rotA:-.4,DK:.3}},{set:{state:'hurt',rotA:-.9,DK:.65}},{set:{state:'hurt',rotA:-1.35,DK:1}},{set:{state:'down',t:.8}}].map(f=>Object.assign({ft:FT},f))});
  for(const pl of plans){
    if(pl==='shoot'&&o.human) C.push({name:pl,frames:frames(4,(i,n,p)=>({ft:FT,set:{state:'wind',plan:pl,windMax:1,t:[.14,.08,.03,.0][i]}}))});
    else if(pl==='swing'||pl==='bite'||pl==='shoot') C.push({name:pl,frames:frames(4,(i,n,p)=>({ft:FT,set:{state:'strike',plan:pl,t:.2*(1-p)}}))});
    else if(pl==='pounce'&&o.hop) C.push({name:pl,frames:frames(5,(i,n,p)=>({ft:FT,set:{state:'pounce',plan:pl,z:arc(p,28),sq:1.3-.3*p,t:.5}}))});
    else if(pl==='pounce') C.push({name:pl,frames:frames(5,(i,n,p)=>({ft:FT,set:{state:i===0||i===4?'strike':'leap',plan:pl,z:arc(p,42),t:.1}}))});
    else if(pl==='charge') C.push({name:pl,frames:frames(5,(i,n,p)=>({ft:FT,set:{state:'dash',plan:pl,t:.8*(1-p),walk:i*1.3+.01,vx:300}}))});
    else if(pl==='slam') C.push({name:pl,frames:frames(6,(i,n)=>i<3?{ft:FT,set:{state:'leap',plan:pl,z:70*Math.sin(Math.PI*(i+1)/4),vz:0}}:{ft:FT,set:{state:'strike',plan:pl,around:true,t:.3*(1-(i-3)/2)}})});
  }
  return C;
};
const F=(type,o,extra)=>Object.assign({type,clips:clipsFor(type,o)},extra);
const foes=[
 F('slime',{hop:1,plans:['pounce'],period:1.047},{w:200,h:200,fy:.82}),
 F('boar',{plans:['charge','bite'],period:2.09},{w:360,h:240,fy:.8}),
 F('wisp',{fly:1,hover:46,plans:['shoot'],period:1.25},{hover:46,w:240,h:260,fy:.5}),
 F('lantern',{fly:1,hover:50,plans:['shoot'],period:3.14},{hover:50,w:240,h:260,fy:.5}),
 F('bandit',{human:1,plans:['swing','pounce'],period:2.5},{w:340,h:360,fy:.8}),
 F('archer',{human:1,plans:['shoot'],period:2.5},{w:340,h:360,fy:.8}),
 F('sentinel',{human:1,plans:['swing'],period:2.5},{w:360,h:380,fy:.8}),
 F('golem',{plans:['swing','slam'],period:3.14},{w:440,h:460,fy:.82}),
];
const only=process.env.ONLY?process.env.ONLY.split(','):null;
fs.writeFileSync(process.argv[2],JSON.stringify({out:process.argv[4]||'cl/all',foes:foes.filter(f=>!only||only.includes(f.type))}));
