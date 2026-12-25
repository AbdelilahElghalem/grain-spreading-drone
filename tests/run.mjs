// Checks of the test run, the air results and the packed 3D parts. Run: node tests/run.mjs
// With --perturb the drone does not go around the tree. The tree check must then fail.
import fs from 'node:fs';
import {T2, FULL, TK, GO, EMPTY, BACK, DOWN, LAND, CO, yaw, speed, spread, rpm, flowShown, pX, pY, pZ, hgt, ground, mass, flying, capOpen, beamHit, props, TREE, MSG, airAt, table} from '../src/js/10-logic.js';
const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const D = read('../src/data/geometry.json'), R = read('results.json');
const x = t => process.argv.includes('--perturb') ? 0 : pX(t);
let bad = 0;
const check = (name, ok, info = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, info); if (!ok) bad++; };
const T = Array.from({length: Math.round(T2 * 50)}, (_, i) => i / 50), near = (a, b, e) => Math.abs(a - b) <= e;

// 1. grain
check('the tank fills to 10 kg and ends empty', mass(0) === 0 && near(mass(16), FULL, .01) && near(mass(T2), 0, .01));
check('the grain only gets less after take-off', T.filter(t => t > TK).every(t => mass(t + .02) <= mass(t) + 1e-9));
check('wheat falls only while the drone moves', T.filter(t => spread(t) > .4 && t < EMPTY).every(t => speed(t) > .5));
check('no wheat lands on the pad', T.filter(t => beamHit(t)).every(t => pY(t) < -4750));

// 2. the spreader corrects itself
const steady = T.filter(t => t > 40 && t < 42.5).map(flowShown), damp = Math.min(...T.filter(t => t > 34 && t < 38).map(flowShown));
check('the flow returns to 10 kg per minute after damp grain', damp < 9 && steady.every(f => near(f, 10, .4)), `dips to ${damp.toFixed(1)}, then ${steady.at(-1).toFixed(1)} kg/min`);
check('the roller turns faster to correct the flow', rpm(39) > rpm(33) + 20 && rpm(39) <= 200, `${rpm(33).toFixed(0)} to ${rpm(39).toFixed(0)} rpm, motor limit 200`);

// 3. flight path
check('height above the soil is 3 m between take-off and landing', T.filter(t => t > GO && t < DOWN).every(t => near(hgt(t), 3000, 1)));
check('the drone never goes into the ground', T.every(t => pZ(t) >= ground(pY(t)) + 519));
const DRONE = 1491, CROWN = 2400, gap = Math.min(...T.filter(flying).map(t => Math.hypot(x(t), pY(t) - TREE))) - DRONE - CROWN;
check('the drone keeps clear of the tree, both ways', gap > 1000, `closest ${(gap / 1000).toFixed(1)} m`);
let jump = 0; for (const t of T.slice(0, -2)) jump = Math.max(jump, Math.hypot(pX(t + .02) - pX(t), pY(t + .02) - pY(t)) / 20);
check('no jumps in the path', jump < 11, `top speed ${jump.toFixed(1)} m/s`);
check('it faces the way it flies', T.filter(t => speed(t) > .5).every(t => yaw(t) < .01) && T.filter(t => speed(t) < -.5).every(t => yaw(t) > 3));
check('it lands on the pad where it started', near(pY(LAND), 0, 50) && near(pX(LAND), 0, 1), `${Math.abs(pY(LAND)).toFixed(0)} mm off`);

// 4. safety on the ground
check('the cap is closed whenever the propellers turn', T.filter(t => props(t) > 0).every(t => !capOpen(t)));
check('the cap opens again at the filling station', capOpen(CO + 1) && props(CO) === 0);
check('messages follow each other', MSG.every((m, i) => i === 0 || m[0] === MSG[i - 1][1]), `${MSG.length} messages`);

// 5. air results
const a5 = airAt(5, 0), a10 = airAt(5, 5), g = m => table(D.wind, 'peakat', 5000, 5000, m);
check('air resistance matches the saved result', near(a5.drag, R.air_resistance[0].drag_N, .1) && near(a10.drag, R.air_resistance[1].drag_N, .1), `${a5.drag.toFixed(1)} and ${a10.drag.toFixed(1)} N`);
check('a headwind counts like flight speed', near(a10.drag, airAt(10, 0).drag, 1e-9));
check('gust result matches, and an empty drone is pushed further', near(g(10000), R.wind_gust_5_plus_5_m_s.full_mm, 1) && g(0) > g(10000), `${g(10000).toFixed(0)} mm full, ${g(0).toFixed(0)} mm empty`);

// 6. strength and parts
check('every tested part reaches the target', R.strength.every(p => p.safety_factor >= 2 && p.bends_mm <= p.limit_mm), R.strength.map(p => `${p.part} ${p.safety_factor}`).join(', '));
check('the drone has all its parts', D.bodies.length === 384 && ['hopper', 'metering_roller', 'spreader_disc', 'terrain_radar', 'obstacle_radar', 'flight_controller', 'battery'].every(n => D.bodies.some(b => b.id === n)), `${D.bodies.length} bodies`);
console.log(bad ? `${bad} check(s) failed` : 'all checks passed');
process.exit(bad ? 1 : 0);
