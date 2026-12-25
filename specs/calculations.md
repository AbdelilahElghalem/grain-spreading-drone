# Electrical calculations

All numbers are for the full drone: 38.6 kg with 10 kg of wheat. They are calculated from the makers’ data, not measured.

**Weight update:** with all the electrical parts, the 3D model now gives 39.0 kg full, still without the wires. That raises the hover current to about 98 A and shortens the hover time to about 10.8 minutes. The tables below will be updated once the weight of the wires is known.

### Current in hover

| Step | Calculation | Result |
| --- | --- | --- |
| Weight carried by each motor | 38.6 kg ÷ 6 | 6.4 kg |
| Current for that lift | from the motor data | 16 A |
| All six motors | 6 × 16 A | 96 A |
| Power from the battery | 44.4 V × 96 A | about 4,260 W |

### Hover time

| Step | Calculation | Result |
| --- | --- | --- |
| Battery charge we allow ourselves to use | 80% of 22 Ah | 17.6 Ah |
| Time in hours | 17.6 Ah ÷ 96 A | 0.18 h |
| Time in minutes | 0.18 h × 60 | about 11 min |

The other 20% stays in the battery, because emptying a lithium battery damages it. The spreader and electronics take about another quarter of a minute. The design uses 10 minutes to keep some margin.

### Main fuse and current limit

| Situation | Current | Compared with the 250 A fuse |
| --- | --- | --- |
| Hover | 96 A | 38% |
| 1.5 times the lift, for a climb or strong wind | 176 A | 70% |
| Limit set in the flight controller | 250 A | 100% |
| All motors at full power, without a limit | 346 A | 138%, the fuse can melt |

The limit is there so that the software reduces the power before the fuse melts, because a melted main fuse in flight means a crash. A hot fuse also carries less: at 65 °C, this one is good for about 194 A continuously. That still covers 1.5 times the lift, but not a long time at the limit.

### The two supplies

|  | 24 V supply | 5 V supply |
| --- | --- | --- |
| Normal current | 3.2 A | 2.3 A |
| Worst case | 7 A, both spreader motors jammed | not calculated |
| Supply can give | 8 A | 6 A |
| Taken from the battery | 4.9 A in the worst case | about 0.3 A |
| Fuse | 10 A | 5 A, also feeds the radio |

The current from the battery is smaller than the current at the output, because the battery voltage is higher. For the 24 V supply: 24 V × 7 A = 168 W. With 90% efficiency and a nearly empty battery at 38 V, that is 168 ÷ 0.9 ÷ 38 = 4.9 A. The fuse is about twice this, so it does not melt in normal use.
