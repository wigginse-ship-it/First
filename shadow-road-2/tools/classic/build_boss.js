const fs=require('fs');const FT=3.075,P=(i,n)=>n<2?0:i/(n-1);
const fr=(n,fn)=>Array.from({length:n},(_,i)=>Object.assign({ft:FT},fn(i,n,P(i,n))));
const C=[
 {name:'idle',frames:fr(4,(i,n)=>({ft:FT+i*3.93/n,set:{}}))},
 {name:'walk',frames:fr(6,(i,n)=>({set:{walk:i/n*6.2832+.01,vx:30}}))},
 {name:'wind',frames:fr(3,(i,n)=>({set:{state:'wind',plan:'bite',windMax:1,t:1-(i+.5)/n}}))},
 {name:'hurt',frames:[{set:{state:'hurt',t:.3,sqx:1.06,sqy:.94,rotA:-.06}},{set:{state:'hurt',t:.15,rotA:-.02}}].map(f=>Object.assign({ft:FT},f))},
 {name:'down',frames:[.1,.3,.6].map(u=>({ft:FT,set:{state:'down',t:.8,stunAt:FT-u}}))},
 {name:'ko',frames:fr(4,(i,n,p)=>({set:{state:'hurt',t:.3,rotA:-.5*p,sqy:1-.1*p,sqx:1+.05*p}}))},
 {name:'bite',frames:fr(4,(i,n,p)=>({set:{state:'strike',plan:'bite',t:.2*(1-p)}}))},
 {name:'sweep',tell:1,frames:fr(6,(i,n)=>i<3?{set:{state:'wind',plan:'sweep',windMax:1,t:1-(.25+.7*i/2)}}:{set:{state:'strike',plan:'sweep',around:true,t:.3*(1-(i-3)/2)}})},
 {name:'roll',frames:fr(6,(i,n,p)=>({set:{state:'dash',plan:'roll',t:.9*(1-p),walk:i*1.05+.01,vx:300}}))},
 {name:'erupt',tell:1,frames:fr(6,(i,n)=>i<3?{set:{state:'wind',plan:'bramble',windMax:1,t:1-[.2,.5,.9][i]}}:{set:{state:'recover',plan:'bramble',t:[.7,1.0,1.2][i-3]}})},
 {name:'submerge',clipGround:1,frames:fr(6,(i,n,p)=>({set:{state:'idle',plan:'submerge',z:-110*p}}))},
 {name:'roar',frames:fr(4,(i,n,p)=>({set:{state:'wind',plan:'roar',windMax:1,t:1-(.2+.8*p)}}))},
 {name:'emerge',clipGround:1,frames:fr(5,(i,n,p)=>({set:{state:'idle',z:-110*(1-p)}}))},
 {name:'phase',frames:[{set:{phase:1}},{set:{phase:2,enraged:false}},{set:{phase:3,enraged:true}}].map(f=>Object.assign({ft:FT},f))},
];
fs.writeFileSync('jobBoss.json',JSON.stringify({out:'cl/BOSS',vp:{width:1280,height:552},foes:[{type:'mossback',boss:true,x:320,y:340,w:1000,h:600,fx:.5,fy:.85,clips:C}]}));
