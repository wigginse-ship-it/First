function swordFX(c,s,t){
 const back=s==='return cut',spin=s==='spin finish'||s==='spin flourish'
 const light=s==='light'||back||spin
 if(!light&&s!=='heavy')return
 const second=spin&&t>=460; const u=spin?(second?(t-487)/233:(t-124)/194):back?(t-68)/166:(t-(light?147:427))/(light?177:290)
 if(u<0||u>1)return
 c.save()
 const a=spin?-3.12:back?-1.92:light?1.32:-2.08,b=spin?1.34:back?1.11:light?-1.95:0.59
 const head=Math.min(1,second?u*1.32:spin?u*1.32:u*1.62),tail=second?Math.max(0,(u-.28)/.72):spin?Math.max(0,(u-.31)/.69):Math.max(0,(u-.34)/.66)**1.4
 const point=(v,r)=>{let ang=a+(b-a)*v;if(spin){if(second){ang=-.98+v*4.44;return [5+123*r*Math.cos(ang),-121+44*r*Math.sin(ang)]}ang=-.24+3.38*v;return [-10+126*r*Math.cos(ang),-135+21*v+20*r*Math.sin(ang)]};return [(light?14:0)+(light?147:167)*r*Math.cos(ang),(light?-108:-79)+(light?107:174)*r*Math.sin(ang)]}
 c.globalCompositeOperation='lighter'
 function band(radius,width,color,alpha,offset=0){
 c.globalAlpha=alpha*Math.min(1,(1-u)*5)
 c.fillStyle=color;c.beginPath()
 for(let k=0;k<=96;k++){let p=k/96,v=tail+(head-tail)*p-offset;c.lineTo(...point(v,radius))}
 for(let k=96;k>=0;k--){let p=k/96,v=tail+(head-tail)*p-offset;c.lineTo(...point(v,radius-width*Math.sin(Math.PI*p)**.7*p**.66))}
 c.closePath();c.fill()
 }
 band(1,.32,'#487eee',.32);band(1,.155,'#8acaff',.65);band(1,.054,'#fffaf1',.98);band(1.046,.012,'#c7eaff',.8,.04);band(.875,.02,'#c7dbff',.7,.06)
 for(let j=0;j<21;j++){
 let v=(j*.618)%1;if(v>head||v<tail)continue
 let [x,y]=point(v,1.015+.14*((j*53)%17)/17)
 c.globalAlpha=(1-u)*.9;c.fillStyle='#ecfbff';c.fillRect(x,y,j%3+1,1.6)
 }
 let [x,y]=point(head,1)
 c.translate(x,y);c.globalAlpha=Math.min(1,4*(1-u));c.fillStyle='#fffce4'
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-2,0);c.lineTo(0,i%2?19:10);c.lineTo(2,0);c.fill()}
 c.restore()
}

