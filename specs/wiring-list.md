# Wiring list

Taken from the electrical guide on 2026-12-25. Nothing has been built or measured. Wire lengths are estimates.

## Wires

Thick wires carry the motor power and thin wires carry signals. AWG is the wire size: a smaller number means a thicker wire. Lengths are estimates to check on the 3D model.

### Power wires

| No. | From | To | Size | Colour | Length |
| --- | --- | --- | --- | --- | --- |
| 1 | Battery plug + | Main fuse | 4 AWG | Red | 0.15 m |
| 2 | Main fuse | Arming plug, then power board + | 4 AWG | Red | 0.35 m |
| 3 | Battery plug − | Power board − | 4 AWG | Black | 0.30 m |
| 4 | Power board | Each motor, 6 pairs | 12 AWG extension to the motor’s own 14 AWG cable | Red, black | 0.30 m each |
| 5 | Main fuse, output side | 5 A fuse, then 5 V supply and radio | 18 AWG | Red, black | 0.30 m |
| 6 | Power board, battery voltage | 10 A fuse, then 24 V supply | 16 AWG | Red, black | 0.30 m |
| 7 | 24 V supply | Roller driver | 18 AWG | Orange, black | 0.80 m |
| 8 | 24 V supply | Disc motor | 18 AWG | Orange, black | 0.80 m |
| 9 | 5 V supply | Flight controller, POWER C | 22 AWG | Yellow, black | 0.40 m |
| 10 | 5 V supply | Spreader computer | 22 AWG | Yellow, black | 0.40 m |
| 11 | Power board, 12 V output | Ground radar | 22 AWG | Violet, black | 0.60 m |
| 24 | Power board, 12 V output | Obstacle radar | 22 AWG | Violet, black | 0.60 m |

### Signal wires

All signal wires are 26 AWG.

| No. | From | To | Type |
| --- | --- | --- | --- |
| 12 | Flight controller M1 to M6 | Motor signal cables | 6 pairs, white signal and black ground |
| 13 | Flight controller CAN 1 | GPS 1, then GPS 2 | Twisted pair, with 5 V power |
| 14 | Flight controller CAN 2 | Ground radar, then obstacle radar | Twisted pair |
| 15 | Flight controller TELEM 1 and RC IN | Radio | Serial cable and S.Bus wire |
| 16 | Flight controller TELEM 2 | Spreader computer | Serial cable |
| 17 | Power board | Flight controller, POWER A | 5 V, volts and amps cable |
| 18 | 4 load cells | 4 amplifiers | Their own cables, shielded if made longer |
| 19 | Roller speed sensor | Spreader computer, through a level shifter | 4 wires |
| 20 | Disc motor speed input and output | Spreader computer, through a level shifter | 2 wires |
| 21 | Grain sensor | Spreader computer | 3 wires |
| 22 | Cap switch | Spreader computer | 2 wires |
| 23 | Battery temperature probe | Spreader computer | 3 wires |

Signal wires should run apart from wires 1 to 4, because large motor currents can disturb them.

## Pin connections

### Spreader computer (Teensy 4.0)

Its pins accept 3.3 V at most. The parts marked “shifter” work at 5 V and must go through a level shifter, or they can damage it.

| Pin | Connected to | Job |
| --- | --- | --- |
| 0, 1 | Flight controller TELEM 2 | Messages in and out |
| 2, 3, 4, 5 | Load cell amplifiers 1 to 4, data | Weight on each corner |
| 6 | All four amplifiers, clock | Reads them together |
| 7, 8 | Roller speed sensor A and B (shifter) | Measured roller speed |
| 9 | Roller driver PWM | Sets the roller speed |
| 10 | Roller driver DIR | Direction, to free a jam |
| 11 | Roller driver SLP | Turns the driver on or off |
| 12 | Roller driver FLT | Reports a driver fault |
| 14 | Roller driver CS | Motor current, to detect a jam |
| 15 | Disc motor speed output (shifter) | Measured disc speed |
| 16 | Arming plug voltage, through 180 kΩ and 10 kΩ | Is the plug in? |
| 18, 19 | Disc speed converter (shifter) | Sets the disc speed from 0 to 5 V |
| 20 | Grain sensor | Is wheat falling? |
| 21 | Cap switch | Is the cap closed? |
| 22 | Battery temperature probe, with a 4.7 kΩ resistor to 3.3 V | Battery temperature |

### Flight controller (CUAV X7+ Pro)

| Port | Connected to |
| --- | --- |
| POWER A | Power board: 5 V, battery volts and amps |
| POWER C | 5 V supply that is always on |
| M1 to M6 | Motor signals |
| CAN 1 | Two GPS antennas |
| CAN 2 | Ground radar (ID 1) and obstacle radar (ID 2) |
| TELEM 1 and RC IN | Radio |
| TELEM 2 | Spreader computer |

### Disc motor

| Wire | Connected to |
| --- | --- |
| Red | 24 V |
| Black | Ground |
| Blue | Speed input, 0 to 5 V |
| Yellow | Speed output |
| White | Not connected |

Swapping red and black can burn its built-in driver, according to the [motor’s page](https://precisionminidrives.com/product/42mm-brushless-planetary-gear-motor-model-nfp-42gp-bl4260).
