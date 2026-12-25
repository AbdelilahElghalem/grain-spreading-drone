// Timing, flight path, grain flow, sensor readings and air formulas. No drawing here, so the tests can use it too.
// Lengths in mm, time in s, weight in kg, unless a name says otherwise. All sensor readings are scripted, not measured.
const PI=Math.PI;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)},seg=(t,a,b)=>sm((t-a)/(b-a)),lerp=(a,b,k)=>a+(b-a)*k,win=(t,a,b,f=.5)=>Math.min(seg(t,a,a+f),1-seg(t,b-f,b));
const T1=62;
// ---------- section 2: timing
const T2=89,FULL=10;const TK=20.6,GO=24,STOP0=43,STOP1=45,RE=47.4,EMPTY=55,HALT=56.6,TURN=58.2,BACK=59.8,BR=73.8,DOWN=77.8,LAND=82,CO=84.4;
// after the tank is empty: turn round, fly home at 10 m/s, land, open the cap. BR is set so that the way home is exactly as long as the way out
const yaw=t=>PI*seg(t,TURN,TURN+2.2),home=t=>Math.abs(look(Y,t))/1000;
const speed=t=>5*(seg(t,GO,GO+1.6)-seg(t,STOP0,STOP1)+seg(t,RE,RE+1.8)-seg(t,HALT,HALT+1.8))-10*(seg(t,BACK,BACK+3.4)-seg(t,BR,BR+3.8));
const spread=t=>seg(t,GO+1.8,GO+2.4)-seg(t,43.6,44.2)+seg(t,49,49.6);
const damp=t=>1-.18*seg(t,35,35.9);const rpm=t=>spread(t)>.02?(154+34*seg(t,36.1,37.9))*spread(t)*(1-seg(t,56.2,56.7)):0;
const flow=t=>t<EMPTY?rpm(t)*.065*damp(t):0;
const N2=Math.ceil(T2*50)+1,Y=new Float32Array(N2),MS=new Float32Array(N2);{let y=0,m=0;for(let i=0;i<N2;i++){const t=i/50;y-=speed(t)*20;m+=flow(t);Y[i]=y;MS[i]=m}for(let i=0;i<N2;i++)MS[i]/=m}
const look=(A,t)=>{const u=clamp(t*50,0,N2-1.001),i=Math.floor(u);return lerp(A[i],A[i+1],u-i)};
const TREE=look(Y,STOP1)-8200,HILL=look(Y,40.2);
const ground=y=>1500*Math.exp(-Math.pow((y-HILL)/9500,2));
const pX=t=>6600*(seg(t,45.6,48.2)-seg(t,69,74)),pY=t=>look(Y,t),hgt=t=>3000*(seg(t,TK,GO-.3)-seg(t,DOWN,LAND));
const pZ=t=>ground(pY(t))+520+hgt(t)+(hgt(t)>60?12*Math.sin(t*2.1):0);
const mass=t=>t<6.4?0:t<15.2?FULL*lerp((t-6.4)/8.8,sm((t-6.4)/8.8),.35):FULL*(1-look(MS,t));
const noise=(t,a)=>a*(Math.sin(t*17.3)+.6*Math.sin(t*31.7+1)+.5*Math.sin(t*7.9+2))/2;
const flying=t=>t>TK+.4&&t<LAND-.3;
const shownMass=t=>Math.max(0,mass(t)+(flying(t)?noise(t,.045):noise(t,.008)));
const flowShown=t=>Math.max(0,look(FM,t));const FM=(()=>{const f=new Float32Array(N2);let s=0;for(let i=0;i<N2;i++){const t=i/50;s+=(flow(t)-s)*.055;f[i]=s+(s>.4?noise(t,.16):0)}return f})();
const obst=t=>{if(!flying(t)||t>47.2)return null;const d=(pY(t)-TREE-2300)/1000;return d<30?d:null};
const capOpen=t=>t>4&&t<17.9||t>CO+.1;const beamHit=t=>t<EMPTY+.15&&spread(t)>.3&&t<56.4;
const props=t=>seg(t,18.7,20.6)*(1-seg(t,LAND+.2,LAND+2));const PA=(()=>{const f=new Float32Array(N2);let a=0;for(let i=0;i<N2;i++){a+=props(i/50)*17/50*2*PI*.62;f[i]=a}return f})();const RA=(()=>{const f=new Float32Array(N2);let a=0;for(let i=0;i<N2;i++){a+=rpm(i/50)/154*.55*2*PI/50;f[i]=a}return f})();
const volt=t=>lerp(50.2,48.9,seg(t,19,21))-1.9*clamp((t-21)/42)-.3*clamp((t-63)/19)+.5*seg(t,LAND,LAND+2),charge=t=>100-34*clamp((t-20)/43)-9*clamp((t-63)/19),temp=t=>21+10*clamp((t-19)/40);
const MSG=[[0,3.4,'Self-test: all sensors answer','ok'],[3.4,4,'Ready to load','ok'],[4,6.4,'Cap open. Take-off is blocked','warn'],[6.4,15.4,'Loading grain. Take-off is blocked','warn'],[15.4,17.9,'Tank full. Close the cap','warn'],[17.9,18.7,'Cap closed. Ready for take-off','ok'],[18.7,GO,'Taking off','ok'],[GO,GO+1.9,'Leaving the landing pad','ok'],[GO+1.9,35.3,'Spreading, target 10 kg per minute','ok'],[35.3,36.2,'Flow too low: 8 kg per minute','warn'],[36.2,38.4,'Correcting: roller turns faster','warn'],[38.4,42,'Flow back on target','ok'],[42,44.6,'Obstacle ahead: slowing down','warn'],[44.6,47.2,'Stopped. Spreader paused','bad'],[47.2,49.4,'Path clear: going around','ok'],[49.4,EMPTY+.2,'Spreading, target 10 kg per minute','ok'],[EMPTY+.2,56.5,'Tank empty: roller turns, but no grain falls','warn'],[56.5,BACK,'Tank empty. Spreader off, turning home','ok'],[BACK,DOWN,'Flying back to the filling station','ok'],[DOWN,LAND,'Landing at the filling station','ok'],[LAND,CO+.1,'Landed. 10.0 kg spread','ok'],[CO+.1,99,'Cap open. Ready to refill, take-off blocked','warn']];
const kgT=39.016,airAt=(fly,wd)=>{const a=fly+wd,W=kgT*9.80665,r=1.225,dr=.5*r*.42*a*a+.002*W*a,vh=Math.sqrt(W/(2*r*6*PI*.381**2)),q=(a/vh)**2,vi=vh*Math.sqrt(Math.sqrt(q*q/4+1)-q/2),hv=1.15*W*vh/.85/.9;return{drag:dr,lean:Math.atan(dr/W),hover:hv,p:(1.15*W*vi+.15*hv*.9*(1+4.65*(a/103)**2)+dr*a)/.9,low:.5*r*.315*a*a,high:.5*r*.525*a*a+.008*W*a}};
const table=(W,n,...x)=>{const{axes,values}=W[n];const f=(v,i)=>{if(i==axes.length)return v;const a=axes[i],q=clamp(x[i],a[0],a.at(-1));let j=0;while(j<a.length-2&&q>=a[j+1])j++;const k=(q-a[j])/(a[j+1]-a[j]);return lerp(f(v[j],i+1),k?f(v[j+1],i+1):0,k)};return f(values,0)};
const T3=40,TW=20;
export{clamp,sm,seg,lerp,win,T1,T2,FULL,TK,GO,STOP0,STOP1,RE,EMPTY,HALT,TURN,BACK,BR,DOWN,LAND,CO,yaw,home,speed,spread,damp,rpm,flow,N2,Y,MS,look,TREE,HILL,ground,pX,pY,hgt,pZ,mass,noise,flying,shownMass,flowShown,FM,obst,capOpen,beamHit,props,PA,RA,volt,charge,temp,MSG,kgT,airAt,table,T3,TW,PI};
