# Harnessery catalog

The default device catalog for [Harnessery](https://github.com/harnessery), a wiring editor for experimental aircraft and vehicles. It is the list of devices you can add to a project from the catalog: each one comes with its pins, signals and the symbol that draws it on a diagram.

A device you add is copied into your project. Your project changes only when you update a device from the catalog yourself.

## Folders

The catalog is a tree of folders, shown in the editor's catalog dialogs. A folder is only for browsing: a device is named without it, and moving one between folders changes nothing in a project that uses it.

The top level is the area a part belongs to. A project can use the whole catalog or only some of these folders:

- **`aviation`**: parts and templates only an aircraft uses: avionics, headset jacks, magnetos and the key switch, aircraft lighting, aircraft power templates.
- **`automotive`**: parts and templates only a vehicle uses. Empty for now: today's vehicle parts are all in `common`.
- **`common`**: parts any area uses: fuses, diodes, splices, connectors, relays, a generic load, and the `bus`, `engine`, `power` and `switches` parts that are not one area's, with the `placeholders` and `portals` every template draws with.
- **`unsupported`**: rare or one-off parts, kept but not maintained like the rest.

Inside an area, a folder is what a part does (`power`, `engine`, `lighting`). A manufacturer gets its own folder only for a family of parts, such as `aviation/avionics/garmin` or `aviation/lighting/flyleds`; any other manufacturer's part goes in the folder for what it does, with the manufacturer in its name and description, so a search finds it. A part that belongs to more than one area goes in `common`.

`common/placeholders` holds the stand-ins a template uses for a pin it cannot know, each to be replaced with a real pin.

## Templates

A template makes a device type from a few values you enter, such as a part number or a pin count.

| Template           | What it makes                                                                                         | You enter                           |
| ------------------ | ----------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `Connector`        | A generic connector pair: pins (male contacts) and sockets (female contacts)                          | number of pins, description         |
| `DeutschConnector` | A Deutsch DT, DTM or DTP connector pair, its sides named for the receptacle (pins) and plug (sockets) | series, number of pins              |
| `Contura`          | A Carling Contura V-series rocker switch, drawn from its circuit and illumination                     | part number                         |
| `ForestGround`     | A forest-of-tabs ground block                                                                         | columns, rows, optional stud        |
| `FuseBlock`        | A fuse block with one or two input studs, as a common or split bus                                    | positions, dual input, split        |
| `Honeywell`        | A Honeywell TL toggle switch (SPST, SPDT, DPST or DPDT, 15 A)                                         | part number                         |
| `Relay`            | A relay with its terminals numbered as on the part (30, 85, 86, 87, 87a or 87b)                       | contacts, coil suppression, rating  |
| `Switch`           | A generic switch                                                                                      | poles, throw, momentary, center OFF |

## Project templates

A project template is a piece of a wiring project, its devices, wires and diagrams, that you add to your project in one step from the editor's Templates section. Each is a `<name>.template/` directory: an ordinary project plus a `template.json` with its title and a short description (a sentence or two, shown where templates are listed), and a `README.md` with the details: what it contains, what it assumes and what to connect. The editor shows the README as plain text, a paragraph per blank line, so it uses no Markdown formatting. It is shown under the description, so it continues from it and does not repeat it.

| Template                | Folder                      | What it adds                                                                                                                                                                                                           |
| ----------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BasicPower`            | `aviation/power`            | Basic power: battery and contactor, split master switch, externally regulated alternator with its regulator, over-voltage protection and field breaker, alternator shunt, low-voltage light, main bus and ground block |
| `Starting`              | `aviation/engine`           | Starting: starter contactor and starter, magneto and start key switch, two magnetos; four open ends (battery feed, start supply, two grounds) to connect                                                               |
| `FlyLedsExteriorLights` | `aviation/lighting/flyleds` | FlyLEDs exterior lights: Essentials wingtip position and strobe lights, tail light and controller, landing and taxi lights, four panel switches; seven open ends (four feeds, three grounds) to connect                |

A template is our own drawing of a conventional arrangement. Its wire gauges and fuse ratings are examples to size for your aircraft.

## Devices

### Power and charging

| Device                  | Description                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Battery`               | Battery, generic: positive and negative terminals                                                                                                                             |
| `Alternator`            | Alternator, generic, externally regulated: B+ output stud, field terminal and case ground (hideable). From the former `BCAlternator`: pin `1` → `B+`, `2` → `FLD`, hide `GND` |
| `VoltageRegulator`      | Voltage regulator, generic, for an externally regulated alternator: field supply in, field out, ground and a low-voltage lamp output                                          |
| `OverVoltageProtection` | Over-voltage protection, generic crowbar module on the alternator field supply                                                                                                |
| `BCRegulator`           | B&C LR3D-14 14 V external alternator voltage regulator                                                                                                                        |
| `EarthX`                | EarthX battery                                                                                                                                                                |
| `Contactor`             | 500 A 12 V SPST-NO sealed contactor, M8 studs, dual coil with suppression                                                                                                     |
| `Bussmann37701`         | Eaton Bussmann 37701 power fuse module: two fused outputs, up to 60 A each, stud terminals                                                                                    |
| `Bussmann37702`         | Eaton Bussmann 37702 power relay module: 12 V relay, 70 A, a switched and a non-switched fused output, stud terminals                                                         |
| `Bussmann37703`         | Eaton Bussmann 37703 power relay module: as the 37702 with a 24 V relay, 25 A                                                                                                 |
| `Shunt`                 | Ammeter shunt, 50 mV at 100 A; for example, the Garmin G3X shunt for the GEA 24 shunt inputs                                                                                  |

### Garmin

| Device               | Description                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `G5`                 | G5 electronic flight instrument                                                                                                                               |
| `GA37`               | GA 37 GPS/WAAS and SiriusXM antenna                                                                                                                           |
| `GarminConfigModule` | Configuration module in a unit's connector backshell: one in each AXIS display and GI 275, none in a GTX 345 used with AXIS; each device sets its part number |
| `GDL51R`             | GDL 51R remote SiriusXM weather and audio receiver, with wired stereo music out                                                                               |
| `GAD27`              | GAD 27 flaps, lights and trim controller                                                                                                                      |
| `GAP26`              | GAP 26 heated and regulated pitot/AOA probe, with its heater control box                                                                                      |
| `GDU116`             | GDU 116 flight display (116B, 116C and 116NC)                                                                                                                 |
| `GEA24`              | GEA 24 engine and airframe unit                                                                                                                               |
| `GI275`              | GI 275 electronic flight instrument (ADI, HSI, MFD)                                                                                                           |
| `GMC507`             | GMC 507 autopilot mode controller                                                                                                                             |
| `GMU11`              | GMU 11 remote magnetometer                                                                                                                                    |
| `GSA28`              | GSA 28 autopilot servo                                                                                                                                        |
| `GSU25`              | GSU 25 air data, attitude and heading reference system (ADAHRS)                                                                                               |
| `GTP59`              | GTP 59 outside air temperature probe                                                                                                                          |
| `GTX345`             | GTX 345 Mode S ES transponder with ADS-B In and Out                                                                                                           |
| `GPT`                | GPT pressure transducer (manifold, fuel or oil); each device sets its part number                                                                             |

### Artex

| Device              | Description                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ArtexELT345`       | Artex (ACR) ELT 345 406/121.5 MHz emergency locator transmitter, with a 2-wire remote switch, a buzzer and an `Antenna`            |
| `ArtexRemoteSwitch` | Artex (ACR) 2-wire ELT cockpit remote switch with status LED (A3-06-2759 or slimline A3-06-3214); each device sets its part number |
| `ArtexBuzzer`       | Artex (ACR) ELT buzzer, powered by the ELT                                                                                         |

### Audio

| Device            | Description                                                                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `HeadsetJacks`    | General aviation headset jacks for one seat: a stereo phone jack (PJ-055 plug) and a mic jack (PJ-068 plug), isolated from the airframe |
| `LemoHeadsetJack` | 6-pin panel-power headset jack for the aviation "LEMO" plug, such as the Bose panel connector kit, wired in parallel with the jacks     |

### FlyLEDs

| Device                        | Description                           |
| ----------------------------- | ------------------------------------- |
| `FlyLedsEssentials`           | Essentials position and strobe lights |
| `FlyLedsEssentialsController` | Essentials controller, the wiring hub |
| `FlyLedsLanding`              | Landing and taxi lights               |
| `FlyLedsBeacon`               | Tail or belly beacon                  |
| `FlyLedsTail`                 | Tail light                            |

### Engine

| Device          | Description                                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| `FuelPump`      | Electric fuel pump, generic: +12 V and ground                                                                        |
| `FuelInjector`  | Port fuel injector, generic: the ECU's injector drive and switched +12 V                                             |
| `Starter`       | Starter motor, generic: a stud from the starter contactor and a case ground (hideable)                               |
| `Magneto`       | Magneto, generic: the P-lead terminal; it fires unless its P-lead is grounded                                        |
| `KeySwitch`     | Magneto and start key switch, generic: OFF, R, L, BOTH, START, drawn as its face                                     |
| `ThermocoupleK` | Type K thermocouple probe, generic, such as the Alcor 86253 CHT or 86255 EGT probe; each device sets its part number |
| `UMA1B3R`       | UMA 1B3-series RTD temperature probe, such as the 1B3-2.5R oil temperature probe; each device sets its part number   |

### Sensors and actuators

| Device                    | Description                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `Key100`                  | Amploc KEY100 open-loop Hall effect current sensor, 100 A                                                                   |
| `LemHOS`                  | LEM HO-S open-loop Hall effect current sensor, 50 A to 250 A nominal, 5 V or 3.3 V supply; each device sets its part number |
| `StewartWarnerFuelSender` | Stewart Warner resistive fuel level sender                                                                                  |
| `RayAllenT2T3`            | Ray Allen T2/T3 electric trim servo                                                                                         |
| `PHAviationPHA09P`        | PH Aviation PHA-09P electric flap actuator, sold by RVMax                                                                   |

### Generic parts

| Device           | Description                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| `Fuse`           | Inline fuse holder                                                                                    |
| `Diode`          | Inline diode holder                                                                                   |
| `Splice`         | Solder or crimp splice                                                                                |
| `Ground`         | Ground reference                                                                                      |
| `CircuitBreaker` | Circuit breaker, generic, push-to-reset; each device sets its rating                                  |
| `WarningLight`   | Warning light, generic panel indicator; each device sets its lens color                               |
| `Potentiometer`  | Potentiometer, generic, such as a dimmer knob; each device sets its resistance                        |
| `Antenna`        | Antenna, generic, one coax connector (COM, NAV, transponder or GPS); each device sets its part number |

### Placeholders

A placeholder stands in for a pin a template could not know, such as the bus that feeds a circuit. It is drawn as a dashed box with a "?", validation reports it as a warning, and "Connect to…" replaces it with a real pin. Its notes say what the real pin should be.

| Device         | Stands for                                     | Its notes say                   |
| -------------- | ---------------------------------------------- | ------------------------------- |
| `PowerFeed`    | A protected feed from a bus                    | The current to protect for      |
| `GroundReturn` | A ground point not chosen yet                  | Airframe or avionics ground     |
| `SignalEnd`    | Any other single wire (a P-lead, a dimmer bus) | What is expected at the far end |

## Symbols

Most devices name no symbol and are drawn with the editor's built-in generic device symbol: a box with its pins and connectors. These have their own drawing: the alternator, the starter (a motor), the magnetos, the key switch (its face: a keyhole and the five positions), the generic battery (two cells), the over-voltage protection (a thyristor crowbar), the warning light (a lamp), the circuit breaker (an arc with a reset button), the potentiometer (a track with its wiper), the contactor, the EarthX battery, fuses and fuse blocks, the Bussmann fuse and relay modules, diodes, splices, grounds and the ground block, the KEY100 sensor, the fuel sender, the shunt, the trim servo and flap actuator (a motor driving a position potentiometer), the thermocouple (two conductors meeting at a junction), the temperature sensors (a sensing element with the temperature slash, both leads on one side), the fuel injector (a solenoid with its nozzle), the pressure transducer (a box with its pressure port), antennas (one mast per coax pin, side by side), the headset jacks (a phone jack and a mic jack, tip and ring spring contacts and the sleeve's bushing), the LEMO headset jack (its round face, six contacts and the key), connectors, the Contura, Honeywell and generic switches, and the placeholders.

Any pin can be hidden on a diagram, where its wires then end in portals, unless the device type marks it `hideable: false`. A type with its own symbol marks each pin that symbol draws whether it is given or not, such as a fuse block's studs or a diode's two ends; the generic device symbol draws only the pins it is given, so its devices mark none.

Where a wire leaves a diagram, its end is drawn with a portal symbol: the editor's built-in default portal for a pin that names none, or the catalog's `Power`, `Ground`, `Stud`, `GroundStud` or `Backshell`, or a placeholder's own (`PowerFeed`, `GroundReturn`, `SignalEnd`).

## Datasheets

Where one is available, a device links to its manufacturer's datasheet or install manual. The catalog holds links only, never the documents themselves.

## Notice

- **Check everything against the manufacturer.** The catalog may contain errors. Verify every pin, signal and rating against the manufacturer's current documentation before you wire anything.
- **Not approved data.** Nothing here is approved or accepted data for any aircraft, and it does not replace an installation manual.
- **Not affiliated.** Product names and part numbers belong to their manufacturers. This catalog is not affiliated with, endorsed by or sponsored by any of them.

## License

[MIT](LICENSE). The catalog is provided as is, without warranty of any kind.
