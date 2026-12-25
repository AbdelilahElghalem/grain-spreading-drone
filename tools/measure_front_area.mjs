// Measures the front area of each group of parts at 7 degrees of lean, in m2. Run: node tools/measure_front_area.mjs   (needs Node, takes a few seconds)
import fs from 'fs';import zlib from 'zlib';
const d=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('./drone_mesh.json.gz',import.meta.url))));
const g=n=>/^(motors|hubs)_/.test(n)?'motors':/^blades/.test(n)?'blades':/^arm_tubes/.test(n)?'arms':/^(hopper|filler|cap_|click|tongue|strap|switch_|magnet)/.test(n)?'tank':/^(radar|terrain|obstacle|housing)/.test(n)?'tank':/^(leg_tubes|leg_br|leg_te|bracket|tee_)/.test(n)?'legs':/^(skid)/.test(n)?'skids':/^(metering|roller|spinner|spreader|disc|hub_tip|hub_side|grain|light|panel|right_panel|left_panel|tank_seal)/.test(n)?'spreader':/^(gnss|radio)/.test(n)?'antennas':/^(load|cell|beam|right_beam|left_beam|tank_)/.test(n)?'support':'centre';
const res=2;const cache=new Map();const dec=(S,k,A)=>{let c=cache.get(S);if(!c)cache.set(S,c={});if(!c[k]){const b=Buffer.from(S[k],"base64");c[k]=new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}return c[k]};
function run(th){const c=Math.cos(th),s=Math.sin(th);const W=1300,H=700,x0=-1300,z0=-700;const nx=2*W/res,nz=2*H/res;const m={},all=new Uint8Array(nx*nz);
 for(const b of d.bodies){const n=b.id.split('#').pop(),k=g(n);const S=d.shapes[b.shape];const V=dec(S,"positions",Float32Array),T=dec(S,"indices",Uint32Array);const M=b.matrix;m[k]??=new Uint8Array(nx*nz);
  const P=[];for(let i=0;i<V.length/3;i++){const x=V[3*i],y=V[3*i+1],z=V[3*i+2];const X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],Z=M[2]*x+M[6]*y+M[10]*z+M[14];
   P.push([(X-x0)/res,(Z*c+Y*s-z0)/res]);}  // seen along the wind (0,c,-s)
  for(let t=0;t<T.length;t+=3){const a=P[T[t]],q=P[T[t+1]],r=P[T[t+2]];const xa=Math.max(0,Math.ceil(Math.min(a[0],q[0],r[0])-.5)),xb=Math.min(nx-1,Math.floor(Math.max(a[0],q[0],r[0])-.5)),ya=Math.max(0,Math.ceil(Math.min(a[1],q[1],r[1])-.5)),yb=Math.min(nz-1,Math.floor(Math.max(a[1],q[1],r[1])-.5));
   const A=(q[0]-a[0])*(r[1]-a[1])-(q[1]-a[1])*(r[0]-a[0]);if(Math.abs(A)<1e-9)continue;
   for(let j=ya;j<=yb;j++)for(let i=xa;i<=xb;i++){const px=i+.5,py=j+.5;const u=((q[0]-a[0])*(py-a[1])-(q[1]-a[1])*(px-a[0]))/A,v=((r[0]-q[0])*(py-q[1])-(r[1]-q[1])*(px-q[0]))/A,w=1-u-v;if(u>=-1e-9&&v>=-1e-9&&w>=-1e-9){m[k][j*nx+i]=1;all[j*nx+i]=1}}}}
 const o={};for(const k in m){let c=0;for(const v of m[k])c+=v;o[k]=+(c*res*res/1e6).toFixed(4)}let c2=0;for(const v of all)c2+=v;o.TOTAL=+(c2*res*res/1e6).toFixed(4);return o}

// each body on its own at 7 degrees (front and rear parts both meet the air)
const th=7*Math.PI/180;const want=/^(motors_|leg_tubes|skids|gnss|radio$|arm_tubes)/;const sum={};
for(const b of d.bodies){const n=b.id.split('#').pop();if(!want.test(n))continue;const keep=d.bodies;d.bodies=[b];const o=run(th);d.bodies=keep;const k=n.replace(/\[.*/,'').replace(/_(left|right)_turn|_[ab]$/,'');sum[k]=(sum[k]||0)+o.TOTAL}
console.log('single',JSON.stringify(sum));console.log('7deg',JSON.stringify(run(th)));
