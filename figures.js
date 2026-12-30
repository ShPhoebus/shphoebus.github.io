// Small diagrams for the writing index. Each pen stroke is a sampled curve.
const plate=(()=>{
 const {sin,cos,PI}=Math, sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const colors=['currentColor','var(--blue)','var(--faint)','var(--bg)']
 let paths
 function line(p,w=1,a=1,c=0){paths.push([p,w,a,c])}
 function dot(x,y,r,c=1,a=1){paths.push([[x,y,r],0,a,c])}
 function cubic(p,q,v,z,w=1,c=0){
   line(sample(36,t=>{
    const u=1-t
    return [0,1].map(i=>p[i]*u*u*u+3*q[i]*t*u*u+3*v[i]*t*t*u+z[i]*t*t*t)
   }),w,1,c)
 }
 function trajectory(){
  line([[4,63],[134,63]],.85,.57)
  let loc=(t)=>[10+83*t,56.8-179*t*(1-t)]
  line(sample(72,loc),1,.85)
  for(let i=0;i<=6;i++){
    let [x,y]=loc(i/6)
    dot(x,y,6.3,3)
    if(i===4){dot(x,y,6.8);continue}
    line(sample(48,t=>[x+6.1*cos(t*PI*2),y+6.1*sin(t*PI*2)]),1,.49+i*.08)
  }
  let next=t=>[93+37*t,56.8-59*t*(1-t)]
  for(let i=0;i<10;i++)line([next(i/10),next((i+.45)/10)],1,.68)
 }
 function history(){
  for(let j=0;j<3;j++){
   const q=(u,v)=>[14+j*28+u*49+v*4,21-5*j-9*u+44*v]
   for(let k=0;k<15;k++)line([q(k/14,0),q(k/14,1)],.53,.15)
   line([q(0,0),q(1,0),q(1,1),q(0,1),q(0,0)],1,.45+.25*j)
   const [x,y]=q(.49,.62-.15*j)
   dot(x,y,5,1,.28+.34*j)
  }
 }
 function branching(){
  let st=[11,58],v=[47,40],end=[125,45]
  cubic(st,[33,60],[23,35],v,1.55)
  cubic(v,[65,42],[81,71],[117,59],.98,2)
  cubic(v,[71,44],[73,17],[92,15],1.45,1)
  cubic([92,15],[104,12],[110,18],[122,12],1.45,1)
  cubic(v,[81,44],[82,22],end,1.1,2)
  for(const [x,y] of [st,v,end,[117,59]]){
   dot(x,y,3.8,0);dot(x,y,2.75,3)
  }
  dot(122,12,4.2)
  dot(92,15,2.6)
 }
 function strokes(key){
  paths=[]
  ;({wave:trajectory,blocks:history,orbit:branching}[key]||trajectory)()
  return paths
 }
 function svg(key){
   const els=strokes(key).map(([points,w,a,c])=>w===0?
   `<circle cx="${points[0]}" cy="${points[1]}" r="${points[2]}" fill="${colors[c]}" opacity="${a}"/>`:
   `<polyline points="${points.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' ')}" stroke-width="${w}" stroke="${colors[c]}" opacity="${a}"/>`)
   return `<svg viewBox="0 0 138 76" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${els.join('')}</svg>`
 }
 return {diagram:svg,strokes}
})();
