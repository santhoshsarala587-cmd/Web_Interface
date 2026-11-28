// UnitCon conversion data.
//
// categoryGroups  – the 9 top-level groups (Common, Engineering, Heat, Fluids, Light,
//                   Electricity, Magnetism, Radiology, Other). A converter may appear in
//                   more than one group (e.g. Temperature is in Common and Heat).
// converters      – every converter, keyed by route key (/convert/:key). Each unit has a
//                   `factor` relative to the converter's base unit, so
//                   value_in_base = value * factor.
//
// Special cases
//   special: 'temperature'  – affine (offset) conversions, handled in utils/convert.js
//   unit.dimension          – units of different physical quantities in one converter
//                             (Radiation Dose: absorbed dose vs. equivalent dose)
//   crossDimension          – describes what extra information is required to relate the
//                             two dimensions; the engine refuses to convert without it
//   negative: false         – quantity cannot be negative (input validation)
//
// Factors are written as exact definitions wherever one exists (for example
// 1 mile = 1609.344 m, 1 lbf = 4.4482216152605 N) so rounding error is never baked in.

const LB = 0.45359237 // kg, exact
const FOOT = 0.3048 // m, exact
const INCH = 0.0254 // m, exact
const US_GALLON_L = 3.785411784 // L, exact
const LBF = 4.4482216152605 // N

export const categoryGroups = [
  {
    key: 'common',
    label: 'Common Converters',
    name: 'Common',
    icon: 'grid',
    description:
      'Everyday measurements: length, weight, volume, temperature, speed, area, time and digital storage.',
    converters: ['length', 'weight', 'volume', 'temperature', 'speed', 'area', 'time', 'digital'],
  },
  {
    key: 'engineering',
    label: 'Engineering Converters',
    name: 'Engineering',
    icon: 'wrench',
    description:
      'Mechanical quantities used in design and maintenance: pressure, force, power, torque, density and flow rate.',
    converters: ['pressure', 'force', 'power', 'torque', 'density', 'flowRate'],
  },
  {
    key: 'heat',
    label: 'Heat Converters',
    name: 'Heat',
    icon: 'flame',
    description: 'Thermal quantities: energy, temperature, thermal conductivity and specific heat capacity.',
    converters: ['energy', 'temperature', 'thermalConductivity', 'specificHeat'],
  },
  {
    key: 'fluids',
    label: 'Fluids Converters',
    name: 'Fluids',
    icon: 'droplet',
    description: 'Liquids and gases: volume, flow rate, viscosity and density.',
    converters: ['volume', 'flowRate', 'viscosity', 'density'],
  },
  {
    key: 'light',
    label: 'Light Converters',
    name: 'Light',
    icon: 'bulb',
    description: 'Photometric quantities: illuminance, luminance and luminous intensity.',
    converters: ['illuminance', 'luminance', 'luminousIntensity'],
  },
  {
    key: 'electricity',
    label: 'Electricity Converters',
    name: 'Electricity',
    icon: 'zap',
    description: 'Electrical quantities: voltage, current, resistance, charge and capacitance.',
    converters: ['voltage', 'current', 'resistance', 'charge', 'capacitance'],
  },
  {
    key: 'magnetism',
    label: 'Magnetism Converters',
    name: 'Magnetism',
    icon: 'magnet',
    description: 'Magnetic quantities in SI and CGS units: magnetic flux and magnetic field strength.',
    converters: ['magneticFlux', 'magneticField'],
  },
  {
    key: 'radiology',
    label: 'Radiology Converters',
    name: 'Radiology',
    icon: 'radiation',
    description:
      'Radiation dose and radioactivity. Absorbed dose (gray) and equivalent dose (sievert) are kept separate.',
    converters: ['radiationDose', 'radioactivity'],
  },
  {
    key: 'other',
    label: 'Other Converters',
    name: 'Other',
    icon: 'dots',
    description: 'Angle, fuel consumption and data transfer rate.',
    converters: ['angle', 'fuelConsumption', 'dataTransferRate'],
  },
]

export const converters = {
  length: {
    label: 'Length',
    iconName: 'ruler',
    description: 'Distances from micrometres to miles, in metric and imperial units.',
    aliases: ['distance', 'height', 'width'],
    base: 'meter',
    defaults: ['kilometer', 'mile'],
    units: {
      meter: { label: 'Meter', symbol: 'm', factor: 1 },
      kilometer: { label: 'Kilometer', symbol: 'km', factor: 1000 },
      centimeter: { label: 'Centimeter', symbol: 'cm', factor: 0.01 },
      millimeter: { label: 'Millimeter', symbol: 'mm', factor: 0.001 },
      micrometer: { label: 'Micrometer', symbol: 'µm', factor: 1e-6 },
      mile: { label: 'Mile', symbol: 'mi', factor: 1609.344 },
      yard: { label: 'Yard', symbol: 'yd', factor: 0.9144 },
      foot: { label: 'Foot', symbol: 'ft', factor: FOOT },
      inch: { label: 'Inch', symbol: 'in', factor: INCH },
      nauticalMile: { label: 'Nautical Mile', symbol: 'nmi', factor: 1852 },
    },
  },
  weight: {
    label: 'Weight / Mass',
    iconName: 'scale',
    description: 'Kilograms, grams, pounds, ounces and more. These are units of mass.',
    aliases: ['mass', 'weight'],
    base: 'kilogram',
    negative: false,
    defaults: ['kilogram', 'pound'],
    note:
      'Kilogram, gram, pound, ounce and stone are units of mass. Weight is the force gravity exerts on a mass, measured in newtons. ' +
      'In everyday use, "weight in kg" means mass, and that is what this converter converts.',
    units: {
      kilogram: { label: 'Kilogram', symbol: 'kg', factor: 1 },
      gram: { label: 'Gram', symbol: 'g', factor: 0.001 },
      milligram: { label: 'Milligram', symbol: 'mg', factor: 1e-6 },
      tonne: { label: 'Metric Tonne', symbol: 't', factor: 1000 },
      pound: { label: 'Pound', symbol: 'lb', factor: LB },
      ounce: { label: 'Ounce', symbol: 'oz', factor: LB / 16 },
      stone: { label: 'Stone', symbol: 'st', factor: 14 * LB },
    },
  },
  volume: {
    label: 'Volume',
    iconName: 'flask',
    description: 'Litres, millilitres, cubic metres and US customary liquid measures.',
    aliases: ['capacity', 'liquid'],
    base: 'liter',
    negative: false,
    defaults: ['liter', 'gallon'],
    note: 'Gallon, quart, pint, cup and fluid ounce are US customary units, not imperial (UK) units.',
    units: {
      liter: { label: 'Liter', symbol: 'L', factor: 1 },
      milliliter: { label: 'Milliliter', symbol: 'mL', factor: 0.001 },
      cubicMeter: { label: 'Cubic Meter', symbol: 'm³', factor: 1000 },
      cubicCentimeter: { label: 'Cubic Centimeter', symbol: 'cm³', factor: 0.001 },
      gallon: { label: 'Gallon (US)', symbol: 'gal', factor: US_GALLON_L },
      quart: { label: 'Quart (US)', symbol: 'qt', factor: US_GALLON_L / 4 },
      pint: { label: 'Pint (US)', symbol: 'pt', factor: US_GALLON_L / 8 },
      cup: { label: 'Cup (US)', symbol: 'cup', factor: US_GALLON_L / 16 },
      fluidOunce: { label: 'Fluid Ounce (US)', symbol: 'fl oz', factor: US_GALLON_L / 128 },
    },
  },
  temperature: {
    label: 'Temperature',
    iconName: 'thermometer',
    description: 'Celsius, Fahrenheit and Kelvin, using exact offset formulas.',
    aliases: ['heat', 'degrees'],
    base: 'celsius',
    special: 'temperature',
    defaults: ['celsius', 'fahrenheit'],
    note: 'Temperatures below absolute zero (0 K, −273.15 °C, −459.67 °F) are not physically possible and are rejected.',
    units: {
      celsius: { label: 'Celsius', symbol: '°C' },
      fahrenheit: { label: 'Fahrenheit', symbol: '°F' },
      kelvin: { label: 'Kelvin', symbol: 'K' },
    },
  },
  speed: {
    label: 'Speed',
    iconName: 'gauge',
    description: 'Metres per second, km/h, mph, knots and feet per second.',
    aliases: ['velocity', 'kmh', 'kph'],
    base: 'mps',
    defaults: ['kph', 'mph'],
    units: {
      mps: { label: 'Meters/sec', symbol: 'm/s', factor: 1 },
      kph: { label: 'Kilometers/hr', symbol: 'km/h', factor: 1000 / 3600 },
      mph: { label: 'Miles/hr', symbol: 'mph', factor: 0.44704 },
      knot: { label: 'Knot', symbol: 'kt', factor: 1852 / 3600 },
      fps: { label: 'Feet/sec', symbol: 'ft/s', factor: FOOT },
    },
  },
  area: {
    label: 'Area',
    iconName: 'square',
    description: 'Square metres, hectares, acres and square miles.',
    aliases: ['surface', 'land'],
    base: 'sqMeter',
    negative: false,
    defaults: ['sqMeter', 'sqFoot'],
    units: {
      sqMeter: { label: 'Square Meter', symbol: 'm²', factor: 1 },
      sqKilometer: { label: 'Square Kilometer', symbol: 'km²', factor: 1e6 },
      sqCentimeter: { label: 'Square Centimeter', symbol: 'cm²', factor: 1e-4 },
      hectare: { label: 'Hectare', symbol: 'ha', factor: 10000 },
      acre: { label: 'Acre', symbol: 'ac', factor: 4046.8564224 },
      sqMile: { label: 'Square Mile', symbol: 'mi²', factor: 1609.344 ** 2 },
      sqFoot: { label: 'Square Foot', symbol: 'ft²', factor: FOOT ** 2 },
      sqYard: { label: 'Square Yard', symbol: 'yd²', factor: 0.9144 ** 2 },
    },
  },
  time: {
    label: 'Time',
    iconName: 'timer',
    description: 'Milliseconds to years. Months and years use fixed lengths (see note).',
    aliases: ['duration', 'clock'],
    base: 'second',
    defaults: ['hour', 'minute'],
    note:
      'Month is fixed at 30 days and year at 365 days. Real calendar months last 28 to 31 days and years 365 or 366 days, ' +
      'so treat month and year results as approximations.',
    units: {
      second: { label: 'Second', symbol: 's', factor: 1 },
      millisecond: { label: 'Millisecond', symbol: 'ms', factor: 0.001 },
      minute: { label: 'Minute', symbol: 'min', factor: 60 },
      hour: { label: 'Hour', symbol: 'hr', factor: 3600 },
      day: { label: 'Day', symbol: 'day', factor: 86400 },
      week: { label: 'Week', symbol: 'wk', factor: 604800 },
      month: { label: 'Month (≈30 days)', symbol: 'mo', factor: 30 * 86400 },
      year: { label: 'Year (≈365 days)', symbol: 'yr', factor: 365 * 86400 },
    },
  },
  digital: {
    label: 'Digital Storage',
    iconName: 'drive',
    description: 'Bits and bytes in decimal SI units (kB, MB, GB, TB) and binary IEC units (KiB, MiB, GiB, TiB).',
    aliases: ['bytes', 'memory', 'disk', 'file size', 'storage'],
    base: 'byte',
    negative: false,
    defaults: ['gigabyte', 'megabyte'],
    note:
      'Decimal SI units use powers of 1000 (1 kB = 1000 B). Binary IEC units use powers of 1024 (1 KiB = 1024 B). ' +
      'The two systems are listed separately and never mixed. Drive makers usually quote decimal units, while operating systems often show binary sizes.',
    units: {
      bit: { label: 'Bit', symbol: 'b', factor: 0.125, group: 'Bits and bytes' },
      byte: { label: 'Byte', symbol: 'B', factor: 1, group: 'Bits and bytes' },
      kilobyte: { label: 'Kilobyte (1000 B)', symbol: 'kB', factor: 1000, group: 'Decimal (SI)' },
      megabyte: { label: 'Megabyte (1000² B)', symbol: 'MB', factor: 1000 ** 2, group: 'Decimal (SI)' },
      gigabyte: { label: 'Gigabyte (1000³ B)', symbol: 'GB', factor: 1000 ** 3, group: 'Decimal (SI)' },
      terabyte: { label: 'Terabyte (1000⁴ B)', symbol: 'TB', factor: 1000 ** 4, group: 'Decimal (SI)' },
      kibibyte: { label: 'Kibibyte (1024 B)', symbol: 'KiB', factor: 1024, group: 'Binary (IEC)' },
      mebibyte: { label: 'Mebibyte (1024² B)', symbol: 'MiB', factor: 1024 ** 2, group: 'Binary (IEC)' },
      gibibyte: { label: 'Gibibyte (1024³ B)', symbol: 'GiB', factor: 1024 ** 3, group: 'Binary (IEC)' },
      tebibyte: { label: 'Tebibyte (1024⁴ B)', symbol: 'TiB', factor: 1024 ** 4, group: 'Binary (IEC)' },
    },
  },
  pressure: {
    label: 'Pressure',
    iconName: 'pressure',
    description: 'Pascal, bar, atmosphere, psi and torr.',
    aliases: ['tyre', 'tire', 'psi'],
    base: 'pascal',
    defaults: ['bar', 'psi'],
    units: {
      pascal: { label: 'Pascal', symbol: 'Pa', factor: 1 },
      kilopascal: { label: 'Kilopascal', symbol: 'kPa', factor: 1000 },
      bar: { label: 'Bar', symbol: 'bar', factor: 100000 },
      atmosphere: { label: 'Atmosphere', symbol: 'atm', factor: 101325 },
      psi: { label: 'PSI', symbol: 'psi', factor: LBF / INCH ** 2 },
      torr: { label: 'Torr', symbol: 'Torr', factor: 101325 / 760 },
    },
  },
  force: {
    label: 'Force',
    iconName: 'force',
    description: 'Newtons, kilonewtons, pound-force, dynes and kilogram-force.',
    aliases: ['thrust', 'load'],
    base: 'newton',
    defaults: ['newton', 'poundForce'],
    units: {
      newton: { label: 'Newton', symbol: 'N', factor: 1 },
      kilonewton: { label: 'Kilonewton', symbol: 'kN', factor: 1000 },
      poundForce: { label: 'Pound-force', symbol: 'lbf', factor: LBF },
      dyne: { label: 'Dyne', symbol: 'dyn', factor: 1e-5 },
      kilogramForce: { label: 'Kilogram-force', symbol: 'kgf', factor: 9.80665 },
    },
  },
  power: {
    label: 'Power',
    iconName: 'zap',
    description: 'Watts, kilowatts, megawatts, mechanical horsepower and BTU per hour.',
    aliases: ['wattage', 'horsepower'],
    base: 'watt',
    defaults: ['kilowatt', 'horsepower'],
    note: 'Horsepower here is mechanical horsepower (745.699872 W), not metric horsepower (735.49875 W).',
    units: {
      watt: { label: 'Watt', symbol: 'W', factor: 1 },
      kilowatt: { label: 'Kilowatt', symbol: 'kW', factor: 1000 },
      megawatt: { label: 'Megawatt', symbol: 'MW', factor: 1e6 },
      horsepower: { label: 'Horsepower (mechanical)', symbol: 'hp', factor: 745.699871582 },
      btuPerHour: { label: 'BTU/hour', symbol: 'BTU/h', factor: 0.29307107 },
    },
  },
  torque: {
    label: 'Torque',
    iconName: 'rotate',
    description: 'Newton-metres, pound-feet, pound-inches and kilogram-force metres.',
    aliases: ['moment', 'wrench'],
    base: 'newtonMeter',
    defaults: ['newtonMeter', 'poundFoot'],
    units: {
      newtonMeter: { label: 'Newton-meter', symbol: 'N·m', factor: 1 },
      poundFoot: { label: 'Pound-foot', symbol: 'lbf·ft', factor: LBF * FOOT },
      poundInch: { label: 'Pound-inch', symbol: 'lbf·in', factor: LBF * INCH },
      kilogramMeter: { label: 'Kilogram-force meter', symbol: 'kgf·m', factor: 9.80665 },
    },
  },
  density: {
    label: 'Density',
    iconName: 'box',
    description: 'Mass per unit volume in kg/m³, g/cm³, kg/L, lb/ft³ and lb/gal.',
    aliases: ['concentration'],
    base: 'kgPerM3',
    negative: false,
    defaults: ['gPerCm3', 'kgPerM3'],
    units: {
      kgPerM3: { label: 'Kilogram/cubic meter', symbol: 'kg/m³', factor: 1 },
      gPerCm3: { label: 'Gram/cubic centimeter', symbol: 'g/cm³', factor: 1000 },
      kgPerL: { label: 'Kilogram/liter', symbol: 'kg/L', factor: 1000 },
      lbPerFt3: { label: 'Pound/cubic foot', symbol: 'lb/ft³', factor: LB / 0.028316846592 },
      lbPerGal: { label: 'Pound/gallon (US)', symbol: 'lb/gal', factor: LB / (US_GALLON_L / 1000) },
    },
  },
  flowRate: {
    label: 'Flow Rate',
    iconName: 'waves',
    description: 'Volumetric flow in L/min, L/s, US gallons per minute and m³/h.',
    aliases: ['discharge', 'gpm'],
    base: 'litersPerMin',
    defaults: ['litersPerMin', 'gallonsPerMin'],
    units: {
      litersPerMin: { label: 'Liters/min', symbol: 'L/min', factor: 1 },
      litersPerSec: { label: 'Liters/sec', symbol: 'L/s', factor: 60 },
      gallonsPerMin: { label: 'Gallons/min (US)', symbol: 'gpm', factor: US_GALLON_L },
      cubicMetersPerHour: { label: 'Cubic meters/hr', symbol: 'm³/h', factor: 1000 / 60 },
    },
  },
  energy: {
    label: 'Energy',
    iconName: 'flame',
    description: 'Joules, calories, BTU, kilowatt-hours and electronvolts.',
    aliases: ['work', 'calories', 'electricity bill'],
    base: 'joule',
    defaults: ['kilocalorie', 'kilojoule'],
    note: 'Calories are thermochemical (1 cal = 4.184 J). One kilocalorie is the "Calorie" printed on food labels.',
    units: {
      joule: { label: 'Joule', symbol: 'J', factor: 1 },
      kilojoule: { label: 'Kilojoule', symbol: 'kJ', factor: 1000 },
      calorie: { label: 'Calorie', symbol: 'cal', factor: 4.184 },
      kilocalorie: { label: 'Kilocalorie', symbol: 'kcal', factor: 4184 },
      btu: { label: 'BTU', symbol: 'BTU', factor: 1055.05585262 },
      kilowattHour: { label: 'Kilowatt-hour', symbol: 'kWh', factor: 3600000 },
      electronvolt: { label: 'Electronvolt', symbol: 'eV', factor: 1.602176634e-19 },
    },
  },
  thermalConductivity: {
    label: 'Thermal Conductivity',
    iconName: 'layers',
    description: 'How well a material conducts heat: W/(m·K), BTU/(hr·ft·°F) and cal/(s·cm·°C).',
    aliases: ['insulation', 'k-value'],
    base: 'wPerMK',
    negative: false,
    units: {
      wPerMK: { label: 'Watt/(meter·kelvin)', symbol: 'W/(m·K)', factor: 1 },
      btuPerHrFtF: { label: 'BTU/(hour·foot·°F)', symbol: 'BTU/(hr·ft·°F)', factor: 1.730734666 },
      calPerSecCmC: { label: 'Calorie/(second·cm·°C)', symbol: 'cal/(s·cm·°C)', factor: 418.4 },
    },
  },
  specificHeat: {
    label: 'Specific Heat',
    iconName: 'thermometer',
    description: 'Heat needed to warm a mass: J/(kg·K), cal/(g·°C) and BTU/(lb·°F).',
    aliases: ['heat capacity'],
    base: 'jPerKgK',
    negative: false,
    units: {
      jPerKgK: { label: 'Joule/(kilogram·kelvin)', symbol: 'J/(kg·K)', factor: 1 },
      calPerGC: { label: 'Calorie/(gram·°C)', symbol: 'cal/(g·°C)', factor: 4184 },
      btuPerLbF: { label: 'BTU/(pound·°F)', symbol: 'BTU/(lb·°F)', factor: 4186.8 },
    },
  },
  viscosity: {
    label: 'Viscosity',
    iconName: 'droplet',
    description: 'Dynamic viscosity in pascal-seconds, poise and centipoise.',
    aliases: ['thickness'],
    base: 'pascalSecond',
    negative: false,
    note: 'These are units of dynamic viscosity. Kinematic viscosity (stokes, mm²/s) is a different quantity.',
    units: {
      pascalSecond: { label: 'Pascal-second', symbol: 'Pa·s', factor: 1 },
      poise: { label: 'Poise', symbol: 'P', factor: 0.1 },
      centipoise: { label: 'Centipoise', symbol: 'cP', factor: 0.001 },
    },
  },
  illuminance: {
    label: 'Illuminance',
    iconName: 'bulb',
    description: 'Light falling on a surface: lux, foot-candles and phots.',
    aliases: ['brightness', 'lighting'],
    base: 'lux',
    negative: false,
    units: {
      lux: { label: 'Lux', symbol: 'lx', factor: 1 },
      footCandle: { label: 'Foot-candle', symbol: 'fc', factor: 1 / FOOT ** 2 },
      phot: { label: 'Phot', symbol: 'ph', factor: 10000 },
    },
  },
  luminance: {
    label: 'Luminance',
    iconName: 'sun',
    description: 'Light emitted from a surface: candela per square metre, nits and stilbs.',
    aliases: ['screen brightness', 'nits'],
    base: 'candelaPerM2',
    negative: false,
    units: {
      candelaPerM2: { label: 'Candela/square meter', symbol: 'cd/m²', factor: 1 },
      nit: { label: 'Nit', symbol: 'nt', factor: 1 },
      stilb: { label: 'Stilb', symbol: 'sb', factor: 10000 },
    },
  },
  luminousIntensity: {
    label: 'Luminous Intensity',
    iconName: 'flashlight',
    description: 'Light emitted in a given direction: candela and millicandela.',
    aliases: ['led'],
    base: 'candela',
    negative: false,
    units: {
      candela: { label: 'Candela', symbol: 'cd', factor: 1 },
      millicandela: { label: 'Millicandela', symbol: 'mcd', factor: 0.001 },
    },
  },
  voltage: {
    label: 'Voltage',
    iconName: 'battery',
    description: 'Electric potential in volts, millivolts, microvolts and kilovolts.',
    aliases: ['potential', 'emf'],
    base: 'volt',
    defaults: ['volt', 'millivolt'],
    units: {
      volt: { label: 'Volt', symbol: 'V', factor: 1 },
      millivolt: { label: 'Millivolt', symbol: 'mV', factor: 0.001 },
      kilovolt: { label: 'Kilovolt', symbol: 'kV', factor: 1000 },
      microvolt: { label: 'Microvolt', symbol: 'µV', factor: 1e-6 },
    },
  },
  current: {
    label: 'Current',
    iconName: 'plug',
    description: 'Electric current in amperes, milliamperes, microamperes and kiloamperes.',
    aliases: ['amps', 'amperage'],
    base: 'ampere',
    defaults: ['ampere', 'milliampere'],
    units: {
      ampere: { label: 'Ampere', symbol: 'A', factor: 1 },
      milliampere: { label: 'Milliampere', symbol: 'mA', factor: 0.001 },
      kiloampere: { label: 'Kiloampere', symbol: 'kA', factor: 1000 },
      microampere: { label: 'Microampere', symbol: 'µA', factor: 1e-6 },
    },
  },
  resistance: {
    label: 'Resistance',
    iconName: 'resistor',
    description: 'Electrical resistance in ohms, milliohms, kiloohms and megaohms.',
    aliases: ['impedance', 'ohms'],
    base: 'ohm',
    negative: false,
    defaults: ['kiloohm', 'ohm'],
    units: {
      ohm: { label: 'Ohm', symbol: 'Ω', factor: 1 },
      kiloohm: { label: 'Kiloohm', symbol: 'kΩ', factor: 1000 },
      megaohm: { label: 'Megaohm', symbol: 'MΩ', factor: 1e6 },
      milliohm: { label: 'Milliohm', symbol: 'mΩ', factor: 0.001 },
    },
  },
  charge: {
    label: 'Electric Charge',
    iconName: 'charge',
    description: 'Coulombs, amp-hours and milliamp-hours (battery capacity).',
    aliases: ['battery capacity', 'mah'],
    base: 'coulomb',
    defaults: ['milliampereHour', 'coulomb'],
    units: {
      coulomb: { label: 'Coulomb', symbol: 'C', factor: 1 },
      milliampereHour: { label: 'Milliamp-hour', symbol: 'mAh', factor: 3.6 },
      ampereHour: { label: 'Amp-hour', symbol: 'Ah', factor: 3600 },
    },
  },
  capacitance: {
    label: 'Capacitance',
    iconName: 'capacitor',
    description: 'Farads down to picofarads.',
    aliases: ['capacitor'],
    base: 'farad',
    negative: false,
    defaults: ['microfarad', 'nanofarad'],
    units: {
      farad: { label: 'Farad', symbol: 'F', factor: 1 },
      microfarad: { label: 'Microfarad', symbol: 'µF', factor: 1e-6 },
      nanofarad: { label: 'Nanofarad', symbol: 'nF', factor: 1e-9 },
      picofarad: { label: 'Picofarad', symbol: 'pF', factor: 1e-12 },
    },
  },
  magneticFlux: {
    label: 'Magnetic Flux',
    iconName: 'compass',
    description: 'Weber (SI) and maxwell (CGS).',
    aliases: ['flux'],
    base: 'weber',
    units: {
      weber: { label: 'Weber', symbol: 'Wb', factor: 1 },
      maxwell: { label: 'Maxwell', symbol: 'Mx', factor: 1e-8 },
    },
  },
  magneticField: {
    label: 'Magnetic Field',
    iconName: 'magnet',
    description: 'Magnetic flux density in tesla, millitesla and gauss.',
    aliases: ['flux density', 'b-field'],
    base: 'tesla',
    units: {
      tesla: { label: 'Tesla', symbol: 'T', factor: 1 },
      gauss: { label: 'Gauss', symbol: 'G', factor: 0.0001 },
      milliTesla: { label: 'Millitesla', symbol: 'mT', factor: 0.001 },
    },
  },
  radiationDose: {
    label: 'Radiation Dose',
    iconName: 'radiation',
    description: 'Absorbed dose (gray, rad) and equivalent dose (sievert, rem), kept as separate quantities.',
    aliases: ['dosage', 'exposure'],
    base: 'sievert',
    negative: false,
    defaults: ['sievert', 'millisievert'],
    // Gray and sievert are NOT interchangeable. Gray measures absorbed energy per kilogram;
    // sievert weights that energy by the biological effect of the radiation type.
    dimensions: {
      equivalent: { label: 'Equivalent dose', base: 'sievert' },
      absorbed: { label: 'Absorbed dose', base: 'gray' },
    },
    crossDimension: {
      requires: 'radiationWeighting',
      // equivalent (Sv) = absorbed (Gy) × radiation weighting factor wR
      absorbedToEquivalent: 'multiply',
    },
    note:
      'Gray (Gy) measures absorbed dose: energy deposited per kilogram. Sievert (Sv) measures equivalent dose, which weights absorbed dose by the ' +
      'radiation type (equivalent dose = absorbed dose × radiation weighting factor wR). 1 Gy is not 1 Sv in general. ' +
      'Converting between the two needs a wR value; this tool does not compute effective dose, which also needs tissue weighting factors.',
    units: {
      sievert: { label: 'Sievert', symbol: 'Sv', factor: 1, dimension: 'equivalent', group: 'Equivalent dose' },
      millisievert: { label: 'Millisievert', symbol: 'mSv', factor: 0.001, dimension: 'equivalent', group: 'Equivalent dose' },
      rem: { label: 'Rem', symbol: 'rem', factor: 0.01, dimension: 'equivalent', group: 'Equivalent dose' },
      gray: { label: 'Gray', symbol: 'Gy', factor: 1, dimension: 'absorbed', group: 'Absorbed dose' },
      milligray: { label: 'Milligray', symbol: 'mGy', factor: 0.001, dimension: 'absorbed', group: 'Absorbed dose' },
      rad: { label: 'Rad (absorbed dose)', symbol: 'rad', factor: 0.01, dimension: 'absorbed', group: 'Absorbed dose' },
    },
  },
  radioactivity: {
    label: 'Radioactivity',
    iconName: 'activity',
    description: 'Activity of a radioactive source in becquerels, kilobecquerels and curies.',
    aliases: ['activity', 'decay'],
    base: 'becquerel',
    negative: false,
    units: {
      becquerel: { label: 'Becquerel', symbol: 'Bq', factor: 1 },
      curie: { label: 'Curie', symbol: 'Ci', factor: 3.7e10 },
      kilobecquerel: { label: 'Kilobecquerel', symbol: 'kBq', factor: 1000 },
    },
  },
  angle: {
    label: 'Angle',
    iconName: 'angle',
    description: 'Degrees, radians, gradians and arcminutes.',
    aliases: ['rotation', 'slope'],
    base: 'degree',
    defaults: ['degree', 'radian'],
    units: {
      degree: { label: 'Degree', symbol: '°', factor: 1 },
      radian: { label: 'Radian', symbol: 'rad', factor: 180 / Math.PI },
      gradian: { label: 'Gradian', symbol: 'gon', factor: 0.9 },
      arcminute: { label: 'Arcminute', symbol: '′', factor: 1 / 60 },
    },
  },
  fuelConsumption: {
    label: 'Fuel Consumption',
    iconName: 'fuel',
    description: 'Fuel economy as distance per volume: km/L and US miles per gallon.',
    aliases: ['mileage', 'fuel economy', 'mpg'],
    base: 'kmPerLiter',
    negative: false,
    defaults: ['mpgUS', 'kmPerLiter'],
    note: 'Both units measure distance per volume (higher is more efficient). L/100 km is an inverse measure and is not included.',
    units: {
      kmPerLiter: { label: 'Kilometers/liter', symbol: 'km/L', factor: 1 },
      mpgUS: { label: 'Miles/gallon (US)', symbol: 'mpg', factor: 1.609344 / US_GALLON_L },
    },
  },
  dataTransferRate: {
    label: 'Data Transfer Rate',
    iconName: 'wifi',
    description: 'Network speeds in bits per second (decimal: 1 kbps = 1000 bps).',
    aliases: ['bandwidth', 'internet speed', 'mbps'],
    base: 'mbps',
    negative: false,
    defaults: ['mbps', 'gbps'],
    units: {
      bps: { label: 'Bits/sec', symbol: 'bps', factor: 1e-6 },
      kbps: { label: 'Kilobits/sec', symbol: 'kbps', factor: 0.001 },
      mbps: { label: 'Megabits/sec', symbol: 'Mbps', factor: 1 },
      gbps: { label: 'Gigabits/sec', symbol: 'Gbps', factor: 1000 },
    },
  },
}

// ---------------------------------------------------------------------------
// Derived helpers (computed once from the data above)
// ---------------------------------------------------------------------------

export const converterKeys = Object.keys(converters)

/** Groups that contain a converter, e.g. temperature → [common, heat]. */
const groupsByConverter = {}
for (const g of categoryGroups) {
  for (const k of g.converters) (groupsByConverter[k] ||= []).push(g)
}

export function getGroupsForConverter(key) {
  return groupsByConverter[key] || []
}

export function getConverter(key) {
  return Object.prototype.hasOwnProperty.call(converters, key) ? converters[key] : null
}

/** Unique converters (a converter listed in two groups counts once). */
export function getConverterCount() {
  return converterKeys.length
}

/** Every unit entry across all converters. */
export function getUnitEntryCount() {
  return converterKeys.reduce((sum, k) => sum + Object.keys(converters[k].units).length, 0)
}

/** Distinct units, identified by label + symbol (so "Second" is only counted once). */
export function getUnitCount() {
  const seen = new Set()
  for (const k of converterKeys) {
    for (const u of Object.values(converters[k].units)) seen.add(`${u.label}|${u.symbol}`)
  }
  return seen.size
}

export function getConverterTitle(key) {
  const c = converters[key]
  return c ? `${c.label} Converter` : ''
}
