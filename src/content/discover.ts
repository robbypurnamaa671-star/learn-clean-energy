import type { Career, EnvTopic, Fact, SmallAction } from './types';

/** Date the bundled time-sensitive content was last reviewed. Shown in the app. */
export const CONTENT_REVIEWED = 'December 2025';

export const FACTS: Fact[] = [
  // History & milestones
  { id: 'h1', kind: 'history', year: '1831', title: 'Faraday discovers induction', text: 'Michael Faraday showed that moving a magnet near a coil creates electric current, the principle behind almost every generator today.' },
  { id: 'h2', kind: 'history', year: '1839', title: 'The photovoltaic effect', text: 'French physicist Edmond Becquerel, aged 19, observed that light could produce an electric current in certain materials.' },
  { id: 'h3', kind: 'history', year: '1882', title: 'Early public power stations', text: 'Thomas Edison’s Pearl Street Station in New York began supplying electricity, and one of the first hydroelectric plants opened in Appleton, Wisconsin.' },
  { id: 'h4', kind: 'history', year: '1887–88', title: 'First electricity-generating wind turbines', text: 'James Blyth in Scotland and Charles Brush in the USA built some of the first wind turbines to generate electricity.' },
  { id: 'h5', kind: 'history', year: '1904', title: 'First geothermal electricity', text: 'At Larderello, Italy, geothermal steam was used to light bulbs, leading to the first commercial geothermal plant in 1911.' },
  { id: 'h6', kind: 'milestone', year: '1954', title: 'The modern solar cell', text: 'Bell Labs demonstrated the first practical silicon solar cell, with about 6 % efficiency.' },
  { id: 'h7', kind: 'milestone', year: '1954', title: 'Nuclear power joins the grid', text: 'The Obninsk plant in the USSR became the first nuclear power plant to supply electricity to a public grid.' },
  { id: 'h8', kind: 'milestone', year: '1958', title: 'Solar goes to space', text: 'Vanguard 1 was the first satellite powered by solar cells. It is still in orbit today.' },
  { id: 'h9', kind: 'milestone', year: '1966', title: 'La Rance tidal barrage', text: 'France opened the La Rance tidal power station, which still operates today.' },
  { id: 'h10', kind: 'milestone', year: '1991', title: 'First offshore wind farm', text: 'Vindeby in Denmark became the world’s first offshore wind farm, with 11 small turbines.' },
  { id: 'h11', kind: 'milestone', year: '1991', title: 'Lithium-ion goes commercial', text: 'Sony launched the first commercial lithium-ion battery, building on work later recognised with the 2019 Nobel Prize in Chemistry.' },
  { id: 'h12', kind: 'milestone', year: '2015', title: 'The Paris Agreement', text: 'Nearly every country agreed to limit global warming to well below 2 °C, pursuing efforts toward 1.5 °C.' },
  { id: 'h13', kind: 'milestone', year: '2024', title: 'UK closes its last coal plant', text: 'Ratcliffe-on-Soar closed in September 2024, ending coal power in the country that started the coal-powered Industrial Revolution.' },
  // Innovations
  { id: 'i1', kind: 'innovation', title: 'Bifacial solar panels', text: 'Panels that collect light on both sides can capture sunlight reflected from the ground, increasing output.' },
  { id: 'i2', kind: 'innovation', title: 'Floating offshore wind', text: 'Turbines on floating platforms anchored to the seabed can reach deep waters where fixed foundations are impractical.' },
  { id: 'i3', kind: 'innovation', title: 'Agrivoltaics', text: 'Combining solar panels with crops or grazing can reduce land competition, and partial shade can even help some crops in hot climates.' },
  { id: 'i4', kind: 'innovation', title: 'Sand batteries', text: 'Some pilot projects store surplus electricity as heat in large silos of sand for district heating.' },
  { id: 'i5', kind: 'innovation', title: 'Grid-forming inverters', text: 'Advanced inverters can help stabilise grid voltage and frequency, a role traditionally played by spinning generators.' },
  // Facts
  { id: 'f1', kind: 'fact', title: 'The Sun’s gift', text: 'The sunlight reaching Earth’s surface in about an hour and a half carries roughly as much energy as humanity uses in a year.' },
  { id: 'f2', kind: 'fact', title: 'Wind’s cube rule', text: 'Double the wind speed and the power in the wind increases about eight times.' },
  { id: 'f3', kind: 'fact', title: 'LED savings', text: 'LED bulbs use roughly 75–85 % less electricity than old incandescent bulbs and can last many times longer.' },
  { id: 'f4', kind: 'fact', title: 'Motors vs engines', text: 'Electric motors convert most of their energy into motion, while petrol engines lose most of theirs as heat.' },
  { id: 'f5', kind: 'fact', title: 'Solar in the cold', text: 'Solar panels actually work slightly more efficiently in cool temperatures. They need light, not heat.' },
  { id: 'f6', kind: 'fact', title: 'Heat pump magic', text: 'A heat pump can deliver three or four units of heat for each unit of electricity, because it moves heat instead of creating it.' },
  { id: 'f7', kind: 'fact', title: 'Hidden standby', text: 'Devices on standby draw small amounts of power all day. Across a home, this can add up to a noticeable share of the bill.' },
  { id: 'f8', kind: 'fact', title: 'Earth’s inner heat', text: 'Temperature rises by about 25–30 °C for every kilometre you go down into Earth’s crust, on average.' },
  // Time-sensitive facts
  { id: 'ts1', kind: 'transition', title: 'Renewables in global electricity', text: 'Renewable sources (including hydro) supplied roughly 30 % of global electricity in 2023, according to energy think tanks and agencies such as Ember and the IEA.', timeSensitive: true, reviewed: 'December 2025' },
  { id: 'ts2', kind: 'transition', title: 'Solar’s rapid growth', text: 'Solar PV has been the fastest-growing source of new electricity capacity worldwide in recent years, driven by large falls in module prices since 2010.', timeSensitive: true, reviewed: 'December 2025' },
  { id: 'ts3', kind: 'transition', title: 'Electric car sales', text: 'Electric cars made up around one in five new cars sold worldwide in 2023 (IEA Global EV Outlook), with China the largest market.', timeSensitive: true, reviewed: 'December 2025' },
  { id: 'ts4', kind: 'transition', title: 'Energy access', text: 'Around 750 million people still lacked access to electricity in the early 2020s, most of them in sub-Saharan Africa (IEA/World Bank tracking reports).', timeSensitive: true, reviewed: 'December 2025' },
  // Concepts
  { id: 'c1', kind: 'concept', title: 'Energy transition', text: 'The energy transition is the shift from fossil fuels to low-carbon energy. It involves technology, infrastructure, policy, finance and people.' },
  { id: 'c2', kind: 'concept', title: 'Just transition', text: 'A just transition aims to ensure workers and communities that depend on fossil fuels are supported as economies change.' },
  { id: 'c3', kind: 'concept', title: 'Electrify everything', text: 'Many clean energy plans focus on electrifying transport, heating and industry, and then supplying that electricity from clean sources.' },
  { id: 'c4', kind: 'concept', title: 'Efficiency first', text: 'Reducing wasted energy is often the cheapest step, making every other part of the transition easier.' },
];

export const INSPIRATIONS: string[] = [
  'Every big change starts with understanding. You are already part of the energy transition.',
  'Curiosity is renewable. Learn one new thing today.',
  'Small actions, repeated by many people, add up to real change.',
  'The best time to understand energy was yesterday. The next best time is now.',
  'Engineers, teachers, artists and entrepreneurs all have roles in a clean energy future.',
  'Ask questions. Science grows from curiosity.',
  'Clean energy is not just technology. It is people choosing a better future.',
  'You do not need to know everything. You just need to keep learning.',
  'Sunlight, wind and water have powered life on Earth for billions of years.',
  'Saving energy is the quietest way to make a difference.',
];

export const ENV_TOPICS: EnvTopic[] = [
  {
    id: 'climate', title: 'Climate change fundamentals', icon: 'Thermometer', summary: 'How extra greenhouse gases warm the planet.',
    body: [
      'Earth’s atmosphere naturally traps some heat, keeping the planet warm enough for life. This is the greenhouse effect.',
      'Since the Industrial Revolution, burning fossil fuels and clearing forests has added large amounts of CO2 and other greenhouse gases, strengthening this effect. Global average temperatures have risen by more than 1 °C compared with pre-industrial times.',
    ],
    points: ['More frequent and intense heatwaves', 'Changes in rainfall and droughts', 'Sea level rise', 'Impacts on ecosystems and food systems'],
    nuance: 'Climate science is built on many independent lines of evidence. Local weather on any single day is not the same as long-term climate trends.',
  },
  {
    id: 'ghg', title: 'Greenhouse gas emissions', icon: 'Factory', summary: 'Where emissions come from.',
    body: ['The main greenhouse gases are carbon dioxide (CO2), methane (CH4), nitrous oxide (N2O) and fluorinated gases. Energy use, including electricity, heat, transport and industry, is the largest source of emissions globally.'],
    points: ['Electricity and heat production', 'Transport', 'Industry and buildings', 'Agriculture and land use'],
  },
  {
    id: 'air', title: 'Air pollution', icon: 'CloudFog', summary: 'Health impacts of burning fuels.',
    body: ['Burning coal, oil, gas and biomass releases fine particles and gases that harm lungs and hearts. Air pollution, outdoor and indoor, is a leading environmental health risk worldwide.'],
    points: ['Fine particles (PM2.5)', 'Nitrogen oxides from vehicles', 'Sulfur dioxide from coal', 'Indoor smoke from cooking with solid fuels'],
    nuance: 'Clean energy can improve health quickly in the places where pollution is reduced, in addition to climate benefits.',
  },
  {
    id: 'fossil', title: 'Fossil fuel impacts', icon: 'Pickaxe', summary: 'From extraction to combustion.',
    body: ['Fossil fuels have powered huge economic growth, but they also bring impacts at every stage: mining and drilling, transport and spills, combustion emissions and waste.'],
    points: ['CO2 and methane emissions', 'Land disturbance from mining', 'Oil spills', 'Water use and contamination risks'],
  },
  {
    id: 'renewables', title: 'Renewable energy benefits', icon: 'Sun', summary: 'Why renewables matter, and their trade-offs.',
    body: ['Renewables produce electricity with very low lifecycle emissions and no fuel costs. They also reduce air pollution and dependence on imported fuels.'],
    points: ['Low lifecycle emissions', 'No fuel price shocks', 'Local jobs', 'Cleaner air'],
    nuance: 'Different technologies have different lifecycle impacts, including mining for materials, land use, manufacturing, installation, operation and disposal. No energy source is impact-free.',
  },
  {
    id: 'efficiency', title: 'Energy efficiency', icon: 'Gauge', summary: 'The “first fuel”.',
    body: ['Using less energy for the same service is usually the cheapest way to cut emissions and bills. Efficient appliances, buildings and vehicles reduce demand on the entire energy system.'],
    points: ['Efficient lighting and appliances', 'Insulation and shading', 'Heat pumps', 'Efficient industrial motors'],
  },
  {
    id: 'transport', title: 'Sustainable transportation', icon: 'Bus', summary: 'Moving people and goods cleanly.',
    body: ['Walking, cycling and public transport use far less energy per person than private cars. Electric vehicles are more efficient than combustion vehicles, and their benefits grow as electricity becomes cleaner.'],
    points: ['Walking and cycling', 'Public transport', 'Electric vehicles', 'Compact city planning'],
  },
  {
    id: 'consumption', title: 'Responsible electricity use', icon: 'Plug', summary: 'Using electricity thoughtfully.',
    body: ['Understanding what uses the most electricity at home helps you make smart choices. Heating, cooling, water heating and large appliances usually dominate.'],
    points: ['Know your biggest loads', 'Avoid unnecessary standby', 'Use timers and smart settings', 'Shift flexible use to off-peak times where tariffs reward it'],
  },
  {
    id: 'circular', title: 'Circular economy', icon: 'Recycle', summary: 'Keeping materials in use.',
    body: ['A circular economy designs out waste by reusing, repairing, remanufacturing and recycling products. For clean energy, this includes recycling solar panels, batteries and turbine blades.'],
    points: ['Design for repair', 'Second-life batteries', 'Material recovery', 'Reducing single-use products'],
  },
  {
    id: 'sdg', title: 'Sustainable development', icon: 'Globe', summary: 'Energy and global goals.',
    body: ['The UN Sustainable Development Goals include SDG 7: ensure access to affordable, reliable, sustainable and modern energy for all. Clean energy connects to health, education, jobs, equality and climate action.'],
    points: ['Energy access for all', 'Affordable clean energy', 'Improving efficiency', 'International cooperation'],
  },
];

export const SMALL_ACTIONS: SmallAction[] = [
  { id: 'a1', title: 'Switch off unused appliances', text: 'Turn off lights, fans, TVs and chargers when nobody is using them.', impact: 'Reduces wasted standby and idle consumption.', icon: 'Power' },
  { id: 'a2', title: 'Use LED lighting', text: 'Replace old incandescent or halogen bulbs with LEDs.', impact: 'LEDs use roughly 75–85 % less electricity for similar light.', icon: 'Lightbulb' },
  { id: 'a3', title: 'Avoid unnecessary use', text: 'Set air conditioning a few degrees warmer, and use fans where they are enough.', impact: 'Cooling and heating are often the largest home loads.', icon: 'Fan' },
  { id: 'a4', title: 'Choose efficient appliances', text: 'Check energy labels when buying fridges, air conditioners and washing machines.', impact: 'Efficient models can use far less electricity over their lifetimes.', icon: 'BadgeCheck' },
  { id: 'a5', title: 'Improve natural ventilation', text: 'Open windows at cooler times, use curtains or shading to block midday sun.', impact: 'Reduces the need for mechanical cooling.', icon: 'Wind' },
  { id: 'a6', title: 'Use public transport', text: 'Take the bus or train, walk or cycle for short trips.', impact: 'Uses much less energy per person than driving alone.', icon: 'Bus' },
  { id: 'a7', title: 'Explore rooftop solar', text: 'If you own a suitable roof, learn about local rules and get professional quotes.', impact: 'Can generate clean electricity on site, where suitable.', icon: 'Sun' },
  { id: 'a8', title: 'Wash with cold water', text: 'Most laundry gets clean in cold or warm water.', impact: 'Water heating uses much of a washing machine’s energy.', icon: 'Droplets' },
  { id: 'a9', title: 'Unplug fully charged devices', text: 'Remove chargers once devices are full.', impact: 'Small savings, good habit.', icon: 'PlugZap' },
];

export const CAREERS: Career[] = [
  {
    id: 're-engineer', name: 'Renewable Energy Engineer', icon: 'Cog',
    description: 'Designs and improves renewable energy systems such as solar farms, wind projects and storage.',
    responsibilities: ['Model energy output and system performance', 'Design layouts and electrical systems', 'Assess sites and technical feasibility', 'Support construction and commissioning'],
    knowledge: ['Electrical and mechanical principles', 'Renewable resource assessment', 'Grid connection basics', 'Safety standards'],
    skills: ['Engineering calculations', 'CAD and simulation software', 'Data analysis (spreadsheets, Python)', 'Technical writing'],
    education: ['Bachelor’s degree in electrical, mechanical, energy or environmental engineering', 'Specialised master’s programmes in renewable energy (optional)'],
    opportunities: ['Project developers', 'Engineering consultancies', 'Utilities', 'Manufacturers', 'Research institutes'],
    firstSteps: ['Strengthen maths and physics', 'Complete this app’s Renewable Technologies path', 'Try a free spreadsheet-based solar estimate', 'Join a school or university engineering club'],
  },
  {
    id: 'pv-tech', name: 'Solar PV Technician', icon: 'Sun',
    description: 'Installs, inspects and maintains solar panel systems on homes, businesses and solar farms.',
    responsibilities: ['Install panels, inverters and wiring', 'Test and commission systems', 'Diagnose faults', 'Follow electrical and working-at-height safety rules'],
    knowledge: ['DC and AC electricity basics', 'Solar system components', 'Local electrical codes'],
    skills: ['Practical electrical skills', 'Use of testing instruments', 'Safe working at height', 'Customer communication'],
    education: ['Vocational or technical training', 'Electrical apprenticeships', 'Recognised solar installation certifications where available'],
    opportunities: ['Solar installers', 'Maintenance companies', 'Self-employment (after qualification)'],
    firstSteps: ['Learn basic electrical safety', 'Study how solar panels work', 'Look for local vocational courses', 'Ask installers about apprenticeships'],
  },
  {
    id: 'wind-tech', name: 'Wind Turbine Technician', icon: 'Wind',
    description: 'Keeps wind turbines running safely and efficiently.',
    responsibilities: ['Inspect and maintain turbines', 'Repair mechanical, electrical and hydraulic systems', 'Climb towers using safety equipment', 'Record maintenance data'],
    knowledge: ['Mechanical and electrical systems', 'Hydraulics', 'Health and safety rules'],
    skills: ['Troubleshooting', 'Working at height', 'Teamwork', 'Physical fitness'],
    education: ['Technical college programmes', 'Apprenticeships', 'Industry safety training (for example, GWO-standard courses)'],
    opportunities: ['Onshore and offshore wind operators', 'Turbine manufacturers', 'Service companies'],
    firstSteps: ['Build mechanical and electrical basics', 'Learn how wind turbines work in this app', 'Research local technical programmes'],
  },
  {
    id: 'electrical-eng', name: 'Electrical Engineer', icon: 'Zap',
    description: 'Designs power systems, grids, electronics and controls that make clean energy work.',
    responsibilities: ['Design electrical networks', 'Plan grid connections', 'Develop power electronics and protection systems', 'Analyse system stability'],
    knowledge: ['Circuit theory', 'Power systems', 'Power electronics', 'Control systems'],
    skills: ['Mathematics', 'Simulation tools', 'Problem solving', 'Programming'],
    education: ['Bachelor’s degree in electrical or electronic engineering'],
    opportunities: ['Utilities and grid operators', 'Manufacturers', 'Consultancies', 'EV and battery companies'],
    firstSteps: ['Focus on physics and maths', 'Experiment with simple circuits', 'Complete the Energy Systems learning path'],
  },
  {
    id: 'auditor', name: 'Energy Auditor', icon: 'ClipboardCheck',
    description: 'Finds ways for homes, buildings and factories to save energy.',
    responsibilities: ['Inspect buildings and equipment', 'Measure energy use', 'Recommend efficiency improvements', 'Estimate savings'],
    knowledge: ['Building energy systems', 'Lighting, heating and cooling', 'Energy calculations'],
    skills: ['Data analysis', 'Report writing', 'Attention to detail', 'Communication'],
    education: ['Engineering, building services or environmental science backgrounds', 'Professional energy auditing certifications in some countries'],
    opportunities: ['Consultancies', 'Utilities', 'Government programmes', 'Facility management'],
    firstSteps: ['Use this app’s Home Energy Simulator on your home', 'Learn about appliance energy labels', 'Practice spreadsheet skills'],
  },
  {
    id: 'battery-researcher', name: 'Battery Researcher', icon: 'FlaskConical',
    description: 'Develops new battery materials and technologies.',
    responsibilities: ['Design and test new materials', 'Analyse battery performance', 'Publish findings', 'Collaborate with industry'],
    knowledge: ['Chemistry and materials science', 'Electrochemistry', 'Lab safety'],
    skills: ['Laboratory techniques', 'Data analysis', 'Scientific writing', 'Critical thinking'],
    education: ['Degree in chemistry, materials science, physics or chemical engineering', 'Research roles often require a master’s or PhD'],
    opportunities: ['Universities', 'National labs', 'Battery manufacturers', 'Start-ups'],
    firstSteps: ['Study chemistry seriously', 'Read about how batteries work', 'Look for science fairs or research internships'],
  },
  {
    id: 'sust-analyst', name: 'Sustainability Analyst', icon: 'BarChart3',
    description: 'Measures and improves the environmental performance of organisations.',
    responsibilities: ['Calculate carbon footprints', 'Track sustainability goals', 'Prepare reports', 'Recommend improvements'],
    knowledge: ['Greenhouse gas accounting', 'Environmental regulations', 'Lifecycle thinking'],
    skills: ['Spreadsheets and data visualisation', 'Communication', 'Research'],
    education: ['Degrees in environmental science, business, engineering or economics', 'Short courses on carbon accounting'],
    opportunities: ['Companies', 'Consultancies', 'NGOs', 'Public sector'],
    firstSteps: ['Use the Carbon Emissions Estimator', 'Learn about lifecycle analysis', 'Practice data skills'],
  },
  {
    id: 'env-engineer', name: 'Environmental Engineer', icon: 'Leaf',
    description: 'Protects the environment through engineering solutions.',
    responsibilities: ['Assess environmental impacts', 'Design pollution control systems', 'Support permitting and compliance', 'Plan waste and water management'],
    knowledge: ['Environmental science', 'Chemistry and biology', 'Regulations'],
    skills: ['Technical analysis', 'Fieldwork', 'Report writing'],
    education: ['Degree in environmental, civil or chemical engineering'],
    opportunities: ['Consultancies', 'Government agencies', 'Industry', 'Energy developers'],
    firstSteps: ['Explore the Environmental Impact Center', 'Study chemistry and biology', 'Volunteer in local environmental projects'],
  },
  {
    id: 'project-manager', name: 'Energy Project Manager', icon: 'CalendarCheck',
    description: 'Leads clean energy projects from planning to completion.',
    responsibilities: ['Coordinate teams and contractors', 'Manage budgets and schedules', 'Handle permits and stakeholders', 'Manage risks'],
    knowledge: ['Project management methods', 'Energy technology basics', 'Contracts and finance basics'],
    skills: ['Leadership', 'Communication', 'Planning', 'Problem solving'],
    education: ['Degrees in engineering, business or related fields', 'Project management certifications'],
    opportunities: ['Developers', 'Utilities', 'Construction companies', 'NGOs'],
    firstSteps: ['Organise a school or community project', 'Learn the basics of energy economics', 'Practise planning tools'],
  },
  {
    id: 'entrepreneur', name: 'Clean Energy Entrepreneur', icon: 'Lightbulb',
    description: 'Builds businesses that bring clean energy solutions to people.',
    responsibilities: ['Identify customer needs', 'Develop products or services', 'Raise funding', 'Build teams'],
    knowledge: ['Clean energy technologies', 'Business models', 'Market and regulation basics'],
    skills: ['Creativity', 'Resilience', 'Sales and communication', 'Financial basics'],
    education: ['Any background can work; many founders combine technical and business learning'],
    opportunities: ['Solar installation businesses', 'Energy access ventures', 'Software and smart energy', 'Recycling and circular economy'],
    firstSteps: ['Find a local energy problem', 'Talk to people affected by it', 'Learn basic budgeting', 'Start small and test ideas'],
  },
];

export const FIRST_STEPS = [
  { title: 'Build your foundations', text: 'Maths, physics and chemistry are useful for technical careers. Communication and data skills are valuable for every role.' },
  { title: 'Learn the basics here', text: 'Complete the Understanding Energy path, then pick the topics that excite you most.' },
  { title: 'Get hands-on', text: 'Simple science kits, school projects, coding and spreadsheets help you practise real skills.' },
  { title: 'Talk to people', text: 'Ask teachers, local engineers or installers about their work. Many are happy to share advice.' },
  { title: 'Explore education paths', text: 'Look at vocational training, apprenticeships, college and university programmes in your region.' },
  { title: 'Stay curious', text: 'The clean energy field changes quickly. Lifelong learning is part of the job.' },
];
