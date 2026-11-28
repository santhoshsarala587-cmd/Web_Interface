// Educational guides. Content is original and self-contained; there are no external links.
// section: { heading, body: [paragraphs], formulas?: [{ label, expr }], examples?: [{ title, text }], list?: [strings] }

export const articles = [
  {
    slug: 'metric-and-imperial-units',
    title: 'Understanding Metric and Imperial Units',
    summary: 'Why two systems exist, how they relate, and the exact factors that connect them.',
    minutes: 4,
    intro:
      'Most of the world measures with the metric system, while the United States still uses customary units in everyday life, and the United Kingdom uses a mix of both. Knowing how the systems connect makes conversion far less error-prone.',
    sections: [
      {
        heading: 'The metric system',
        body: [
          'The metric system is decimal: units scale by powers of ten, and prefixes such as kilo (1000), centi (1/100) and milli (1/1000) are added to a base unit. One kilometre is 1000 metres and one millimetre is one thousandth of a metre, so converting inside the metric system is just moving a decimal point.',
        ],
      },
      {
        heading: 'Imperial and US customary units',
        body: [
          'Imperial and US customary units grew from historical measures such as the foot, the pound and the gallon. They are not decimal: 12 inches make a foot, 3 feet make a yard and 1760 yards make a mile.',
          'Since 1959 these units have been defined exactly in terms of metric ones, which is why the conversion factors below are exact rather than approximations.',
        ],
        formulas: [
          { label: 'Length', expr: '1 inch = 25.4 mm (exactly)' },
          { label: 'Length', expr: '1 yard = 0.9144 m, 1 mile = 1609.344 m' },
          { label: 'Mass', expr: '1 pound = 0.45359237 kg (exactly)' },
          { label: 'Volume', expr: '1 US gallon = 3.785411784 L (exactly)' },
        ],
      },
      {
        heading: 'US and imperial gallons are different',
        body: [
          'The US gallon (about 3.785 L) is smaller than the imperial gallon (about 4.546 L) used in the UK. The same split applies to pints, quarts and fluid ounces. UnitCon’s volume converter uses US customary units and labels them as such.',
        ],
      },
    ],
    examples: [
      { title: 'Kilometres to miles', text: '10 km ÷ 1.609344 = 6.2137 mi.' },
      { title: 'Kilograms to pounds', text: '70 kg ÷ 0.45359237 = 154.32 lb.' },
    ],
    related: ['length', 'weight', 'volume'],
  },
  {
    slug: 'understanding-si-units',
    title: 'Understanding SI Units',
    summary: 'The seven base units, how derived units are built from them, and what the prefixes mean.',
    minutes: 5,
    intro:
      'The International System of Units (SI) is the modern form of the metric system and the standard language of science and engineering. Every SI unit is built from seven base units.',
    sections: [
      {
        heading: 'The seven base units',
        body: ['Each base unit measures a different, independent quantity.'],
        list: [
          'Second (s): time',
          'Metre (m): length',
          'Kilogram (kg): mass',
          'Ampere (A): electric current',
          'Kelvin (K): thermodynamic temperature',
          'Mole (mol): amount of substance',
          'Candela (cd): luminous intensity',
        ],
      },
      {
        heading: 'Derived units',
        body: ['All other SI units are combinations of the base units. Many have their own names.'],
        formulas: [
          { label: 'Force', expr: '1 newton (N) = 1 kg·m/s²' },
          { label: 'Pressure', expr: '1 pascal (Pa) = 1 N/m²' },
          { label: 'Energy', expr: '1 joule (J) = 1 N·m' },
          { label: 'Power', expr: '1 watt (W) = 1 J/s' },
          { label: 'Voltage', expr: '1 volt (V) = 1 W/A' },
          { label: 'Resistance', expr: '1 ohm (Ω) = 1 V/A' },
          { label: 'Charge', expr: '1 coulomb (C) = 1 A·s' },
        ],
      },
      {
        heading: 'Prefixes',
        body: ['Prefixes multiply a unit by a power of ten.'],
        formulas: [
          { label: 'Large', expr: 'kilo (k) = 10³, mega (M) = 10⁶, giga (G) = 10⁹, tera (T) = 10¹²' },
          { label: 'Small', expr: 'milli (m) = 10⁻³, micro (µ) = 10⁻⁶, nano (n) = 10⁻⁹, pico (p) = 10⁻¹²' },
        ],
      },
      {
        heading: 'How SI is defined today',
        body: [
          'Since 2019 all SI base units are defined by fixing the values of fundamental constants, such as the speed of light and the Planck constant, instead of by physical objects. That is why, for example, the electronvolt can be expressed exactly in joules: 1 eV = 1.602176634 × 10⁻¹⁹ J.',
        ],
      },
    ],
    examples: [
      { title: 'Prefix arithmetic', text: '4.7 kΩ = 4.7 × 1000 Ω = 4700 Ω, and 250 mA = 250 × 10⁻³ A = 0.25 A.' },
    ],
    related: ['length', 'voltage', 'energy'],
  },
  {
    slug: 'temperature-conversion-explained',
    title: 'Temperature Conversion Explained',
    summary: 'Celsius, Fahrenheit and Kelvin: the formulas, the offsets and the physical limit.',
    minutes: 4,
    intro:
      'Temperature is different from most quantities because the scales do not share a zero point. Converting means applying an offset as well as a multiplier, so a single conversion factor is not enough.',
    sections: [
      {
        heading: 'The three scales',
        body: [
          'Celsius sets 0 °C at the freezing point of water and 100 °C at its boiling point at standard pressure. Fahrenheit places those points at 32 °F and 212 °F. Kelvin starts at absolute zero, the lowest possible temperature, and uses the same step size as Celsius.',
        ],
      },
      {
        heading: 'Formulas',
        body: [],
        formulas: [
          { label: 'Celsius to Fahrenheit', expr: '°F = °C × 9/5 + 32' },
          { label: 'Fahrenheit to Celsius', expr: '°C = (°F − 32) × 5/9' },
          { label: 'Celsius to Kelvin', expr: 'K = °C + 273.15' },
          { label: 'Kelvin to Celsius', expr: '°C = K − 273.15' },
          { label: 'Fahrenheit to Kelvin', expr: 'K = (°F − 32) × 5/9 + 273.15' },
        ],
      },
      {
        heading: 'Temperatures versus temperature differences',
        body: [
          'A change of 1 K equals a change of 1 °C and 1.8 °F. The offset only applies to absolute readings: a 10 °C rise is an 18 °F rise, not a 50 °F one.',
        ],
      },
      {
        heading: 'Absolute zero',
        body: [
          'Absolute zero is 0 K, −273.15 °C or −459.67 °F. Nothing can be colder, so UnitCon rejects values below it. Kelvin is written without a degree symbol.',
        ],
      },
    ],
    examples: [
      { title: '25 °C in Fahrenheit', text: '25 × 9/5 + 32 = 77 °F.' },
      { title: '72 °F in Celsius', text: '(72 − 32) × 5/9 = 22.2 °C.' },
      { title: 'The crossover point', text: '−40 °C and −40 °F are the same temperature.' },
    ],
    related: ['temperature', 'specificHeat', 'thermalConductivity'],
  },
  {
    slug: 'digital-storage-units-explained',
    title: 'Digital Storage Units Explained',
    summary: 'Why a 500 GB drive shows up smaller, and the difference between GB and GiB.',
    minutes: 4,
    intro:
      'A bit is a single 0 or 1, and a byte is 8 bits. Beyond that, two competing conventions for the prefixes caused decades of confusion, so the standards now give them different names.',
    sections: [
      {
        heading: 'Decimal (SI) units',
        body: ['Decimal units use powers of 1000, matching the SI prefixes. Storage manufacturers and networking use them.'],
        formulas: [
          { label: 'Decimal', expr: '1 kB = 1000 B, 1 MB = 1000² B, 1 GB = 1000³ B, 1 TB = 1000⁴ B' },
        ],
      },
      {
        heading: 'Binary (IEC) units',
        body: ['Binary units use powers of 1024 (2¹⁰), which is natural for memory addressing. Their names end in "bi" and their symbols contain an "i".'],
        formulas: [
          { label: 'Binary', expr: '1 KiB = 1024 B, 1 MiB = 1024² B, 1 GiB = 1024³ B, 1 TiB = 1024⁴ B' },
        ],
      },
      {
        heading: 'Why the numbers disagree',
        body: [
          'Some operating systems report sizes in binary units but label them KB, MB or GB, which makes a drive sold in decimal gigabytes look smaller. Nothing is missing; the two numbers use different units.',
        ],
      },
      {
        heading: 'Bits versus bytes in network speeds',
        body: ['Internet speeds are quoted in bits per second, file sizes in bytes. Divide by 8 to go from megabits to megabytes.'],
        formulas: [{ label: 'Speed', expr: 'MB/s = Mbps ÷ 8' }],
      },
    ],
    examples: [
      { title: 'A 500 GB drive', text: '500 × 1000³ B = 500,000,000,000 B ÷ 1024³ = 465.66 GiB.' },
      { title: 'A 100 Mbps connection', text: '100 ÷ 8 = 12.5 MB/s at best, before protocol overhead.' },
    ],
    related: ['digital', 'dataTransferRate'],
  },
  {
    slug: 'common-engineering-conversions',
    title: 'Common Engineering Conversions',
    summary: 'Force, torque, power and flow: the conversions engineers reach for most.',
    minutes: 4,
    intro:
      'Engineering work routinely mixes SI and US customary units, for example in imported equipment, specifications and tooling. These are the factors that come up most.',
    sections: [
      {
        heading: 'Force and torque',
        body: ['Force is measured in newtons (N) in SI and pounds-force (lbf) in customary units. Torque is force times distance.'],
        formulas: [
          { label: 'Force', expr: '1 lbf = 4.4482216 N, 1 kgf = 9.80665 N' },
          { label: 'Torque', expr: '1 lbf·ft = 1.3558179 N·m, 1 lbf·ft = 12 lbf·in' },
        ],
      },
      {
        heading: 'Power',
        body: ['The mechanical horsepower used by this site is 745.7 W. Metric horsepower is slightly lower at 735.5 W, so check which one a datasheet means.'],
        formulas: [
          { label: 'Power', expr: '1 hp (mechanical) = 745.699872 W' },
          { label: 'Power', expr: '1 kW = 1.34102 hp' },
        ],
      },
      {
        heading: 'Flow rate',
        body: ['Volume flow is volume per unit time.'],
        formulas: [
          { label: 'Flow', expr: '1 L/s = 60 L/min' },
          { label: 'Flow', expr: '1 US gpm = 3.785411784 L/min' },
          { label: 'Flow', expr: '1 m³/h = 16.667 L/min' },
        ],
      },
    ],
    examples: [
      { title: 'A torque spec', text: '150 N·m ÷ 1.3558179 = 110.6 lbf·ft.' },
      { title: 'A pump rating', text: '40 gpm × 3.785411784 = 151.4 L/min.' },
    ],
    related: ['force', 'torque', 'power', 'flowRate'],
  },
  {
    slug: 'understanding-pressure-units',
    title: 'Understanding Pressure Units',
    summary: 'Pascal, bar, atmosphere, psi and torr, plus the gauge versus absolute distinction.',
    minutes: 4,
    intro:
      'Pressure is force per unit area. Many units survive because different fields adopted them first: tyres in psi or bar, weather in hectopascals, vacuum work in torr.',
    sections: [
      {
        heading: 'The units',
        body: ['The pascal (Pa) is the SI unit: one newton per square metre. It is small, so kilopascals and bars are common.'],
        formulas: [
          { label: 'Bar', expr: '1 bar = 100,000 Pa = 100 kPa' },
          { label: 'Atmosphere', expr: '1 atm = 101,325 Pa' },
          { label: 'PSI', expr: '1 psi = 6894.757 Pa' },
          { label: 'Torr', expr: '1 Torr = 101,325 / 760 Pa ≈ 133.322 Pa' },
        ],
      },
      {
        heading: 'Gauge versus absolute pressure',
        body: [
          'Gauge pressure is measured relative to the surrounding air, so a flat tyre reads 0 psi gauge. Absolute pressure is measured from a perfect vacuum. UnitCon converts units only; it does not add or remove atmospheric pressure for you.',
        ],
        formulas: [{ label: 'Relation', expr: 'absolute = gauge + atmospheric (≈ 14.696 psi at sea level)' }],
      },
    ],
    examples: [
      { title: 'Tyre pressure', text: '32 psi gauge × 6.894757 = 220.6 kPa ≈ 2.21 bar.' },
      { title: 'Absolute pressure', text: '32 psi gauge + 14.696 = 46.7 psi absolute.' },
    ],
    related: ['pressure', 'force', 'density'],
  },
  {
    slug: 'electricity-measurement-units',
    title: 'Electricity Measurement Units',
    summary: 'Volts, amperes, ohms, watts and the battery capacity trap (mAh versus Wh).',
    minutes: 5,
    intro:
      'A handful of units and two simple equations cover most everyday electrical questions: how fast charge flows, how hard it is pushed, and how much energy is used.',
    sections: [
      {
        heading: 'The core units',
        body: [],
        list: [
          'Volt (V): electrical potential difference',
          'Ampere (A): current, the flow of charge per second',
          'Ohm (Ω): resistance',
          'Watt (W): power, the rate of using energy',
          'Coulomb (C): electric charge',
          'Farad (F): capacitance',
        ],
      },
      {
        heading: 'Ohm’s law and power',
        body: [],
        formulas: [
          { label: 'Ohm’s law', expr: 'V = I × R' },
          { label: 'Power', expr: 'P = V × I' },
          { label: 'Energy', expr: 'E (kWh) = P (kW) × t (hours)' },
        ],
      },
      {
        heading: 'Milliamp-hours are charge, not energy',
        body: [
          'Battery capacity is quoted in mAh, which is charge (1 mAh = 3.6 coulombs). To compare energy you also need the voltage.',
        ],
        formulas: [{ label: 'Battery energy', expr: 'Wh = mAh ÷ 1000 × V' }],
      },
    ],
    examples: [
      { title: 'Ohm’s law', text: '12 V across 240 Ω gives 12 ÷ 240 = 0.05 A = 50 mA.' },
      { title: 'A phone battery', text: '5000 mAh at 3.7 V = 5 × 3.7 = 18.5 Wh.' },
    ],
    related: ['voltage', 'current', 'resistance', 'charge', 'capacitance'],
  },
  {
    slug: 'common-conversion-formulas',
    title: 'Common Conversion Formulas',
    summary: 'A reference of the factors used most often, and the method behind all of them.',
    minutes: 3,
    intro:
      'Almost every unit conversion follows one pattern: express the value in a common base unit, then express it in the target. Once you know the pattern, you can rebuild any factor yourself.',
    sections: [
      {
        heading: 'The general method',
        body: ['Each unit has a factor relative to a base unit. Multiply by the source factor, then divide by the target factor.'],
        formulas: [{ label: 'General', expr: 'result = value × (source factor ÷ target factor)' }],
      },
      {
        heading: 'Frequently used factors',
        body: [],
        formulas: [
          { label: 'Length', expr: 'miles = km × 0.621371' },
          { label: 'Mass', expr: 'pounds = kg × 2.20462' },
          { label: 'Volume', expr: 'US gallons = litres × 0.264172' },
          { label: 'Speed', expr: 'km/h = mph × 1.609344' },
          { label: 'Area', expr: 'acres = hectares × 2.47105' },
          { label: 'Energy', expr: 'kJ = kcal × 4.184' },
          { label: 'Temperature', expr: '°F = °C × 9/5 + 32' },
        ],
      },
      {
        heading: 'Temperature is the exception',
        body: ['Temperature scales have different zero points, so they need an offset as well as a factor. See the temperature guide for the full formulas.'],
      },
    ],
    examples: [
      { title: 'Chaining through a base unit', text: '3 miles to feet: 3 × 1609.344 = 4828.032 m, then 4828.032 ÷ 0.3048 = 15,840 ft.' },
    ],
    related: ['length', 'weight', 'energy', 'speed'],
  },
]

export function getArticle(slug) {
  return articles.find((a) => a.slug === slug) || null
}
