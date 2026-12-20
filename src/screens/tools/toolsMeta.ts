export const SIMS = [
  { id: 'solar', name: 'Solar Panel', sub: 'Sunlight → electricity', icon: 'Sun', tone: 'amber' },
  { id: 'wind', name: 'Wind Turbine', sub: 'The cube rule in action', icon: 'Wind', tone: 'sky' },
  { id: 'hydro', name: 'Hydropower', sub: 'Flow × head', icon: 'Waves', tone: 'sky' },
  { id: 'battery', name: 'Battery Storage', sub: 'How long will it last?', icon: 'BatteryCharging', tone: '' },
  { id: 'home', name: 'Home Energy', sub: 'Your appliances', icon: 'Home', tone: '' },
];

export const CALCS = [
  { id: 'consumption', name: 'Electricity Consumption', sub: 'Daily, monthly and annual kWh for an appliance', icon: 'Plug' },
  { id: 'cost', name: 'Electricity Cost', sub: 'Cost using your own tariff', icon: 'Calculator' },
  { id: 'solar-size', name: 'Solar Panel Size', sub: 'Approximate array size for your needs', icon: 'Sun' },
  { id: 'solar-savings', name: 'Solar Savings Estimator', sub: 'Illustrative savings and payback', icon: 'BarChart3' },
  { id: 'battery-size', name: 'Battery Capacity', sub: 'Storage needed for selected loads', icon: 'BatteryCharging' },
  { id: 'carbon', name: 'Carbon Emissions', sub: 'Electricity-related CO₂ estimate', icon: 'Leaf' },
  { id: 'efficiency', name: 'Energy Efficiency', sub: 'Before vs after an upgrade', icon: 'Lightbulb' },
];

export const APPLIANCE_PRESETS = [
  { name: 'LED bulb', watts: 9, hours: 5 },
  { name: 'Ceiling fan', watts: 60, hours: 8 },
  { name: 'Refrigerator (average draw)', watts: 60, hours: 24 },
  { name: 'Television', watts: 100, hours: 4 },
  { name: 'Laptop', watts: 50, hours: 6 },
  { name: 'Phone charger', watts: 10, hours: 2 },
  { name: 'Wi-Fi router', watts: 10, hours: 24 },
  { name: 'Air conditioner (1 HP)', watts: 900, hours: 6 },
  { name: 'Washing machine', watts: 500, hours: 1 },
  { name: 'Rice cooker', watts: 400, hours: 1 },
  { name: 'Electric kettle', watts: 2000, hours: 0.25 },
  { name: 'Microwave', watts: 1000, hours: 0.25 },
  { name: 'Water pump', watts: 250, hours: 1 },
  { name: 'Electric water heater', watts: 2000, hours: 1 },
];
