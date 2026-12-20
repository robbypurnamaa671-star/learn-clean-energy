import type { Lesson } from './types';

export const BASICS_LESSONS: Lesson[] = [
  {
    id: 'what-is-energy', pathId: 'basics', topic: 'fundamentals', minutes: 5,
    title: 'What is energy?',
    intro: 'Energy is behind everything that moves, glows, heats up or grows. Let’s start with what it actually is.',
    objectives: ['Define energy in simple terms', 'Recognise the main forms of energy', 'Understand that energy changes form but is not created or destroyed'],
    sections: [
      {
        heading: 'Energy is the ability to do work',
        body: [
          'Scientists define energy as the ability to do work or cause change. Lifting a bag, boiling water, lighting a room and charging a phone all need energy.',
          'Energy is measured in joules (J). One joule is roughly the energy needed to lift an apple (about 100 g) by one metre.',
        ],
      },
      {
        heading: 'Forms of energy',
        body: ['Energy comes in many forms, and most of them fall into two groups: stored (potential) energy and moving (kinetic) energy.'],
        bullets: [
          'Chemical energy: stored in food, fuels and batteries.',
          'Gravitational potential energy: stored in objects that are high up, like water behind a dam.',
          'Kinetic energy: the energy of motion, like wind or a moving car.',
          'Thermal energy: heat, the motion of tiny particles.',
          'Radiant energy: light, including sunlight.',
          'Electrical energy: moving electric charges.',
          'Nuclear energy: stored in the nuclei of atoms.',
        ],
        diagram: 'energy-forms',
      },
      {
        heading: 'Energy changes form',
        body: [
          'The law of conservation of energy says energy cannot be created or destroyed, only converted from one form to another.',
          'A solar panel converts radiant energy to electrical energy. Your body converts chemical energy in food into motion and heat.',
        ],
        callout: { title: 'Common confusion', text: 'When people say energy is “used up”, it has really been converted, often into low-temperature heat that is hard to use again.', tone: 'sky' },
      },
      {
        heading: 'Energy vs power',
        body: ['Power is how fast energy is used or produced. It is measured in watts (W): one watt equals one joule per second.'],
        formula: 'Energy = Power × Time',
        deeper: { title: 'Go deeper: why kWh?', text: ['A joule is tiny, so electricity is usually measured in kilowatt-hours (kWh). 1 kWh is 1,000 watts for one hour, which equals 3,600,000 joules (3.6 MJ).'] },
      },
    ],
    terms: [
      { term: 'Energy', def: 'The ability to do work or cause change, measured in joules.' },
      { term: 'Power', def: 'The rate at which energy is transferred, measured in watts.' },
      { term: 'Conservation of energy', def: 'Energy cannot be created or destroyed, only converted.' },
    ],
    takeaways: ['Energy is the ability to cause change.', 'It exists in many forms and constantly changes form.', 'Power is the rate of energy use: energy = power × time.'],
    related: ['what-is-electricity', 'energy-conversion'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'beginner', prompt: 'What unit is power measured in?', options: ['Joules', 'Watts', 'Kilowatt-hours', 'Volts'], answer: 1, explanation: 'Power is measured in watts (W). One watt is one joule of energy per second. Joules and kWh measure energy, and volts measure electrical “push”.' },
      { id: 'c2', type: 'tf', difficulty: 'beginner', prompt: 'Energy can be destroyed when it is used.', answer: false, explanation: 'The law of conservation of energy says energy is never destroyed. It changes form, often into heat that is less useful.' },
    ],
  },
  {
    id: 'what-is-electricity', pathId: 'basics', topic: 'fundamentals', minutes: 6,
    title: 'What is electricity?',
    intro: 'Electricity powers our modern world, but what is actually moving inside a wire?',
    objectives: ['Explain electricity as the flow of electric charge', 'Understand voltage, current and resistance', 'Know the difference between AC and DC'],
    sections: [
      {
        heading: 'Moving charges',
        body: [
          'Everything is made of atoms, which contain negatively charged electrons. In metals like copper, some electrons can move freely.',
          'When those electrons are pushed along a wire in a closed loop (a circuit), we get an electric current. That flow can light bulbs, spin motors and charge batteries.',
        ],
      },
      {
        heading: 'Voltage, current and resistance',
        body: ['A water-pipe comparison helps:'],
        bullets: [
          'Voltage (volts, V) is like water pressure: the push that drives charges.',
          'Current (amperes, A) is like the flow rate: how much charge passes each second.',
          'Resistance (ohms, Ω) is like a narrow pipe: it limits the flow.',
        ],
        formula: 'Power (W) = Voltage (V) × Current (A)\nOhm’s law: Voltage = Current × Resistance',
        diagram: 'circuit',
      },
      {
        heading: 'AC and DC',
        body: [
          'Direct current (DC) flows in one direction. Batteries and solar panels produce DC.',
          'Alternating current (AC) reverses direction many times per second, typically 50 or 60 times (50 Hz or 60 Hz). Power grids use AC because its voltage is easy to change with transformers, which makes long-distance transmission efficient.',
        ],
        callout: { title: 'Everyday example', text: 'Your phone charger converts AC from the wall into low-voltage DC for the battery.' },
      },
    ],
    terms: [
      { term: 'Current', def: 'The flow of electric charge, measured in amperes (A).' },
      { term: 'Voltage', def: 'The electrical “push”, measured in volts (V).' },
      { term: 'Circuit', def: 'A closed loop through which current can flow.' },
      { term: 'AC / DC', def: 'Alternating current changes direction; direct current flows one way.' },
    ],
    takeaways: ['Electricity is the flow of electric charge.', 'Power = voltage × current.', 'Grids use AC; batteries and solar panels produce DC.'],
    related: ['what-is-energy', 'how-electricity-generated'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'beginner', prompt: 'A device draws 2 A from a 230 V supply. What is its power in watts?', answer: 460, unit: 'W', tolerance: 0.01, explanation: 'Power = Voltage × Current = 230 V × 2 A = 460 W.' },
      { id: 'c2', type: 'mc', difficulty: 'beginner', prompt: 'Which produces direct current (DC)?', options: ['A wall socket', 'A solar panel', 'A power station generator', 'A transformer'], answer: 1, explanation: 'Solar panels and batteries produce DC. Power stations and wall sockets supply AC, which is why solar systems need inverters.' },
    ],
  },
  {
    id: 'how-electricity-generated', pathId: 'basics', topic: 'fundamentals', minutes: 6,
    title: 'How is electricity generated?',
    intro: 'Most of the world’s electricity comes from spinning generators. Let’s see how motion becomes electricity.',
    objectives: ['Explain electromagnetic induction', 'Describe how turbines drive generators', 'Name methods that do not use generators'],
    sections: [
      {
        heading: 'Magnets and coils',
        body: [
          'In 1831, Michael Faraday discovered that moving a magnet near a coil of wire creates an electric current. This is called electromagnetic induction.',
          'A generator spins magnets inside coils of wire (or coils inside magnets), producing electricity continuously.',
        ],
        diagram: 'generator',
      },
      {
        heading: 'Turbines turn generators',
        body: ['A turbine is a wheel with blades that spins when something pushes on it. Different power plants spin turbines in different ways:'],
        bullets: [
          'Steam: coal, gas, nuclear, biomass, geothermal and concentrated solar plants boil water into steam.',
          'Wind: moving air pushes the blades.',
          'Water: falling or flowing water pushes the blades.',
          'Hot gas: gas turbines burn fuel and use the expanding gas directly.',
        ],
      },
      {
        heading: 'No spinning needed',
        body: ['Solar PV panels and fuel cells generate electricity without a turbine. Solar cells use the photovoltaic effect; fuel cells use a chemical reaction between hydrogen and oxygen.'],
        callout: { title: 'Fun fact', text: 'A bicycle dynamo light uses the same principle as a giant power station generator.' },
      },
    ],
    terms: [
      { term: 'Generator', def: 'A machine that converts mechanical rotation into electricity.' },
      { term: 'Turbine', def: 'A bladed wheel spun by steam, gas, wind or water.' },
      { term: 'Electromagnetic induction', def: 'Creating current by moving a conductor through a magnetic field.' },
    ],
    takeaways: ['Most electricity comes from turbines spinning generators.', 'Generators use electromagnetic induction.', 'Solar PV and fuel cells make electricity without spinning parts.'],
    related: ['what-is-electricity', 'energy-conversion'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'beginner', prompt: 'Which of these generates electricity WITHOUT a turbine?', options: ['Nuclear plant', 'Wind farm', 'Solar PV panel', 'Hydropower dam'], answer: 2, explanation: 'Solar PV uses the photovoltaic effect in semiconductors. All the others spin a turbine connected to a generator.' },
      { id: 'c2', type: 'tf', difficulty: 'beginner', prompt: 'Nuclear power plants use steam to spin turbines.', answer: true, explanation: 'Correct. The reactor produces heat that boils water into steam, and the steam drives a turbine, just like in a coal plant.' },
    ],
  },
  {
    id: 'what-is-renewable', pathId: 'basics', topic: 'fundamentals', minutes: 5,
    title: 'What is renewable energy?',
    intro: 'Some energy sources are naturally replenished. Others took millions of years to form. Here is the difference.',
    objectives: ['Define renewable and non-renewable energy', 'List the main renewable sources', 'Understand why “renewable” and “low-carbon” are not the same thing'],
    sections: [
      {
        heading: 'Naturally replenished',
        body: [
          'Renewable energy comes from sources that are naturally replenished on a human timescale: sunlight, wind, flowing water, Earth’s heat, tides, waves and sustainably grown biomass.',
          'Non-renewable sources, like coal, oil, natural gas and uranium, exist in limited amounts and are not replaced as fast as we use them.',
        ],
      },
      {
        heading: 'Variable and steady renewables',
        body: ['Renewables behave differently:'],
        bullets: [
          'Variable: solar and wind depend on weather and time of day.',
          'Predictable but cyclical: tides follow the Moon.',
          'Steady or controllable: geothermal, many hydropower plants, and biomass.',
        ],
      },
      {
        heading: 'Renewable ≠ automatically perfect',
        body: [
          'Renewables are not all equally suitable everywhere. A sunny desert suits solar; a windy coast suits wind; a mountainous region with rivers may suit hydropower.',
          'Some renewables have important impacts: large dams can affect rivers and communities, and biomass is only low-carbon when sourced sustainably.',
        ],
        callout: { title: 'Nuance', text: 'Nuclear power is low-carbon but not renewable, because uranium is mined and finite.', tone: 'amber' },
      },
    ],
    terms: [
      { term: 'Renewable energy', def: 'Energy from sources naturally replenished on human timescales.' },
      { term: 'Fossil fuel', def: 'Coal, oil or gas formed from ancient organisms over millions of years.' },
      { term: 'Variable renewable', def: 'A renewable source whose output changes with weather, like solar or wind.' },
    ],
    takeaways: ['Renewables are replenished naturally.', 'They differ in how steady and controllable they are.', 'Location matters: the best renewable depends on local resources.'],
    related: ['what-is-clean-energy', 'how-solar-works'],
    check: [
      { id: 'c1', type: 'tf', difficulty: 'beginner', prompt: 'Nuclear energy is classified as renewable energy.', answer: false, explanation: 'Nuclear power is low-carbon, but uranium is a finite, mined resource, so it is not renewable in the way solar or wind are.' },
      { id: 'c2', type: 'mc', difficulty: 'beginner', prompt: 'Which renewable source is the most predictable years in advance?', options: ['Wind', 'Solar', 'Tidal', 'Wave'], answer: 2, explanation: 'Tides are driven by the Moon’s and Sun’s gravity, so their timing can be predicted years ahead. Wind, sun and waves depend on weather.' },
    ],
  },
  {
    id: 'what-is-clean-energy', pathId: 'basics', topic: 'sustainability', minutes: 5,
    title: 'What is clean energy?',
    intro: '“Clean”, “green”, “renewable” and “low-carbon” are often mixed up. Let’s sort them out.',
    objectives: ['Distinguish clean, renewable and low-carbon energy', 'Understand lifecycle emissions', 'Explain why efficiency is a clean energy resource'],
    sections: [
      {
        heading: 'Clean means low pollution',
        body: [
          'Clean energy usually means energy that produces little or no greenhouse gas or air pollution when generating electricity or heat.',
          'Solar, wind, hydro and geothermal are generally clean and renewable. Nuclear is clean in terms of carbon and air pollution but not renewable.',
        ],
      },
      {
        heading: 'Look at the whole lifecycle',
        body: [
          'No energy source is completely impact-free. Building panels, turbines, dams and reactors uses materials and energy. Lifecycle assessment adds up emissions from mining, manufacturing, building, operating and dismantling.',
          'Even counting all of this, wind, solar, hydro, geothermal and nuclear typically emit a small fraction of what coal or gas plants emit per kWh.',
        ],
        diagram: 'lifecycle-chart',
      },
      {
        heading: 'The cleanest energy is the energy you don’t waste',
        body: ['Using energy more efficiently, for example with LED lighting or insulation, delivers the same service with less energy. That is why efficiency is often called the “first fuel”.'],
      },
    ],
    terms: [
      { term: 'Low-carbon', def: 'Producing little CO2 per unit of energy.' },
      { term: 'Lifecycle emissions', def: 'Total emissions from building, running and dismantling a system.' },
    ],
    takeaways: ['Clean ≈ low emissions and pollution.', 'Renewable and clean overlap but are not identical.', 'Efficiency is a major clean energy resource.'],
    related: ['what-is-renewable', 'emissions-lifecycle'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'beginner', prompt: 'Which source is low-carbon but NOT renewable?', options: ['Wind', 'Nuclear', 'Geothermal', 'Coal'], answer: 1, explanation: 'Nuclear emits very little CO2 over its lifecycle but relies on finite uranium. Coal is neither low-carbon nor renewable.' },
      { id: 'c2', type: 'tf', difficulty: 'beginner', prompt: 'Solar panels have zero lifecycle emissions.', answer: false, explanation: 'Manufacturing panels uses energy and materials, so lifecycle emissions are low (around 40–50 g CO2-eq/kWh) but not zero.' },
    ],
  },
  {
    id: 'why-energy-matters', pathId: 'basics', topic: 'sustainability', minutes: 5,
    title: 'Why does energy matter?',
    intro: 'Energy shapes health, education, the economy and the climate. Here’s why the energy transition is such a big deal.',
    objectives: ['Connect energy to everyday life and development', 'Understand energy’s role in climate change', 'Recognise energy access as a global issue'],
    sections: [
      {
        heading: 'Energy powers daily life',
        body: ['Cooking, lighting, clean water pumping, hospitals, schools, transport, the internet: all depend on reliable energy.'],
      },
      {
        heading: 'Energy and the climate',
        body: [
          'Burning fossil fuels for energy is the largest source of human-made greenhouse gas emissions. These gases trap heat and drive climate change.',
          'Shifting to clean energy and using energy efficiently are central to reducing emissions.',
        ],
      },
      {
        heading: 'Energy access',
        body: [
          'Hundreds of millions of people still live without electricity, and billions cook with polluting fuels such as wood, charcoal or kerosene, which harms health.',
          'Off-grid solar and mini-grids are helping close this gap in many regions.',
        ],
        callout: { title: 'Think about it', text: 'How many things have you used today that needed electricity?', tone: 'sky' },
      },
    ],
    terms: [
      { term: 'Energy transition', def: 'The shift from fossil fuels to clean energy systems.' },
      { term: 'Energy access', def: 'Having reliable, affordable modern energy.' },
    ],
    takeaways: ['Energy underpins modern life and development.', 'Fossil fuel use is the main driver of climate change.', 'Clean energy can improve both climate and health.'],
    related: ['what-is-clean-energy', 'energy-economics'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'beginner', prompt: 'What is the largest source of human-made greenhouse gas emissions?', options: ['Volcanoes', 'Burning fossil fuels for energy', 'Solar panels', 'Ocean waves'], answer: 1, explanation: 'Energy use, mostly burning coal, oil and gas, is the largest source of human-made greenhouse gases. Volcanoes are natural and much smaller.' },
      { id: 'c2', type: 'tf', difficulty: 'beginner', prompt: 'Off-grid solar can help bring electricity to remote communities.', answer: true, explanation: 'Solar home systems and mini-grids do not need a connection to a national grid, making them practical for remote areas.' },
    ],
  },
];

export const RENEWABLE_LESSONS: Lesson[] = [
  {
    id: 'how-solar-works', pathId: 'renewables', topic: 'solar', minutes: 7,
    title: 'How solar panels work',
    intro: 'Inside every solar panel is a quiet piece of physics that turns light into electricity.',
    objectives: ['Explain the photovoltaic effect', 'Describe the parts of a solar system', 'Know what affects solar output'],
    sections: [
      {
        heading: 'Photons and electrons',
        body: [
          'Sunlight travels as photons. When a photon with enough energy strikes a silicon cell, it can free an electron.',
          'A solar cell has two layers (n-type and p-type silicon). Where they meet, an electric field forms that pushes freed electrons one way, creating a current.',
        ],
        diagram: 'pv-cell',
      },
      {
        heading: 'From cell to system',
        body: ['One cell produces only about half a volt, so cells are connected in series inside a panel, and panels are connected together.'],
        bullets: ['Cells → panel (module) → string → array', 'Inverter converts DC to AC', 'Optional battery stores energy', 'Meter measures import and export'],
      },
      {
        heading: 'What affects output?',
        body: ['Output depends on:'],
        bullets: [
          'Irradiance: how strong the sunlight is (about 1,000 W/m² at noon on a clear day).',
          'Angle and orientation toward the sun.',
          'Shading: even partial shade can reduce output noticeably.',
          'Temperature: hot panels are slightly less efficient.',
          'Dust and dirt.',
        ],
        formula: 'Daily energy (kWh) ≈ Panel capacity (kW) × Peak sun hours × System efficiency',
        deeper: { title: 'Go deeper: peak sun hours', text: ['“Peak sun hours” convert a whole day of changing sunlight into an equivalent number of hours at 1,000 W/m². A location with 5 peak sun hours receives about 5 kWh/m² per day.', 'Panel ratings (watts “peak”, Wp) are measured at 1,000 W/m² and 25 °C cell temperature, called Standard Test Conditions.'] },
      },
    ],
    terms: [
      { term: 'Photovoltaic effect', def: 'Generation of electric current when light strikes certain materials.' },
      { term: 'Inverter', def: 'Converts DC electricity to AC.' },
      { term: 'Irradiance', def: 'Power of sunlight per square metre (W/m²).' },
    ],
    takeaways: ['Solar cells free electrons with light and push them into a current.', 'Inverters convert DC to AC.', 'Output depends on sunlight, angle, shade and temperature.'],
    related: ['solar-design', 'what-is-electricity'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'intermediate', prompt: 'A 3 kW system gets 5 peak sun hours with 80 % system efficiency. About how many kWh does it make per day?', answer: 12, unit: 'kWh', tolerance: 0.02, explanation: '3 kW × 5 h × 0.80 = 12 kWh per day.' },
      { id: 'c2', type: 'mc', difficulty: 'beginner', prompt: 'What does an inverter do in a solar system?', options: ['Stores energy', 'Converts DC to AC', 'Cools the panels', 'Tracks the sun'], answer: 1, explanation: 'Panels produce DC electricity. The inverter converts it to AC for home appliances and the grid.' },
    ],
  },
  {
    id: 'how-wind-works', pathId: 'renewables', topic: 'wind', minutes: 7,
    title: 'How wind turbines generate electricity',
    intro: 'A modern wind turbine is a carefully engineered machine for catching moving air.',
    objectives: ['Explain how blades use lift', 'Understand why wind speed matters so much', 'Know the main turbine components'],
    sections: [
      {
        heading: 'Lift, not just push',
        body: ['Turbine blades are shaped like aircraft wings. Air flowing over them creates a pressure difference (lift) that turns the rotor, which is more efficient than simply being pushed.'],
        diagram: 'turbine-parts',
      },
      {
        heading: 'The cube rule',
        body: ['The power in the wind rises with the cube of wind speed. Double the wind speed and the available power rises by 2 × 2 × 2 = 8 times.'],
        formula: 'P = ½ × ρ × A × v³\nρ = air density (≈1.225 kg/m³), A = swept area (m²), v = wind speed (m/s)',
        callout: { title: 'Why it matters', text: 'A site with slightly faster average winds can produce much more energy, which is why careful site measurement is essential.' },
      },
      {
        heading: 'The power curve',
        body: ['Turbines do not produce power at every wind speed:'],
        bullets: ['Cut-in speed (≈3–4 m/s): starts generating.', 'Rated speed (≈11–14 m/s): reaches maximum output.', 'Cut-out speed (≈25 m/s): shuts down for safety.'],
        diagram: 'power-curve',
        deeper: { title: 'Go deeper: the Betz limit', text: ['If a turbine took all the energy from the wind, the air would stop and pile up behind it. In 1919 Albert Betz showed the maximum fraction that can be captured is 16/27, about 59.3 %. Real turbines achieve roughly 35–45 % at their best operating points.'] },
      },
    ],
    terms: [
      { term: 'Swept area', def: 'The circle covered by the spinning blades.' },
      { term: 'Rated power', def: 'The maximum continuous output of a turbine.' },
      { term: 'Capacity factor', def: 'Actual energy produced ÷ energy if run at full power all the time.' },
    ],
    takeaways: ['Blades use lift to spin the rotor.', 'Wind power grows with the cube of speed.', 'Turbines operate between cut-in and cut-out speeds.'],
    related: ['how-electricity-generated', 'storage-grid-stability'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'intermediate', prompt: 'If wind speed doubles, the power available in the wind becomes about…', options: ['2× higher', '4× higher', '8× higher', 'The same'], answer: 2, explanation: 'Power depends on v³. 2³ = 8, so doubling the wind speed gives about eight times the available power.' },
      { id: 'c2', type: 'tf', difficulty: 'intermediate', prompt: 'A perfect wind turbine could capture 100 % of the wind’s energy.', answer: false, explanation: 'The Betz limit shows that at most about 59.3 % of the wind’s kinetic energy can be extracted.' },
    ],
  },
  {
    id: 'how-hydro-works', pathId: 'renewables', topic: 'hydro', minutes: 6,
    title: 'How hydropower works',
    intro: 'Hydropower turns the gravitational energy of water into electricity, very efficiently.',
    objectives: ['Explain head and flow', 'Use the hydropower equation', 'Compare dam and run-of-river designs'],
    sections: [
      {
        heading: 'Head and flow',
        body: ['Two things determine hydropower output: how far the water falls (head, in metres) and how much water flows (flow rate, in cubic metres per second).'],
        diagram: 'hydro-dam',
        formula: 'P (W) = ρ × g × Q × H × η\nρ = 1000 kg/m³, g = 9.81 m/s², Q = flow (m³/s), H = head (m), η = efficiency',
      },
      {
        heading: 'Worked example',
        body: ['A small stream with 0.5 m³/s flow and 20 m head, at 80 % efficiency:', '1000 × 9.81 × 0.5 × 20 × 0.8 = 78,480 W ≈ 78 kW.'],
      },
      {
        heading: 'Types of hydropower',
        bullets: ['Reservoir (dam): stores water; flexible output.', 'Run-of-river: little storage; follows the river’s flow.', 'Pumped storage: stores energy by pumping water uphill.'],
        body: [],
        callout: { title: 'Trade-offs', text: 'Big dams provide flexible clean power but can affect ecosystems, fish migration and communities. Every project needs careful assessment.', tone: 'amber' },
      },
    ],
    terms: [
      { term: 'Head', def: 'The vertical height that water falls.' },
      { term: 'Penstock', def: 'The pipe carrying water to the turbine.' },
      { term: 'Run-of-river', def: 'Hydropower with little or no reservoir storage.' },
    ],
    takeaways: ['Output depends on head × flow.', 'Hydropower is highly efficient and flexible.', 'Environmental impacts must be considered carefully.'],
    related: ['storage-grid-stability', 'how-electricity-generated'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'intermediate', prompt: 'Flow = 2 m³/s, head = 10 m, efficiency = 90 %. Power in kW? (ρ = 1000, g = 9.81)', answer: 176.58, unit: 'kW', tolerance: 0.02, explanation: '1000 × 9.81 × 2 × 10 × 0.9 = 176,580 W ≈ 176.6 kW.' },
      { id: 'c2', type: 'mc', difficulty: 'beginner', prompt: 'What is “head” in hydropower?', options: ['The turbine’s top', 'The height water falls', 'The dam’s width', 'The generator speed'], answer: 1, explanation: 'Head is the vertical drop of the water. More head means more energy per litre of water.' },
    ],
  },
  {
    id: 'how-geothermal-works', pathId: 'renewables', topic: 'geothermal', minutes: 6,
    title: 'How geothermal energy works',
    intro: 'Under our feet, Earth holds vast amounts of heat. Here’s how we tap it.',
    objectives: ['Explain where geothermal heat comes from', 'Describe the three types of geothermal plants', 'Distinguish geothermal power from heat pumps'],
    sections: [
      {
        heading: 'Earth’s internal heat',
        body: ['Heat comes from Earth’s formation and from the decay of radioactive elements in rocks. Temperature rises with depth, about 25–30 °C per km on average, and much faster in volcanic areas.'],
        diagram: 'geothermal-plant',
      },
      {
        heading: 'Three plant types',
        bullets: [
          'Dry steam: uses steam straight from the ground.',
          'Flash steam: high-pressure hot water “flashes” into steam at lower pressure.',
          'Binary cycle: moderately hot water heats a second fluid with a low boiling point, which drives the turbine.',
        ],
        body: [],
      },
      {
        heading: 'Heat pumps are different',
        body: ['Ground-source heat pumps use the steady temperature a few metres underground to heat and cool buildings efficiently. They work almost anywhere, unlike high-temperature geothermal power.'],
        deeper: { title: 'Go deeper: why efficiency is lower', text: ['Heat engines are limited by the temperature difference between the hot source and the cold sink. Geothermal fluids are relatively cool (often 150–250 °C) compared to fossil boilers, so a smaller fraction of heat becomes electricity, often about 10–20 %.'] },
      },
    ],
    terms: [
      { term: 'Geothermal gradient', def: 'How quickly temperature increases with depth.' },
      { term: 'Binary cycle', def: 'A plant using a second fluid heated by geothermal water.' },
      { term: 'Heat pump', def: 'A device that moves heat from one place to another using electricity.' },
    ],
    takeaways: ['Geothermal plants run day and night.', 'High-temperature resources are found in specific regions.', 'Heat pumps make geothermal-style heating possible almost everywhere.'],
    related: ['what-is-renewable', 'energy-conversion'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'intermediate', prompt: 'Which geothermal plant type uses a second working fluid?', options: ['Dry steam', 'Flash steam', 'Binary cycle', 'Run-of-river'], answer: 2, explanation: 'Binary cycle plants pass hot geothermal water through a heat exchanger to boil a second fluid with a lower boiling point.' },
      { id: 'c2', type: 'tf', difficulty: 'beginner', prompt: 'Geothermal power plants stop at night.', answer: false, explanation: 'Earth’s heat is available around the clock, so geothermal plants can run continuously.' },
    ],
  },
  {
    id: 'how-batteries-work', pathId: 'renewables', topic: 'batteries', minutes: 7,
    title: 'How batteries store electricity',
    intro: 'Batteries store electricity as chemical energy and release it on demand.',
    objectives: ['Describe the parts of a battery', 'Explain charging and discharging', 'Understand capacity, power and depth of discharge'],
    sections: [
      {
        heading: 'Inside a battery',
        body: ['Every battery cell has two electrodes (anode and cathode), an electrolyte that lets ions move, and a separator that keeps the electrodes from touching.'],
        diagram: 'battery-cell',
      },
      {
        heading: 'Charging and discharging',
        body: [
          'When a lithium-ion battery charges, lithium ions travel through the electrolyte from the cathode to the anode, storing energy.',
          'When it discharges, ions move back and electrons flow through your device as current.',
        ],
      },
      {
        heading: 'Key battery numbers',
        bullets: [
          'Capacity (kWh): how much energy it stores.',
          'Power (kW): how fast it can deliver energy.',
          'Depth of discharge (DoD): how much of the capacity is used in practice.',
          'Round-trip efficiency: energy out ÷ energy in, often 85–95 % for lithium-ion.',
          'Cycle life: how many charge cycles before capacity fades significantly.',
        ],
        body: [],
        formula: 'Runtime (h) ≈ Usable energy (kWh) ÷ Load (kW)\nUsable energy = Capacity × Usable fraction × Efficiency',
      },
    ],
    terms: [
      { term: 'Anode / cathode', def: 'The two electrodes of a battery.' },
      { term: 'Electrolyte', def: 'The material ions move through inside the battery.' },
      { term: 'Round-trip efficiency', def: 'Share of stored energy that you get back.' },
    ],
    takeaways: ['Batteries store energy chemically.', 'Ions move inside; electrons flow outside.', 'kWh = how much; kW = how fast.'],
    related: ['storage-grid-stability', 'next-gen-batteries'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'intermediate', prompt: 'A 10 kWh battery with 90 % usable capacity powers a 0.5 kW load. Ignoring other losses, how many hours will it last?', answer: 18, unit: 'h', tolerance: 0.02, explanation: 'Usable energy = 10 × 0.9 = 9 kWh. Runtime = 9 kWh ÷ 0.5 kW = 18 hours.' },
      { id: 'c2', type: 'match', difficulty: 'intermediate', prompt: 'Match each battery term to its meaning.', pairs: [{ left: 'kWh', right: 'How much energy is stored' }, { left: 'kW', right: 'How fast energy is delivered' }, { left: 'Cycle life', right: 'Number of charge cycles' }], explanation: 'Capacity (kWh) is the size of the tank, power (kW) is the size of the tap, and cycle life describes durability.' },
    ],
  },
  {
    id: 'energy-conversion', pathId: 'renewables', topic: 'fundamentals', minutes: 6,
    title: 'Understanding energy conversion',
    intro: 'Every energy technology is a converter. Knowing where losses happen is key to using energy wisely.',
    objectives: ['Trace energy conversion chains', 'Calculate efficiency', 'Explain why heat engines lose energy'],
    sections: [
      {
        heading: 'Conversion chains',
        bullets: ['Solar PV: light → electricity', 'Wind: kinetic → mechanical → electrical', 'Coal plant: chemical → heat → mechanical → electrical', 'Electric car: electrical → chemical (battery) → electrical → motion'],
        body: [],
        diagram: 'sankey',
      },
      {
        heading: 'Efficiency',
        body: ['Efficiency is the share of input energy that becomes useful output. Each step in a chain has losses, and they multiply.'],
        formula: 'Efficiency = Useful output ÷ Input × 100 %\nChain efficiency = η₁ × η₂ × η₃ …',
        callout: { title: 'Example', text: 'A 90 % efficient charger feeding a 95 % efficient battery and a 90 % efficient motor gives 0.9 × 0.95 × 0.9 ≈ 77 % overall.' },
      },
      {
        heading: 'Why heat engines lose so much',
        body: ['Turning heat into motion is limited by thermodynamics. Thermal power plants usually lose more than half their fuel energy as waste heat, which is why direct electrical conversions (like PV and motors) are often more efficient overall.'],
      },
    ],
    terms: [
      { term: 'Efficiency', def: 'Useful energy out divided by energy in.' },
      { term: 'Waste heat', def: 'Energy lost as low-temperature heat during conversion.' },
    ],
    takeaways: ['Every conversion has losses.', 'Chain efficiency multiplies step efficiencies.', 'Thermal plants lose much energy as heat.'],
    related: ['what-is-energy', 'energy-efficiency'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'intermediate', prompt: 'A process has two steps with 80 % and 50 % efficiency. What is the overall efficiency in %?', answer: 40, unit: '%', tolerance: 0.01, explanation: '0.8 × 0.5 = 0.40, so 40 % of the input energy becomes useful output.' },
      { id: 'c2', type: 'mc', difficulty: 'beginner', prompt: 'Where does most of the lost energy in a coal power plant go?', options: ['Into light', 'Into waste heat', 'Into sound', 'Back into coal'], answer: 1, explanation: 'Most losses are waste heat released through cooling towers and exhaust gases.' },
    ],
  },
];
