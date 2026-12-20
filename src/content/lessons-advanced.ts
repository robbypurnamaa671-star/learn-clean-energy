import type { Lesson } from './types';

export const SYSTEMS_LESSONS: Lesson[] = [
  {
    id: 'electrical-grids', pathId: 'systems', topic: 'grid', minutes: 8,
    title: 'Understanding electrical grids',
    intro: 'The grid is one of the largest machines ever built, and it must balance supply and demand every second.',
    objectives: ['Describe generation, transmission and distribution', 'Explain why grids use high voltage', 'Understand frequency and balancing'],
    sections: [
      {
        heading: 'From power plant to plug',
        bullets: ['Generation: power plants and renewables produce electricity.', 'Transmission: high-voltage lines carry it long distances.', 'Distribution: lower-voltage networks deliver it to homes and businesses.'],
        body: [],
        diagram: 'grid-flow',
      },
      {
        heading: 'Why high voltage?',
        body: ['Line losses depend on current squared (P_loss = I²R). For the same power, raising voltage lowers current, cutting losses dramatically. Transformers step voltage up for transmission and down for homes.'],
        formula: 'P = V × I  →  higher V means lower I for the same P\nLoss = I² × R',
      },
      {
        heading: 'Keeping the balance',
        body: [
          'Supply must match demand at every moment. If demand exceeds supply, grid frequency (50 or 60 Hz) drops; if supply exceeds demand, it rises.',
          'Operators keep reserves ready and use forecasting, flexible plants, storage and demand response to keep frequency stable.',
        ],
        deeper: { title: 'Go deeper: inertia', text: ['Large spinning generators store kinetic energy that naturally resists sudden frequency changes. As more inverter-based solar and wind join the grid, operators use fast batteries, “grid-forming” inverters and synchronous condensers to provide similar stability.'] },
      },
    ],
    terms: [
      { term: 'Transmission', def: 'High-voltage, long-distance electricity transport.' },
      { term: 'Distribution', def: 'Lower-voltage local delivery to consumers.' },
      { term: 'Grid frequency', def: 'How many times per second AC alternates; must stay near 50 or 60 Hz.' },
    ],
    takeaways: ['Grids have generation, transmission and distribution.', 'High voltage reduces losses.', 'Supply and demand must balance continuously.'],
    related: ['storage-grid-stability', 'smart-grids-future'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'advanced', prompt: 'Why are transmission lines run at high voltage?', options: ['It is safer', 'It reduces current and therefore losses', 'It makes electricity cleaner', 'It increases frequency'], answer: 1, explanation: 'For the same power, higher voltage means lower current. Losses scale with I², so they fall sharply.' },
      { id: 'c2', type: 'tf', difficulty: 'advanced', prompt: 'If demand suddenly exceeds supply, grid frequency tends to fall.', answer: true, explanation: 'Generators slow slightly when load exceeds generation, lowering frequency. Reserves must respond quickly.' },
    ],
  },
  {
    id: 'storage-grid-stability', pathId: 'systems', topic: 'grid', minutes: 7,
    title: 'Energy storage and grid stability',
    intro: 'As solar and wind grow, storage and flexibility become the grid’s best friends.',
    objectives: ['Explain why variable renewables need flexibility', 'Describe the duck curve', 'Compare storage durations'],
    sections: [
      {
        heading: 'The duck curve',
        body: ['In sunny regions, solar floods the grid at midday, lowering demand on other plants, then fades just as evening demand rises. The resulting net-demand graph resembles a duck.'],
        diagram: 'duck-curve',
      },
      {
        heading: 'Flexibility options',
        bullets: ['Storage: batteries, pumped hydro, thermal storage.', 'Flexible generation: hydro, gas, geothermal.', 'Demand response: shifting flexible use, like EV charging, to other times.', 'Interconnection: sharing power across wider regions.'],
        body: [],
      },
      {
        heading: 'Short and long duration',
        body: ['Batteries typically cover hours. Pumped hydro can cover hours to days. Seasonal gaps may need hydrogen, long-duration storage, or a diverse mix of sources and wide grids.'],
        callout: { title: 'No single solution', text: 'Real grids combine many options. The best mix depends on local resources, demand patterns and costs.' },
      },
    ],
    terms: [
      { term: 'Duck curve', def: 'Net demand shape caused by high midday solar output.' },
      { term: 'Demand response', def: 'Adjusting consumption to help balance the grid.' },
      { term: 'Curtailment', def: 'Deliberately reducing renewable output when it cannot be used.' },
    ],
    takeaways: ['Variable renewables need flexibility.', 'Storage shifts energy from surplus to shortage.', 'Grids use a mix of storage, flexibility and interconnection.'],
    related: ['electrical-grids', 'how-batteries-work'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'advanced', prompt: 'What causes the “duck curve”?', options: ['High midday solar output', 'Night-time wind', 'Coal plant outages', 'Winter heating'], answer: 0, explanation: 'Midday solar reduces net demand, then output drops in the evening as demand peaks, creating the duck shape.' },
      { id: 'c2', type: 'tf', difficulty: 'intermediate', prompt: 'Demand response means building more power plants.', answer: false, explanation: 'Demand response shifts or reduces consumption at key times, rather than adding supply.' },
    ],
  },
  {
    id: 'solar-design', pathId: 'systems', topic: 'solar', minutes: 8,
    title: 'Solar system design fundamentals',
    intro: 'How do you estimate the size of a rooftop solar system? Here are the basic steps.',
    objectives: ['Estimate daily energy needs', 'Size a PV array with peak sun hours', 'Recognise real-world design factors'],
    sections: [
      {
        heading: 'Step 1: know your consumption',
        body: ['Check bills or add up appliances: watts × hours per day ÷ 1000 = kWh per day.'],
      },
      {
        heading: 'Step 2: size the array',
        formula: 'Array size (kW) ≈ Daily kWh ÷ (Peak sun hours × System efficiency)',
        body: ['Example: 10 kWh/day, 4.5 peak sun hours, 80 % efficiency → 10 ÷ (4.5 × 0.8) ≈ 2.8 kW. With 400 W panels that is about 7 panels.'],
      },
      {
        heading: 'Step 3: real-world factors',
        bullets: ['Roof area, orientation and tilt', 'Shading from trees and buildings', 'Seasonal variation in sunlight', 'Local regulations, export limits and tariffs', 'Whether a battery is needed'],
        body: ['These estimates are educational. Professional installers use site surveys and detailed software.'],
        callout: { title: 'Safety first', text: 'Solar systems involve high DC voltages. Installation should always be done by qualified professionals.', tone: 'amber' },
      },
    ],
    terms: [
      { term: 'Peak sun hours', def: 'Equivalent hours of 1,000 W/m² sunlight per day.' },
      { term: 'System losses', def: 'Losses from inverters, wiring, heat, and dirt (often 15–25 %).' },
    ],
    takeaways: ['Start with consumption.', 'Array kW ≈ kWh ÷ (sun hours × efficiency).', 'Site factors and regulations matter.'],
    related: ['how-solar-works', 'energy-economics'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'advanced', prompt: 'You need 12 kWh/day. Peak sun hours = 5, efficiency = 80 %. What array size in kW?', answer: 3, unit: 'kW', tolerance: 0.02, explanation: '12 ÷ (5 × 0.8) = 12 ÷ 4 = 3 kW.' },
      { id: 'c2', type: 'numeric', difficulty: 'advanced', prompt: 'How many 500 W panels are needed for a 3 kW array?', answer: 6, unit: 'panels', tolerance: 0, explanation: '3,000 W ÷ 500 W = 6 panels.' },
    ],
  },
  {
    id: 'energy-efficiency', pathId: 'systems', topic: 'efficiency', minutes: 6,
    title: 'Energy efficiency',
    intro: 'Getting the same comfort and service with less energy is one of the cheapest climate solutions.',
    objectives: ['Define energy efficiency', 'Identify big efficiency wins at home', 'Understand the rebound effect'],
    sections: [
      {
        heading: 'Same service, less energy',
        body: ['An LED bulb gives similar light to an old incandescent bulb while using roughly 75–85 % less electricity, because far less energy turns into heat.'],
      },
      {
        heading: 'Big wins',
        bullets: ['LED lighting', 'Efficient fridges and air conditioners (look for energy labels)', 'Insulation and shading', 'Heat pumps for heating and hot water', 'Efficient motors in industry'],
        body: [],
        formula: 'Savings (kWh) = (Old W − New W) × hours ÷ 1000',
      },
      {
        heading: 'The rebound effect',
        body: ['Sometimes efficiency makes energy services cheaper, so people use more of them. This “rebound” usually reduces savings somewhat but rarely cancels them entirely.'],
      },
    ],
    terms: [
      { term: 'Energy efficiency', def: 'Using less energy for the same service.' },
      { term: 'Energy conservation', def: 'Reducing energy use by changing behaviour.' },
      { term: 'Rebound effect', def: 'Extra use triggered by efficiency savings.' },
    ],
    takeaways: ['Efficiency cuts both bills and emissions.', 'Lighting, cooling, heating and insulation are major opportunities.', 'Behaviour and efficiency work together.'],
    related: ['what-is-clean-energy', 'energy-economics'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'intermediate', prompt: 'Replacing a 60 W bulb with a 9 W LED used 5 hours/day saves how many kWh per day?', answer: 0.255, unit: 'kWh', tolerance: 0.02, explanation: '(60 − 9) × 5 ÷ 1000 = 0.255 kWh per day.' },
      { id: 'c2', type: 'mc', difficulty: 'beginner', prompt: 'Why are LEDs more efficient than incandescent bulbs?', options: ['They are brighter colours', 'Less energy becomes heat', 'They use DC', 'They are smaller'], answer: 1, explanation: 'Incandescent bulbs turn most of their energy into heat. LEDs turn much more of it into light.' },
    ],
  },
  {
    id: 'emissions-lifecycle', pathId: 'systems', topic: 'sustainability', minutes: 8,
    title: 'Carbon emissions and lifecycle analysis',
    intro: 'To compare energy sources fairly, we look at emissions from cradle to grave.',
    objectives: ['Explain lifecycle assessment', 'Compare lifecycle emissions of energy sources', 'Use an emissions factor'],
    sections: [
      {
        heading: 'Cradle to grave',
        bullets: ['Raw material extraction', 'Manufacturing', 'Transport and construction', 'Operation and fuel', 'Decommissioning and recycling'],
        body: ['Lifecycle assessment (LCA) adds up emissions from every stage and divides by all the electricity produced over the system’s life.'],
      },
      {
        heading: 'How sources compare',
        body: ['Approximate median lifecycle emissions (IPCC AR5, g CO2-eq per kWh):'],
        diagram: 'lifecycle-chart',
        callout: { title: 'Ranges matter', text: 'Actual values vary by technology, location, and manufacturing electricity. Treat these as approximate comparisons, not exact numbers.', tone: 'amber' },
      },
      {
        heading: 'Emissions factors',
        body: ['A grid emissions factor estimates average CO2 per kWh of electricity from a particular grid. It changes with the generation mix.'],
        formula: 'Emissions (kg CO2) = Electricity (kWh) × Emissions factor (kg CO2/kWh)',
      },
    ],
    terms: [
      { term: 'LCA', def: 'Lifecycle assessment: total impact across all stages.' },
      { term: 'CO2-eq', def: 'Carbon dioxide equivalent: all greenhouse gases expressed as CO2.' },
      { term: 'Emissions factor', def: 'Emissions per unit of energy, e.g. kg CO2/kWh.' },
    ],
    takeaways: ['LCA covers all lifecycle stages.', 'Wind, nuclear, hydro and solar have far lower lifecycle emissions than fossil fuels.', 'Grid emissions factors vary by location and time.'],
    related: ['what-is-clean-energy', 'carbon-capture'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'advanced', prompt: 'A home uses 300 kWh/month. Grid factor = 0.5 kg CO2/kWh. Monthly emissions in kg?', answer: 150, unit: 'kg', tolerance: 0.01, explanation: '300 × 0.5 = 150 kg CO2 per month.' },
      { id: 'c2', type: 'mc', difficulty: 'intermediate', prompt: 'Which has the highest lifecycle emissions per kWh?', options: ['Wind', 'Nuclear', 'Natural gas', 'Coal'], answer: 3, explanation: 'Coal has the highest lifecycle emissions, around 820 g CO2-eq/kWh, compared with about 490 for gas and around 12 for wind and nuclear.' },
    ],
  },
  {
    id: 'distributed-energy', pathId: 'systems', topic: 'grid', minutes: 6,
    title: 'Distributed energy systems',
    intro: 'Energy is no longer only produced in big power plants. Millions of rooftops are joining in.',
    objectives: ['Define distributed energy resources', 'Explain prosumers and virtual power plants', 'Understand local network challenges'],
    sections: [
      {
        heading: 'From one-way to two-way',
        body: ['Traditional grids sent power one way: from big plants to consumers. With rooftop solar, batteries and EVs, homes can also produce and store energy. These users are called “prosumers”.'],
        diagram: 'microgrid-diagram',
      },
      {
        heading: 'Virtual power plants',
        body: ['Software can coordinate thousands of home batteries, EVs and smart appliances so they act like a single power plant, helping the grid during peaks.'],
      },
      {
        heading: 'Challenges',
        bullets: ['Voltage rise on local networks with lots of solar', 'Need for smart inverters and new rules', 'Fair tariffs for people with and without solar'],
        body: [],
      },
    ],
    terms: [
      { term: 'Prosumer', def: 'Someone who both produces and consumes energy.' },
      { term: 'Virtual power plant', def: 'Many small devices coordinated to act as one plant.' },
    ],
    takeaways: ['Energy systems are becoming two-way.', 'Coordination unlocks the value of small devices.', 'Networks and rules must adapt.'],
    related: ['smart-grids-future', 'electrical-grids'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'intermediate', prompt: 'What is a “prosumer”?', options: ['A professional consumer', 'A person who produces and consumes energy', 'A power plant operator', 'An energy trader'], answer: 1, explanation: 'A prosumer, for example a household with rooftop solar, both produces and consumes electricity.' },
      { id: 'c2', type: 'tf', difficulty: 'advanced', prompt: 'A virtual power plant is a single large building.', answer: false, explanation: 'A virtual power plant is software coordinating many distributed devices so they act together.' },
    ],
  },
  {
    id: 'energy-economics', pathId: 'systems', topic: 'economics', minutes: 8,
    title: 'Energy economics',
    intro: 'Why have solar and wind become so competitive? Let’s look at the economics.',
    objectives: ['Understand capital vs operating costs', 'Explain LCOE and payback', 'Recognise the limits of simple metrics'],
    sections: [
      {
        heading: 'Upfront vs running costs',
        body: ['Fossil plants have ongoing fuel costs. Solar and wind have high upfront (capital) costs but almost no fuel costs. Falling equipment prices have made renewables among the cheapest new sources of electricity in many regions.'],
      },
      {
        heading: 'LCOE and payback',
        body: ['Levelised cost of electricity (LCOE) spreads all lifetime costs over all lifetime energy, giving a cost per kWh. Simple payback asks how many years savings take to repay the investment.'],
        formula: 'Simple payback (years) = Installation cost ÷ Annual savings',
      },
      {
        heading: 'What simple numbers miss',
        bullets: ['Timing: energy at peak times is worth more.', 'System costs: storage, grids and backup.', 'Financing costs and interest rates.', 'Health and climate costs not reflected in prices.'],
        body: [],
        callout: { title: 'Estimates are not guarantees', text: 'Tariffs, policies and equipment performance vary. Financial decisions should be based on local quotes and professional advice.', tone: 'amber' },
      },
    ],
    terms: [
      { term: 'CAPEX', def: 'Capital expenditure: upfront investment.' },
      { term: 'OPEX', def: 'Operating expenditure: ongoing costs.' },
      { term: 'LCOE', def: 'Average lifetime cost per unit of electricity.' },
    ],
    takeaways: ['Renewables trade fuel costs for upfront costs.', 'LCOE and payback are useful but simplified.', 'System and external costs matter too.'],
    related: ['solar-design', 'why-energy-matters'],
    check: [
      { id: 'c1', type: 'numeric', difficulty: 'advanced', prompt: 'A system costs 6,000 and saves 750 per year. Simple payback in years?', answer: 8, unit: 'years', tolerance: 0.01, explanation: '6,000 ÷ 750 = 8 years.' },
      { id: 'c2', type: 'mc', difficulty: 'advanced', prompt: 'Which statement about LCOE is true?', options: ['It includes all grid integration costs', 'It spreads lifetime costs over lifetime energy', 'It only counts fuel', 'It guarantees profit'], answer: 1, explanation: 'LCOE divides lifetime costs by lifetime energy. It usually excludes wider system costs like storage and grids.' },
    ],
  },
];

export const FUTURE_LESSONS: Lesson[] = [
  {
    id: 'green-hydrogen', pathId: 'future', topic: 'future', minutes: 7,
    title: 'Green hydrogen',
    intro: 'Hydrogen could help clean up industries that are hard to electrify, if it is produced cleanly.',
    objectives: ['Explain electrolysis', 'Distinguish hydrogen “colours”', 'Identify where hydrogen makes most sense'],
    sections: [
      {
        heading: 'Making hydrogen',
        body: ['Electrolysis uses electricity to split water (H₂O) into hydrogen and oxygen. If the electricity is renewable, the hydrogen is called “green”.'],
        formula: '2 H₂O + electricity → 2 H₂ + O₂',
        diagram: 'electrolysis',
      },
      {
        heading: 'Hydrogen colours',
        bullets: ['Grey: from natural gas, releasing CO2 (most hydrogen today).', 'Blue: from natural gas with carbon capture.', 'Green: from water using renewable electricity.'],
        body: [],
      },
      {
        heading: 'Best uses',
        body: ['Because converting electricity to hydrogen and back loses a lot of energy, direct electrification (EVs, heat pumps) is usually more efficient. Hydrogen is most promising for steel making, fertilisers, some shipping and aviation fuels, and long-duration storage.'],
        callout: { title: 'Realistic view', text: 'Green hydrogen is still expensive and small-scale today. Its role depends on cost reductions and clean electricity supply.', tone: 'amber' },
      },
    ],
    terms: [
      { term: 'Electrolysis', def: 'Splitting water into hydrogen and oxygen with electricity.' },
      { term: 'Fuel cell', def: 'Device that combines hydrogen and oxygen to make electricity.' },
    ],
    takeaways: ['Green hydrogen is made with renewable electricity.', 'Most hydrogen today is grey.', 'Hydrogen suits hard-to-electrify sectors best.'],
    related: ['next-gen-batteries', 'carbon-capture'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'intermediate', prompt: 'What makes hydrogen “green”?', options: ['It is coloured green', 'It is made with renewable electricity', 'It comes from plants', 'It is stored underground'], answer: 1, explanation: 'Green hydrogen is produced by electrolysis powered by renewable electricity, so production emits very little CO2.' },
      { id: 'c2', type: 'tf', difficulty: 'advanced', prompt: 'For cars, using electricity directly in a battery EV is usually more efficient than converting it to hydrogen first.', answer: true, explanation: 'Each conversion step (electrolysis, compression, fuel cell) loses energy, so battery EVs typically use far less electricity per km.' },
    ],
  },
  {
    id: 'next-gen-batteries', pathId: 'future', topic: 'batteries', minutes: 6,
    title: 'Next-generation batteries',
    intro: 'Battery research is racing toward cheaper, safer, longer-lasting storage.',
    objectives: ['Name emerging battery chemistries', 'Understand trade-offs between them', 'Explain the importance of recycling'],
    sections: [
      {
        heading: 'Beyond today’s lithium-ion',
        bullets: ['LFP (lithium iron phosphate): no cobalt or nickel, long life, very common now.', 'Sodium-ion: uses abundant sodium; lower energy density.', 'Solid-state: solid electrolyte; potentially safer and denser, still in development.', 'Flow batteries: liquid electrolytes in tanks; suited to long-duration grid storage.'],
        body: [],
      },
      {
        heading: 'Trade-offs',
        body: ['No battery is best at everything. Engineers balance energy density, cost, safety, lifespan, charging speed and material availability.'],
      },
      {
        heading: 'Recycling and second life',
        body: ['Old EV batteries can be reused for stationary storage, then recycled to recover lithium, nickel, cobalt and copper. Recycling reduces mining needs and waste.'],
      },
    ],
    terms: [
      { term: 'Energy density', def: 'Energy stored per kg or per litre.' },
      { term: 'Flow battery', def: 'Battery storing energy in liquid electrolytes in tanks.' },
    ],
    takeaways: ['Multiple chemistries are emerging.', 'Each has trade-offs.', 'Recycling is key for sustainability.'],
    related: ['how-batteries-work', 'sustainable-transport'],
    check: [
      { id: 'c1', type: 'match', difficulty: 'advanced', prompt: 'Match each battery type to its key feature.', pairs: [{ left: 'Sodium-ion', right: 'Abundant raw material' }, { left: 'Solid-state', right: 'Solid electrolyte' }, { left: 'Flow battery', right: 'Liquid electrolyte in tanks' }], explanation: 'Sodium is abundant, solid-state batteries use solid electrolytes, and flow batteries store energy in tanks of liquid electrolyte.' },
      { id: 'c2', type: 'tf', difficulty: 'intermediate', prompt: 'Used EV batteries can sometimes be reused for home or grid storage.', answer: true, explanation: 'Batteries that no longer meet vehicle needs often still have useful capacity for less demanding stationary uses.' },
    ],
  },
  {
    id: 'smart-grids-future', pathId: 'future', topic: 'grid', minutes: 6,
    title: 'Smart grids',
    intro: 'Tomorrow’s grid will be digital, flexible and full of connected devices.',
    objectives: ['Describe smart grid features', 'Explain time-of-use pricing', 'Discuss privacy and security'],
    sections: [
      {
        heading: 'A grid that thinks',
        body: ['Smart grids use sensors, smart meters and software to monitor and control energy flows in real time.'],
        diagram: 'grid-flow',
      },
      {
        heading: 'Flexible demand',
        body: ['Time-of-use tariffs make electricity cheaper when it is plentiful. Smart devices, like EV chargers and water heaters, can automatically shift their use to those times.'],
      },
      {
        heading: 'Challenges',
        bullets: ['Cybersecurity', 'Data privacy', 'Fair access for all households', 'Upgrade costs'],
        body: [],
      },
    ],
    terms: [
      { term: 'Time-of-use tariff', def: 'Electricity price that varies by time of day.' },
      { term: 'Vehicle-to-grid (V2G)', def: 'EVs sending power back to the grid.' },
    ],
    takeaways: ['Smart grids enable flexible, efficient systems.', 'Price signals help shift demand.', 'Security and privacy are essential.'],
    related: ['distributed-energy', 'electrical-grids'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'intermediate', prompt: 'What does a time-of-use tariff encourage?', options: ['Using more energy at peak times', 'Shifting usage to cheaper times', 'Disconnecting from the grid', 'Buying more appliances'], answer: 1, explanation: 'Lower prices at off-peak times reward shifting flexible use, which helps balance the grid.' },
      { id: 'c2', type: 'tf', difficulty: 'beginner', prompt: 'Smart grids raise no privacy questions.', answer: false, explanation: 'Detailed consumption data can reveal household routines, so privacy protection is important.' },
    ],
  },
  {
    id: 'carbon-capture', pathId: 'future', topic: 'future', minutes: 6,
    title: 'Carbon capture technologies',
    intro: 'Can we catch CO2 before it reaches the air, or even pull it back out?',
    objectives: ['Explain carbon capture and storage', 'Distinguish point-source capture from direct air capture', 'Evaluate its role realistically'],
    sections: [
      {
        heading: 'Capture, transport, store',
        body: ['Carbon capture and storage (CCS) separates CO2 from exhaust gases at power plants or factories, compresses it, and stores it deep underground in suitable rock formations.'],
      },
      {
        heading: 'Direct air capture',
        body: ['Direct air capture (DAC) removes CO2 from ordinary air. Because CO2 is very dilute in air (about 0.04 %), this takes a lot of energy and is currently expensive.'],
      },
      {
        heading: 'A realistic role',
        body: ['Carbon capture may help in industries like cement where emissions are hard to avoid. It is not a substitute for cutting emissions, and deployment so far is small compared with global emissions.'],
        callout: { title: 'Nature helps too', text: 'Forests, soils and wetlands absorb CO2 naturally, but protecting them is different from engineered capture.', tone: 'sky' },
      },
    ],
    terms: [
      { term: 'CCS', def: 'Carbon capture and storage.' },
      { term: 'DAC', def: 'Direct air capture of CO2.' },
    ],
    takeaways: ['CCS captures CO2 at the source.', 'DAC pulls CO2 from air but is energy-intensive.', 'Capture complements, not replaces, emission cuts.'],
    related: ['emissions-lifecycle', 'green-hydrogen'],
    check: [
      { id: 'c1', type: 'tf', difficulty: 'intermediate', prompt: 'Direct air capture is cheap because CO2 is highly concentrated in air.', answer: false, explanation: 'CO2 is only about 0.04 % of air, so capturing it takes much energy and is currently expensive.' },
      { id: 'c2', type: 'mc', difficulty: 'advanced', prompt: 'Where is carbon capture considered most useful?', options: ['Replacing solar panels', 'Hard-to-abate industries like cement', 'Household lighting', 'Electric cars'], answer: 1, explanation: 'Cement and some industrial processes release CO2 from chemistry, not just fuel, making capture one of few options.' },
    ],
  },
  {
    id: 'sustainable-transport', pathId: 'future', topic: 'transport', minutes: 7,
    title: 'Sustainable transportation',
    intro: 'Transport is a major energy user. Here’s how it’s changing.',
    objectives: ['Compare EV and combustion efficiency', 'Explain the avoid–shift–improve approach', 'Understand EV lifecycle emissions'],
    sections: [
      {
        heading: 'Avoid, shift, improve',
        bullets: ['Avoid: reduce unnecessary trips through good city planning.', 'Shift: walk, cycle, or use public transport.', 'Improve: make vehicles cleaner and more efficient.'],
        body: [],
      },
      {
        heading: 'Why EVs use less energy',
        body: ['Electric motors convert most of their energy into motion (about 85–90 %), while combustion engines lose most of theirs as heat. EVs also recover energy when braking.'],
      },
      {
        heading: 'Lifecycle view',
        body: ['Building an EV battery creates emissions, so a new EV starts with a higher manufacturing footprint. Over its life, lifecycle studies generally find EVs produce lower total emissions in most countries, and the advantage grows as grids get cleaner.'],
        callout: { title: 'Context matters', text: 'The size of the benefit depends on the grid mix, vehicle size, and how long the car is used.', tone: 'amber' },
      },
    ],
    terms: [
      { term: 'Regenerative braking', def: 'Recovering energy when slowing down.' },
      { term: 'Modal shift', def: 'Moving trips to cleaner modes like rail or cycling.' },
    ],
    takeaways: ['Planning and public transport cut energy demand.', 'EVs are much more energy-efficient.', 'EV benefits grow with cleaner grids.'],
    related: ['next-gen-batteries', 'green-hydrogen'],
    check: [
      { id: 'c1', type: 'mc', difficulty: 'intermediate', prompt: 'Which is NOT part of “avoid–shift–improve”?', options: ['Avoid unnecessary trips', 'Shift to public transport', 'Improve vehicle efficiency', 'Increase fuel subsidies'], answer: 3, explanation: 'Avoid–shift–improve focuses on reducing trips, using cleaner modes, and improving vehicles. Fuel subsidies are not part of it.' },
      { id: 'c2', type: 'tf', difficulty: 'intermediate', prompt: 'EV benefits grow as the electricity grid becomes cleaner.', answer: true, explanation: 'EV emissions while driving depend on how the electricity is generated, so cleaner grids mean cleaner driving.' },
    ],
  },
  {
    id: 'emerging-renewables', pathId: 'future', topic: 'future', minutes: 6,
    title: 'Emerging renewable technologies',
    intro: 'From floating turbines to deep geothermal, new technologies are expanding clean energy’s reach.',
    objectives: ['Identify emerging clean technologies', 'Understand technology readiness', 'Think critically about hype'],
    sections: [
      {
        heading: 'Promising technologies',
        bullets: [
          'Floating offshore wind for deep waters.',
          'Perovskite and tandem solar cells.',
          'Enhanced geothermal systems that create reservoirs in hot dry rock.',
          'Agrivoltaics: farming under solar panels.',
          'Wave and tidal stream energy.',
          'Nuclear fusion research (not yet producing grid power).',
        ],
        body: [],
      },
      {
        heading: 'Technology readiness',
        body: ['Engineers use Technology Readiness Levels (TRL 1–9) to describe maturity, from basic research to proven commercial use. Many exciting technologies take decades to scale.'],
      },
      {
        heading: 'Spotting hype',
        bullets: ['Is it proven outside the lab?', 'What does it cost per kWh compared to existing options?', 'Who has independently tested it?', 'What are its material and land needs?'],
        body: [],
      },
    ],
    terms: [
      { term: 'TRL', def: 'Technology Readiness Level, a 1–9 maturity scale.' },
      { term: 'Enhanced geothermal', def: 'Creating geothermal reservoirs by fracturing hot rock.' },
    ],
    takeaways: ['Many new clean technologies are emerging.', 'Maturity and cost matter.', 'Ask critical questions about bold claims.'],
    related: ['green-hydrogen', 'how-geothermal-works'],
    check: [
      { id: 'c1', type: 'tf', difficulty: 'beginner', prompt: 'Nuclear fusion already supplies electricity to grids today.', answer: false, explanation: 'Fusion is still in research and demonstration. Today’s nuclear plants all use fission.' },
      { id: 'c2', type: 'mc', difficulty: 'intermediate', prompt: 'What does TRL 9 mean?', options: ['Basic idea', 'Lab prototype', 'Proven in commercial operation', 'Cancelled'], answer: 2, explanation: 'TRL 9 means a technology has been proven in real-world commercial operation.' },
    ],
  },
];
