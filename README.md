# Grain Spreading Drone

[![CI](https://github.com/AbdelilahElghalem/grain-spreading-drone/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdelilahElghalem/grain-spreading-drone/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A farm drone with six motors that spreads 10 kg of wheat and corrects its own flow, by Abdel-ilah El ghalem. Load cells weigh the grain during the flight, a computer compares the real flow with the target, and the metering roller speeds up or slows down until they match.

**Live animation:** https://abdelilahelghalem.github.io/grain-spreading-drone/

The public page is one `index.html`. Everything is inside the file, so it also runs offline: download it and open it.

![The drone with its main parts](images/drone-labels.webp)

## What the animation shows

1. **Assembly:** the drone builds itself from its 384 parts, group by group
2. **Air results:** air resistance and a wind gust, with sliders you can move
3. **Test run:** loading, take-off, spreading, self-correction, a hill, a tree, the empty tank and the flight home, with a live screen of all sensors

Drag to look around, click the progress bars to jump, and press space to pause.

![The drone spreads wheat behind it](images/spreading-wheat.jpg)

## The design

| Drone | |
|---|---|
| Size | 2.2 m between opposite motors, six 30 × 11 inch propellers |
| Weight | 28.9 kg empty in the 3D model, 39.0 kg with 10 kg of wheat, without the wires |
| Motors | Hobbywing XRotor X8 G2, 15 kg of lift each |
| Battery | 12S, 22 Ah |
| Hover time | about 10 minutes with 10 kg (calculated) |

| Spreader | |
|---|---|
| Flow | metering roller with six twisted grooves, about 65 g per turn |
| Spreading | 240 mm disc at 1180 rpm |
| Weighing | four TAL220 load cells, 30 kg each |
| Control | Teensy 4.0, separate from the flight controller |

| Sensors | Job |
|---|---|
| Four load cells | how much grain is left, and how fast it leaves |
| Light beam under the roller | is grain really falling? |
| Ground radar and obstacle radar | height above the soil, and trees ahead |
| Two GPS antennas | position, and which way the drone points |
| Cap switch, battery probe | is the tank closed, and is the battery too hot? |

## Strength and air results

| Finite element test | Load | Safety factor (target 2) |
|---|---|---|
| Arm | one motor at full power | 2.25 |
| Support beam | full tank, 3 g landing | 3.94 |
| Grain tank | 10 kg at the back, 3 g landing | 4.76 |

![Stress in an arm at full motor power](images/strength-arm.jpg)

| Air | Result |
|---|---|
| Air resistance | 10.3 N at 5 m/s, 33.4 N at 10 m/s |
| Gust of 5 m/s on top of a 5 m/s wind | pushed back 26 cm when full, about 33 cm when empty |
| Suggested wind limit | 6 m/s, with gusts up to 9 m/s |

## Guides

- [Mechanical guide](docs/mechanical-guide.pdf): how the machine works, parts and screws
- [Electrical guide](docs/electrical-guide.pdf): power, signals, wires and pins
- [Strength and aerodynamics guide](docs/strength-and-aerodynamics-guide.pdf): finite elements, air resistance and wind
- [Questions, choices and changes](docs/questions-choices-and-changes.pdf): why the drone looks the way it does, and what went wrong on the way

## Good to know

This is a concept. Nothing has been built or flown, and there is no software for the drone yet. The readings on the drone screen are scripted, not measured.

The strength results are estimated passes. Screws, glue, vibration, repeated landings and a failed motor were not tested. The air results come from formulas and a small simulation, not from a wind tunnel or a full airflow simulation: at 5 m/s the real push could be anywhere from 5 to 23 N. The spreading pattern is only drawn.

Have someone qualified check the design before you build it, and check the drone rules of your country before you fly anything.

## Suggested next steps

1. **Check the balance.** Most of the grain sits at the back, so the balance point moves about 4 cm backwards after filling. A light shake reduces it to about 1.5 cm.
2. **Calculate how the wheat falls in the wind.** The wind and the air from the propellers can push the grain off target.
3. **Decide what happens in a failure.** For example, when the radio signal is lost or the battery is low.

## Checks

```sh
npm run build                # bundle src/ into index.html
npm test                     # grain, self-correction, flight path, tree, landing, air results, strength, parts
npm run test:perturb         # the drone does not go around the tree: the tree check must fail
node tests/air_resistance.mjs        # air resistance, lean and battery power at different speeds
node tests/wind_gust.mjs             # how far a gust pushes the drone
node tools/measure_front_area.mjs    # front area of each group of parts
```

## Layout

| Path | Content |
|---|---|
| `index.html` | the generated page. Do not edit it by hand |
| `src/page.html` | page shell and styles |
| `src/js/10-logic.js` | timing, flight path, grain flow, readings and air formulas, also used by the tests |
| `src/js/20-app.js` | 3D view, the three parts, drone screen, result panels and controls |
| `src/data/geometry.json` | packed 3D parts of the drone and the wind results |
| `cad/` | the complete drone as a STEP file, for SolidWorks, Fusion and other CAD programs, and its design source |
| `docs/` | the four guides |
| `images/` | pictures of the drone and the results |
| `specs/` | parts list, wiring list and electrical calculations |
| `tests/` | the checks above, the strength test definitions and the results |
| `tools/build.mjs` | makes `index.html` |

## Development

```sh
npm ci                       # three.js and esbuild, only needed for the build
npm run build
npm test
```

Edit `src/`, run `npm run build`, and commit `index.html` together with the source change. CI fails if they do not match.

Built with the help of an AI assistant (Claude). Product names belong to their owners, and the models of bought parts are simplified.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
