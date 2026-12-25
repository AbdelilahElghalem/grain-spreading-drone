// Air resistance, lean and battery power at different speeds, with 10 kg of wheat. Run: node tests/air_resistance.mjs   (needs Node)
// The same formulas as the "Check airflow" result. An estimate, not a wind tunnel.
const mass=39.016,g=9.80665,rho=1.225,W=mass*g,disc=6*Math.PI*.381**2,CdA=.42;
export function at(v){const drag=.5*rho*CdA*v*v+.002*W*v,vh=Math.sqrt(W/(2*rho*disc)),q=(v/vh)**2,vi=vh*Math.sqrt(Math.sqrt(q*q/4+1)-q/2),hover=1.15*W*vh/.85/.9;
 return{drag,low:.5*rho*.315*v*v,high:.5*rho*.525*v*v+.008*W*v,lean:Math.atan(drag/W)*180/Math.PI,power:(1.15*W*vi+.15*hover*.9*(1+4.65*(v/103)**2)+drag*v)/.9}}
console.log('speed   air pushes   (low to high)    lean    battery power');
for(const v of[0,3,5,8,10,12]){const r=at(v);console.log(`${String(v).padStart(2)} m/s   ${r.drag.toFixed(1).padStart(5)} N   (${r.low.toFixed(0)} to ${r.high.toFixed(0)} N)   ${r.lean.toFixed(1)} deg   ${(r.power/1000).toFixed(2)} kW`)}
