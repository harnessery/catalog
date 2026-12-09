# Harnessery catalog

The default device catalog for [Harnessery](https://github.com/harnessery), a wiring editor for experimental aircraft. It is the list of devices you can add to a project from the catalog: each one comes with its pins, signals and the symbol that draws it on a diagram.

A device you add is copied into your project. Your project changes only when you update a device from the catalog yourself.

## Templates

A template makes a device type from a few values you enter, such as a part number or a pin count.

| Template       | What it makes                                                                     | You enter                    |
| -------------- | --------------------------------------------------------------------------------- | ---------------------------- |
| `Connector`    | A Deutsch connector with male and female sides                                    | number of pins, description  |
| `Contura`      | A Carling Contura V-series rocker switch, drawn from its circuit and illumination | part number                  |
| `ForestGround` | A forest-of-tabs ground block                                                     | columns, rows, optional stud |
| `FuseBlock`    | A fuse block with one or two input studs, as a common or split bus                | positions, dual input, split |
| `Honeywell`    | A Honeywell TL toggle switch (SPST, SPDT, DPST or DPDT, 15 A)                     | part number                  |
| `LemHoS`       | A LEM HO-S open-loop Hall effect current sensor                                   | part number                  |
| `Switch`       | A generic switch                                                                  | poles, throw, momentary      |

## Devices

### Power and charging

| Device          | Description                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `BCAlternator`  | Alternator with a B+ output stud and a field terminal                                            |
| `BCRegulator`   | B&C LR3D-14 14 V external alternator voltage regulator                                           |
| `MZ30Regulator` | Monkworkz MZ-30L generator and regulator, combined                                               |
| `EarthX`        | EarthX battery                                                                                   |
| `Contactor`     | 500 A 12 V SPST-NO sealed contactor, M8 studs, dual coil with suppression                        |
| `Bussmann37702` | Eaton Bussmann 37702-1AN0025 power relay module: 70 A, 12 V, stud outputs, sealed coil connector |

### Garmin

| Device   | Description                                                              |
| -------- | ------------------------------------------------------------------------ |
| `G5`     | G5 electronic flight instrument                                          |
| `GAD27`  | GAD 27 flaps, lights and trim controller                                 |
| `GAP26`  | GAP 26 heated and regulated pitot/AOA probe, with its heater control box |
| `GDU116` | GDU 116 flight display (116B, 116C and 116NC)                            |
| `GEA24`  | GEA 24 engine and airframe unit                                          |
| `GI275`  | GI 275 electronic flight instrument (ADI, HSI, MFD)                      |
| `GMC507` | GMC 507 autopilot mode controller                                        |
| `GMU11`  | GMU 11 remote magnetometer                                               |
| `GSA28`  | GSA 28 autopilot servo                                                   |
| `GSU25`  | GSU 25 air data, attitude and heading reference system (ADAHRS)          |
| `GTP59`  | GTP 59 outside air temperature probe                                     |
| `GTX345` | GTX 345 Mode S ES transponder with ADS-B In and Out                      |
| `Shunt`  | G3X ammeter shunt, for the GEA 24 shunt inputs                           |

### FlyLEDs

| Device                        | Description                           |
| ----------------------------- | ------------------------------------- |
| `FlyLedsEssentials`           | Essentials position and strobe lights |
| `FlyLedsEssentialsController` | Essentials controller, the wiring hub |
| `FlyLedsLanding`              | Landing and taxi lights               |
| `FlyLedsBeacon`               | Tail or belly beacon                  |
| `FlyLedsTail`                 | Tail light                            |

### Engine

| Device    | Description                                                                        |
| --------- | ---------------------------------------------------------------------------------- |
| `SDSEFII` | SDS electronic fuel injection and ignition engine control unit (EM-5 and EM-6 ECU) |

### Sensors and actuators

| Device                    | Description                                               |
| ------------------------- | --------------------------------------------------------- |
| `Key100`                  | Amploc KEY100 open-loop Hall effect current sensor, 100 A |
| `StewartWarnerFuelSender` | Stewart Warner resistive fuel level sender                |
| `RayAllenT2T3`            | Ray Allen T2/T3 electric trim servo                       |

### Generic parts

| Device   | Description            |
| -------- | ---------------------- |
| `Fuse`   | Inline fuse holder     |
| `Diode`  | Inline diode holder    |
| `Splice` | Solder or crimp splice |
| `Ground` | Ground reference       |

## Symbols

Most devices are drawn with the generic `Device` symbol: a box with its pins and connectors. These have their own drawing: the alternator, the contactor, the EarthX battery, fuses and fuse blocks, the Bussmann relay module, diodes, splices, grounds and the ground block, the KEY100 sensor, the fuel sender, the shunt, connectors, and the Contura, Honeywell and generic switches.

Where a wire leaves a diagram, its end is drawn with a portal symbol: `Default`, `Power`, `Ground`, `Stud`, `GroundStud` or `Backshell`.

## Datasheets

Where one is available, a device links to its manufacturer's datasheet or install manual. The catalog holds links only, never the documents themselves.
