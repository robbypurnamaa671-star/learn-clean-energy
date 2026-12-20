import type { Article } from './types';

/*
 * Educational articles. Written to be practical and cautious: environmental impacts depend on
 * production method, location, season and transport, so the text avoids single "magic numbers".
 * Nothing here is medical or dietetic advice.
 */
export const ARTICLES: Article[] = [
  // ---------------- A. Understanding sustainable eating ----------------
  {
    id: 'what-is-sustainable-eating', title: 'What is sustainable eating?', category: 'basics', minutes: 4,
    intro: 'Sustainable eating means choosing food in a way that supports your health, is affordable for you, and puts less pressure on the planet. It is a direction to move in, not a strict set of rules.',
    sections: [
      { h: 'Three things in balance', p: ['Most definitions, including those used by the UN Food and Agriculture Organization (FAO), describe sustainable diets as healthy, affordable and accessible, culturally acceptable, and lower in environmental impact.', 'That means a sustainable diet in one country can look very different from one somewhere else. Local foods, traditions and budgets all matter.'] },
      { h: 'What it usually looks like in practice', list: ['More vegetables, fruit, whole grains, beans, lentils, nuts and seeds.', 'Animal foods eaten in amounts that suit you, and chosen with care.', 'Buying and cooking what you will actually eat, so less is wasted.', 'Choosing seasonal produce when it is practical.', 'Enjoying food: a way of eating you can keep up matters more than a perfect week.'] },
      { h: 'What it is not', p: ['It is not a diet with a list of forbidden foods, and it does not require expensive specialty products. Small, repeated choices, such as planning meals and using leftovers, often make the biggest everyday difference.'] },
    ],
    takeaways: ['Sustainable eating balances health, cost, culture and environmental impact.', 'It looks different for different people and places.', 'Consistency beats perfection.'],
    related: ['why-food-choices-matter', 'sustainable-vs-strict', 'balanced-plant-forward-plate'],
  },
  {
    id: 'why-food-choices-matter', title: 'Why food choices matter', category: 'basics', minutes: 4,
    intro: 'Food connects your plate to farms, water, soil, energy, transport and the people who grow and prepare it. Everyday choices add up across millions of households.',
    sections: [
      { h: 'Food and the environment', p: ['Food systems are a major user of land and fresh water worldwide and a significant source of greenhouse gas emissions. The exact share depends on how it is measured and which stages are included, but there is broad scientific agreement that food is one of the big levers for environmental change.'] },
      { h: 'Food and health', p: ['Diets rich in vegetables, fruit, whole grains, legumes and nuts are associated with better long-term health in many large studies. Choices that are better for health and for the planet often overlap, which is good news: you rarely have to pick one.'] },
      { h: 'Food and money', p: ['Planning meals, cooking at home more often and wasting less usually saves money too. Beans, lentils, oats, seasonal vegetables and frozen produce are some of the most affordable, nutritious foods available.'] },
    ],
    takeaways: ['Food choices affect land, water, climate, health and your budget.', 'Healthier choices and lower-impact choices often overlap.', 'Planning and reducing waste help on every front.'],
    related: ['what-is-sustainable-eating', 'ghg-emissions', 'reduce-food-waste-intro'],
  },
  {
    id: 'sustainable-food-systems', title: 'Sustainable food systems', category: 'basics', minutes: 5,
    intro: 'A food system covers everything from seeds and soil to farming, processing, transport, retail, cooking and disposal. Making it more sustainable involves farmers, businesses, governments and households.',
    sections: [
      { h: 'The main stages', list: ['Production: growing crops and raising animals.', 'Processing and packaging: turning harvests into foods we buy.', 'Distribution: storage, transport and retail.', 'Consumption: buying, storing, cooking and eating.', 'Disposal: what happens to scraps, leftovers and packaging.'] },
      { h: 'Where households fit in', p: ['Individuals cannot change farming practices alone, but households influence demand and are directly responsible for a large share of food waste in many countries. Planning, storing food well and eating leftovers are things you control fully.'] },
      { h: 'A system, not a single score', p: ['A food can look good on one measure (such as emissions) and less good on another (such as water use or biodiversity). That is why simple "good food / bad food" lists can mislead. Looking at overall patterns of eating is more useful.'] },
    ],
    takeaways: ['A food system runs from soil to scraps.', 'Households have most control over buying, storing, cooking and waste.', 'Be wary of single-number scores for any food.'],
    related: ['supply-chains', 'environmental-impact-overview', 'understanding-food-waste'],
  },
  {
    id: 'environmental-impact-overview', title: 'The environmental impact of food production', category: 'basics', minutes: 5,
    intro: 'Producing food uses land, water, energy and fertilizer, and releases greenhouse gases. How much depends heavily on what is produced and how.',
    sections: [
      { h: 'Broad patterns researchers agree on', list: ['On average, animal-based foods (especially beef and lamb from ruminant animals) use more land and produce more greenhouse gases per unit of food or protein than plant-based foods.', 'Legumes, grains and most vegetables tend to have comparatively low impacts per unit of protein or energy.', 'There is a wide range within each food: the same food can have very different impacts on different farms.'] },
      { h: 'Why the details matter', p: ['Large reviews of farm data have found that impacts for a single product can vary several-fold between producers. Farming methods, soil, climate, yields, feed, and how land is managed all play a role. That is why this app avoids giving precise environmental numbers for individual meals.'] },
      { h: 'What you can do', list: ['Eat more plant-based meals, at a pace that suits you.', 'Waste less of whatever you buy: food that is thrown away carries all of its production impact with it.', 'Choose seasonal and well-stored produce where practical.'] },
    ],
    takeaways: ['Impacts differ by food type and even more by how it is produced.', 'Plant-forward eating and wasting less are reliable, broad steps.', 'Precise per-meal footprints are often less certain than they look.'],
    related: ['ghg-emissions', 'land-use', 'water-use'],
  },
  {
    id: 'supply-chains', title: 'Understanding food supply chains', category: 'basics', minutes: 4,
    intro: 'Most food passes through several hands before it reaches you. Knowing the basic steps helps you make sense of labels, prices and "food miles".',
    sections: [
      { h: 'A typical journey', p: ['A tomato might be grown on a farm, packed at a nearby facility, transported to a distribution center, delivered to a store, then carried home. Processed foods add more steps, like milling, cooking and packaging.'] },
      { h: 'Where losses happen', p: ['Food is lost at every stage: during harvest, in storage, in transport, on shelves and at home. In many higher-income countries a large share of waste happens in households and retail; in many lower-income countries more is lost earlier, during harvest and storage.'] },
      { h: 'Shorter is not always lower-impact', p: ['A short supply chain can have benefits for freshness and local economies, but it is not automatically lower in emissions. How food is produced and stored often matters more than distance alone. See the article on food transportation.'] },
    ],
    takeaways: ['Food passes through production, processing, distribution and retail.', 'Losses happen at every stage, including at home.', 'Distance alone does not decide environmental impact.'],
    related: ['food-transport', 'local-food-systems', 'sustainable-food-systems'],
  },

  // ---------------- B. Plant-forward nutrition ----------------
  {
    id: 'benefits-of-vegetables', title: 'Benefits of eating more vegetables', category: 'plant-forward', minutes: 4,
    intro: 'Vegetables bring fiber, vitamins, minerals and a wide range of plant compounds, usually with few calories. Most people eat fewer than health guidelines suggest.',
    sections: [
      { h: 'Why they matter', list: ['Fiber supports digestion and helps you feel full.', 'Vegetables provide nutrients such as potassium, folate, vitamin C and vitamin K.', 'Diets higher in vegetables and fruit are linked in many studies with a lower risk of several chronic diseases.'] },
      { h: 'Easy ways to eat more', list: ['Add a handful of spinach or frozen peas to dishes you already cook.', 'Fill half your plate with vegetables at lunch and dinner when you can.', 'Keep cut vegetables ready as snacks.', 'Use soups, curries and stir-fries: they hold lots of vegetables without feeling like "salad".'] },
      { h: 'Fresh, frozen or canned?', p: ['All count. Frozen vegetables are picked and frozen quickly and can be just as nutritious as fresh. Canned vegetables are convenient; rinse them if you want to reduce added salt.'] },
    ],
    takeaways: ['Vegetables add fiber and nutrients with relatively few calories.', 'Frozen and canned vegetables are useful, affordable options.', 'Adding vegetables to familiar dishes is often easier than new recipes.'],
    related: ['fruit-veg-diversity', 'balanced-plant-forward-plate', 'choosing-seasonal'],
  },
  {
    id: 'plant-proteins', title: 'Understanding plant-based proteins', category: 'plant-forward', minutes: 5,
    intro: 'Plants can provide plenty of protein. Beans, lentils, peas, soy foods, nuts, seeds and whole grains are the main sources.',
    sections: [
      { h: 'Main sources', list: ['Legumes: lentils, chickpeas, beans, peas.', 'Soy foods: tofu, tempeh, edamame, soy drinks.', 'Nuts and seeds, including peanuts and nut butters.', 'Whole grains such as oats and quinoa contribute smaller amounts.'] },
      { h: 'Do I need to "combine" proteins?', p: ['Plant foods differ in their amino-acid profiles. Eating a variety of plant proteins over the day generally covers your needs; you do not have to combine them at every meal. Classic pairings like rice and beans happen to work well anyway.'] },
      { h: 'Nutrients to keep in mind', p: ['People eating fully plant-based diets should plan for vitamin B12 (from fortified foods or a supplement), and pay attention to iron, calcium, iodine, zinc and omega-3 fats. If you have health conditions, are pregnant, or are planning a child\'s diet, talk to a qualified health professional.'] },
    ],
    takeaways: ['Legumes, soy foods, nuts and seeds are the main plant proteins.', 'Variety across the day matters more than combining at each meal.', 'Fully plant-based diets need a reliable source of vitamin B12.'],
    related: ['legumes-nutrition', 'nuts-and-seeds', 'balanced-plant-forward-plate'],
  },
  {
    id: 'legumes-nutrition', title: 'Legumes and their nutritional value', category: 'plant-forward', minutes: 4,
    intro: 'Beans, lentils, chickpeas and peas are affordable, filling and versatile. They bring protein, fiber, and minerals such as iron and potassium.',
    sections: [
      { h: 'Why legumes are special', list: ['High in both protein and fiber, which is an uncommon combination.', 'Dried legumes are shelf-stable and inexpensive.', 'Legume plants work with soil bacteria to fix nitrogen, which can reduce the need for nitrogen fertilizer.'] },
      { h: 'Getting started', list: ['Canned beans and chickpeas are cooked and ready: rinse and use.', 'Red lentils cook in about 15–20 minutes without soaking.', 'Dried kidney beans must be soaked and boiled hard for at least 10 minutes before simmering, because raw or undercooked kidney beans contain a natural toxin.'] },
      { h: 'Digestive comfort', p: ['If you are not used to legumes, start with small portions and increase gradually. Rinsing canned beans and cooking dried ones thoroughly can help.'] },
    ],
    takeaways: ['Legumes combine protein and fiber at low cost.', 'Canned legumes are a quick, practical option.', 'Always cook dried kidney beans thoroughly.'],
    related: ['plant-proteins', 'affordable-sustainable-ingredients', 'whole-grains'],
  },
  {
    id: 'whole-grains', title: 'Whole grains explained', category: 'plant-forward', minutes: 4,
    intro: 'Whole grains keep all three parts of the grain: the bran, germ and endosperm. That means more fiber, vitamins and minerals than refined grains.',
    sections: [
      { h: 'Examples', list: ['Oats, brown rice, quinoa (technically a seed), barley, bulgur, whole-wheat bread and pasta, buckwheat, millet.'] },
      { h: 'Reading labels', p: ['Look for "whole" or "wholegrain" as the first ingredient. Words like "multigrain" or a brown color do not guarantee a product is whole grain.'] },
      { h: 'Simple swaps', list: ['Try half whole-wheat, half regular pasta if the texture is new to you.', 'Use oats for breakfast a few times a week.', 'Cook a big pot of brown rice or barley and keep portions in the freezer.'] },
    ],
    takeaways: ['Whole grains contain the bran and germ, so they have more fiber.', 'Check that "whole" grain is the first ingredient.', 'Mixing whole and refined grains is a fine way to start.'],
    related: ['reading-labels', 'balanced-plant-forward-plate', 'legumes-nutrition'],
  },
  {
    id: 'nuts-and-seeds', title: 'Nuts and seeds', category: 'plant-forward', minutes: 3,
    intro: 'Nuts and seeds are small but rich in healthy fats, protein, fiber and minerals. A small handful is a typical portion.',
    sections: [
      { h: 'Good to know', list: ['They are energy-dense: about 30 g (a small handful) is a common serving.', 'Walnuts, chia and ground flaxseed provide the plant omega-3 fat ALA.', 'Seeds such as sunflower and pumpkin are usually cheaper than nuts and are a common option for people avoiding nuts.'] },
      { h: 'Allergies', p: ['Peanuts and tree nuts are among the most common serious food allergens. If you cook for others, always ask, and remember that cross-contact can happen in factories and kitchens. Read labels every time; recipes can change.'] },
      { h: 'Storage', p: ['Their oils can go rancid. Keep them airtight, away from heat, and refrigerate or freeze if you will not use them within a few weeks.'] },
    ],
    takeaways: ['A small handful is a typical portion.', 'Seeds are an affordable, often nut-free option.', 'Take nut allergies seriously and always check labels.'],
    related: ['plant-proteins', 'reading-labels', 'proper-food-storage'],
  },
  {
    id: 'fruit-veg-diversity', title: 'Why fruit and vegetable variety matters', category: 'plant-forward', minutes: 3,
    intro: 'Different colors and types of produce provide different nutrients and plant compounds. Variety is an easy way to cover more bases.',
    sections: [
      { h: 'Eat the rainbow, roughly', p: ['Orange vegetables such as carrots and squash, dark leafy greens, red tomatoes and peppers, purple beetroot and berries all bring different nutrients. You do not need every color every day; aim for variety across the week.'] },
      { h: 'Variety and the planet', p: ['Relying on a wider range of crops supports more diverse farming. Seasonal produce naturally builds variety into your year.'] },
      { h: 'A simple goal', p: ['Try counting how many different plant foods you eat in a week, including herbs, beans, grains, nuts and seeds. Many people are surprised how quickly the number grows.'] },
    ],
    takeaways: ['Different produce provides different nutrients.', 'Aim for variety over the week, not perfection each day.', 'Seasonal eating builds variety naturally.'],
    related: ['benefits-of-vegetables', 'choosing-seasonal', 'seasonal-food'],
  },
  {
    id: 'balanced-plant-forward-plate', title: 'Building a balanced plant-forward meal', category: 'plant-forward', minutes: 4,
    intro: 'Plant-forward means plants take center stage, while animal foods can still have a place if you want them. A simple plate model helps.',
    sections: [
      { h: 'A flexible plate', list: ['About half: vegetables and fruit.', 'About a quarter: whole grains or starchy foods (rice, pasta, potatoes, bread).', 'About a quarter: protein, such as beans, lentils, tofu, eggs, fish or meat.', 'A little healthy fat: olive oil, nuts, seeds or avocado.'] },
      { h: 'Example', example: 'Brown rice + black beans + roasted peppers and corn + salsa + a few avocado slices. Or: lentil dal + spinach + rice + a spoon of yogurt.' },
      { h: 'Adjust to you', p: ['This is a visual guide, not a prescription. Hunger, activity, age, health conditions and culture all change what a good plate looks like for you.'] },
    ],
    takeaways: ['Half vegetables and fruit, a quarter grains, a quarter protein.', 'Plant-forward does not have to mean fully plant-based.', 'Adjust portions to your needs.'],
    related: ['plant-proteins', 'whole-grains', 'sustainable-vs-strict'],
  },

  // ---------------- C. Food and environmental impact ----------------
  {
    id: 'ghg-emissions', title: 'Food production and greenhouse gas emissions', category: 'impact', minutes: 5,
    intro: 'Greenhouse gases come from many parts of food production, not just tractors and trucks.',
    sections: [
      { h: 'Main sources', list: ['Methane from ruminant animals (cattle, sheep, goats) during digestion, and from rice paddies and manure.', 'Nitrous oxide from fertilizers and manure in soils.', 'Carbon dioxide from clearing forests and other land for farming, and from energy use on farms and in processing.', 'Methane from food rotting in landfill.'] },
      { h: 'What the research generally shows', p: ['Comparisons of many foods consistently show beef and lamb with the highest average emissions per unit of protein, and legumes, grains and most vegetables among the lowest. But averages hide wide ranges between farms, and estimates differ between studies.'] },
      { h: 'Practical takeaways', list: ['Swapping some red-meat meals for legume-based ones is a well-supported step.', 'Avoiding waste prevents all the emissions that went into producing the food.', 'Do not let perfect be the enemy of good: small changes repeated often are meaningful.'] },
    ],
    takeaways: ['Emissions come from animals, soils, land clearing, energy and landfill.', 'Ruminant meat tends to be highest on average; legumes among the lowest.', 'Wasting less food avoids its production emissions entirely.'],
    related: ['environmental-impact-overview', 'land-use', 'reduce-food-waste-intro'],
  },
  {
    id: 'land-use', title: 'Food and land use', category: 'impact', minutes: 4,
    intro: 'Agriculture uses a large share of the world\'s habitable land. How that land is used affects forests, wildlife and the climate.',
    sections: [
      { h: 'Why land matters', p: ['When forests or grasslands are converted to farms, carbon stored in plants and soils can be released, and habitats are lost. Using land efficiently helps leave more room for nature.'] },
      { h: 'Feed and food', p: ['A lot of farmland grows animal feed or grazing pasture. Producing protein directly from plants usually needs less land than producing it through animals, though some grazing land cannot grow crops and well-managed grazing can support certain ecosystems.'] },
      { h: 'What you can do', list: ['Include more plant proteins in your week.', 'Waste less: wasted food still used land to grow.'] },
    ],
    takeaways: ['Farming uses a large share of habitable land.', 'Plant proteins usually need less land than animal proteins.', 'Land use has effects on biodiversity and climate.'],
    related: ['ghg-emissions', 'water-use', 'environmental-impact-overview'],
  },
  {
    id: 'water-use', title: 'Food and water consumption', category: 'impact', minutes: 4,
    intro: 'Agriculture is the biggest user of fresh water worldwide, mostly for irrigation. But not all water use has the same impact.',
    sections: [
      { h: 'Rain-fed vs irrigated', p: ['Crops grown with rainfall have a very different impact from crops irrigated in dry regions where water is scarce. That is why "liters per kilogram" figures you may see online can be misleading without context.'] },
      { h: 'Scarcity matters most', p: ['Using a lot of water where it is plentiful is less of a concern than using moderate amounts in drought-prone areas. Some foods, such as almonds or avocados, receive attention because they are often irrigated in dry regions, but this varies by origin.'] },
      { h: 'At home', list: ['Waste less food: it saves the water used to grow it.', 'Reuse vegetable-washing water for plants.', 'Steam vegetables or cook pasta in less water when practical.'] },
    ],
    takeaways: ['Farm irrigation is the main use of fresh water.', 'Where water comes from matters as much as how much is used.', 'Reducing food waste saves "hidden" water.'],
    related: ['land-use', 'environmental-impact-overview', 'seasonal-food'],
  },
  {
    id: 'food-transport', title: 'Food transportation and "food miles"', category: 'impact', minutes: 4,
    intro: 'It feels intuitive that food from far away has a big footprint. The reality is more nuanced.',
    sections: [
      { h: 'Transport is often a small share', p: ['For many foods, especially those shipped by sea or moved in bulk by road and rail, transport is a relatively small part of total emissions compared with how the food is produced.'] },
      { h: 'Air freight is the exception', p: ['Highly perishable foods flown in by air, such as some fresh berries, asparagus or green beans out of season, can have much higher transport emissions. Labels rarely say how food traveled, but very perishable produce sold far out of season is more likely to have been flown.'] },
      { h: 'Local can still matter', p: ['Buying local can support farmers, freshness and seasonal eating, even if the emissions benefit is sometimes small. Heated greenhouses, for example, can make some local out-of-season produce higher-impact than imports.'] },
    ],
    takeaways: ['What and how food is produced usually matters more than distance.', 'Air-freighted perishables are the main transport concern.', 'Local food has other benefits, such as supporting nearby farmers.'],
    related: ['local-food-systems', 'seasonal-food', 'supply-chains'],
  },
  {
    id: 'packaging-waste', title: 'Food packaging waste', category: 'impact', minutes: 4,
    intro: 'Packaging protects food and can prevent waste, but too much of it creates pollution. Balance is key.',
    sections: [
      { h: 'Packaging has a job', p: ['Wrapping can keep cucumbers crisp or meat safe for longer. Food waste usually has a bigger environmental impact than the packaging that protects it, so avoiding packaging should not come at the cost of food going bad.'] },
      { h: 'Ways to cut unnecessary packaging', list: ['Choose loose fruit and vegetables when you will use them soon.', 'Bring reusable bags and produce bags.', 'Buy staples like oats, rice and lentils in larger packs or bulk bins if you will use them.', 'Choose recyclable packaging and check what your local recycling accepts.'] },
      { h: 'At home', p: ['Reuse jars and containers for leftovers and bulk foods. Cook from scratch more often: homemade snacks and meals use far less packaging than ready-made versions.'] },
    ],
    takeaways: ['Packaging can prevent waste, so judge case by case.', 'Loose produce, bulk staples and reusable bags cut unnecessary packaging.', 'Check local recycling rules.'],
    related: ['reducing-packaging', 'reduce-food-waste-intro', 'composting-basics'],
  },
  {
    id: 'seasonal-food', title: 'What does "seasonal food" mean?', category: 'impact', minutes: 4,
    intro: 'Seasonal food is produce harvested at its natural time of year in your region. It is often tastier, cheaper and fresher.',
    sections: [
      { h: 'Why seasonal can help', list: ['Produce at peak season is often more plentiful and less expensive.', 'It may need less heated-greenhouse growing or long-term cold storage.', 'It builds natural variety into your diet through the year.'] },
      { h: 'It depends where you live', p: ['Seasons differ between the northern and southern hemispheres, and tropical regions may have wet and dry seasons instead. The ingredient pages in this app show typical seasons for the region you choose in Settings, but your local market is the best guide.'] },
      { h: 'Stores-well foods', p: ['Onions, potatoes, carrots, apples, squash, dried legumes and grains keep for months. Frozen and canned produce are also useful out of season and reduce waste.'] },
    ],
    takeaways: ['Seasonal produce is harvested at its natural time locally.', 'Seasons vary by hemisphere and climate.', 'Frozen, canned and long-storing foods fill the gaps.'],
    related: ['choosing-seasonal', 'local-food-systems', 'food-transport'],
  },
  {
    id: 'local-food-systems', title: 'Local food systems', category: 'impact', minutes: 3,
    intro: 'Local food systems connect people with nearby farms through markets, box schemes, community gardens and shops.',
    sections: [
      { h: 'Possible benefits', list: ['Supporting local farmers and food businesses.', 'Fresher produce and closer connection to how food is grown.', 'Learning what is in season where you live.'] },
      { h: 'Keep it balanced', p: ['Local is not automatically lower-impact (see "Food miles"), and it is not always affordable or available. Mixing local, seasonal produce with affordable staples is a realistic approach.'] },
      { h: 'Ways to take part', list: ['Visit a farmers market occasionally.', 'Try a community garden or growing herbs on a windowsill.', 'Ask shops where their produce comes from.'] },
    ],
    takeaways: ['Local food can support farmers and freshness.', 'It is not automatically lower in emissions.', 'Combine local choices with affordable staples.'],
    related: ['food-transport', 'seasonal-food', 'local-food-options'],
  },

  // ---------------- D. Food waste reduction ----------------
  {
    id: 'understanding-food-waste', title: 'Understanding food waste', category: 'waste', minutes: 4,
    intro: 'A large share of the food produced worldwide is lost or wasted. In many countries, households are one of the biggest sources.',
    sections: [
      { h: 'Why it happens at home', list: ['Buying more than we can use.', 'Forgetting what is in the fridge.', 'Cooking too much.', 'Confusion about date labels.', 'Storing food in ways that make it spoil faster.'] },
      { h: 'Why it matters', p: ['Wasted food wastes the money spent on it, and the land, water, energy and labor used to produce it. Food that ends up in landfill can also release methane as it breaks down.'] },
      { h: 'Start by noticing', p: ['Use the Food Waste tracker in this app for a couple of weeks. Patterns, like the same bag of salad or half-loaf of bread going in the bin, usually point straight to easy fixes.'] },
    ],
    takeaways: ['Households are a major source of food waste.', 'Over-buying, forgetting and date confusion are common causes.', 'Tracking waste reveals patterns you can fix.'],
    related: ['reduce-food-waste-intro', 'date-labels', 'proper-food-storage'],
  },
  {
    id: 'reduce-food-waste-intro', title: '10 practical ways to waste less food', category: 'waste', minutes: 4,
    intro: 'You do not need a complete lifestyle change. A few habits make a real difference.',
    sections: [
      { list: ['Check your fridge and cupboards before shopping.', 'Plan meals and shop with a list.', 'Use the "first in, first out" rule: move older food to the front.', 'Freeze bread, bananas, cooked grains and leftovers before they spoil.', 'Cook the right amount, using portion guides or this app\'s serving calculator.', 'Plan a "use-it-up" meal once a week: soup, stir-fry, frittata or fried rice.', 'Learn what date labels really mean.', 'Store produce correctly (some in the fridge, some not).', 'Use stems, peels and leaves where safe and tasty.', 'Compost what cannot be eaten.'] },
      { h: 'Example', example: 'Leftover rice, half a pepper, a handful of frozen peas and two eggs become fried rice for lunch.' },
    ],
    takeaways: ['Plan, shop with a list and check what you have.', 'Your freezer is a powerful anti-waste tool.', 'A weekly "use-it-up" meal clears the fridge.'],
    related: ['leftover-ideas', 'meal-prep-planning', 'buy-what-you-need'],
  },
  {
    id: 'proper-food-storage', title: 'Storing food properly', category: 'waste', minutes: 5,
    intro: 'Good storage keeps food safe and fresh for longer. A few rules cover most situations.',
    sections: [
      { h: 'Fridge basics', list: ['Keep your fridge at or below 5 °C (41 °F); many food safety agencies recommend about 4 °C (40 °F).', 'Store raw meat and fish on the bottom shelf in a sealed container so it cannot drip onto other foods.', 'Refrigerate leftovers within 1–2 hours of cooking. Shallow containers cool faster.', 'Do not overfill the fridge: cold air needs to circulate.'] },
      { h: 'Keep out of the fridge (usually)', list: ['Whole potatoes, onions, garlic and squash: cool, dark, dry place.', 'Bananas and unripe avocados, tomatoes and stone fruit: room temperature until ripe.', 'Bread: room temperature for a few days, or freeze.'] },
      { h: 'The freezer', p: ['Freezing pauses spoilage. Label containers with the date. Most cooked dishes keep their quality for about 2–3 months. Thaw in the fridge, not on the counter.'] },
    ],
    takeaways: ['Keep the fridge cold (around 4 °C / 40 °F).', 'Refrigerate leftovers within 1–2 hours.', 'Not everything belongs in the fridge; use the freezer generously.'],
    related: ['date-labels', 'understanding-food-waste', 'meal-prep-planning'],
  },
  {
    id: 'leftover-ideas', title: 'Using leftover ingredients creatively', category: 'waste', minutes: 4,
    intro: 'Leftovers are ingredients with a head start. Some dishes are almost designed to absorb odds and ends.',
    sections: [
      { h: 'Flexible "catch-all" dishes', list: ['Soup: almost any vegetable, grain or bean.', 'Fried rice or noodles: cold cooked rice and vegetables.', 'Frittata or omelet: cooked potatoes, greens, peppers, cheese.', 'Wraps and grain bowls: roasted vegetables, beans, dips.', 'Smoothies: ripe fruit and soft greens.'] },
      { h: 'Ingredient-specific ideas', list: ['Stale bread: croutons, breadcrumbs, panzanella salad.', 'Overripe bananas: pancakes, oats, freeze for smoothies.', 'Herb stems: blend into sauces or add to soups.', 'Vegetable peels and ends: freeze in a bag and make broth.'] },
      { h: 'Safety first', p: ['Eat refrigerated leftovers within 3–4 days (cooked rice within about 1 day), reheat until steaming hot, and only reheat once.'] },
    ],
    takeaways: ['Soups, stir-fries, frittatas and bowls absorb leftovers.', 'Stale bread and ripe bananas have many uses.', 'Follow leftover safety time limits.'],
    related: ['reduce-food-waste-intro', 'proper-food-storage', 'meal-prep-planning'],
  },
  {
    id: 'meal-prep-planning', title: 'Meal preparation and planning', category: 'waste', minutes: 4,
    intro: 'Planning meals for a few days ahead cuts waste, saves money, and reduces the "what\'s for dinner?" stress.',
    sections: [
      { h: 'A simple weekly routine', list: ['Check what needs using up.', 'Plan 3–5 main meals, leaving room for leftovers and flexibility.', 'Generate a shopping list from the plan.', 'Batch-cook one or two components (a grain, a sauce, roasted vegetables).'] },
      { h: 'Batch cooking safely', list: ['Cool cooked food quickly and refrigerate within 1–2 hours.', 'Portion into shallow, labeled containers.', 'Freeze portions you will not eat within 3–4 days.'] },
      { h: 'Use the tools in this app', p: ['The Meal Planner, Grocery generator and Prep Assistant work together: plan meals, generate a merged shopping list, then create a prep session with a step-by-step checklist.'] },
    ],
    takeaways: ['Plan a few meals, not every bite.', 'Batch-cook components to mix and match.', 'Cool, portion and label food safely.'],
    related: ['reduce-food-waste-intro', 'proper-food-storage', 'buy-what-you-need'],
  },
  {
    id: 'date-labels', title: 'Expiration and best-before labels', category: 'waste', minutes: 4,
    intro: 'Date labels cause a lot of unnecessary waste, but some of them really matter for safety. Wording varies by country, so always follow your local guidance.',
    sections: [
      { h: 'Two different ideas', list: ['"Use by" (or similar safety dates): about safety. Typical on highly perishable foods such as fresh meat, fish and some dairy. Do not eat food after its use-by date, even if it looks and smells fine.', '"Best before" / "Best if used by": about quality. The food is usually still safe after this date if it has been stored properly, but taste or texture may decline.'] },
      { h: 'Use your senses (for quality dates)', p: ['For best-before foods, check for signs of spoilage such as mold, off smells, or changes in texture. When in doubt, throw it out: food poisoning is not worth the risk. Senses cannot detect all harmful bacteria, which is why use-by dates must be respected.'] },
      { h: 'Other tips', list: ['Once opened, many foods have a shorter life; check the "once opened" instructions.', 'Freezing before the use-by date pauses the clock.', 'Infant formula and baby food dates should always be followed.'] },
    ],
    takeaways: ['"Use by" is about safety; follow it.', '"Best before" is about quality; inspect the food.', 'Freezing before the date can extend usable life.'],
    related: ['proper-food-storage', 'understanding-food-waste', 'reading-labels'],
  },
  {
    id: 'composting-basics', title: 'Composting basics', category: 'waste', minutes: 4,
    intro: 'Composting turns inedible scraps like peels, coffee grounds and eggshells into a soil improver instead of sending them to landfill.',
    sections: [
      { h: 'Ways to compost', list: ['Home compost bin or heap in a garden.', 'Worm bin (vermicomposting) for small spaces.', 'Municipal food-waste collection, where available.', 'Community composting schemes.'] },
      { h: 'What usually goes in a home bin', list: ['"Greens": fruit and vegetable scraps, coffee grounds, tea leaves, fresh plant trimmings.', '"Browns": dry leaves, cardboard, paper, straw.', 'Aim for a mix of both, keep it moist but not soggy, and turn it occasionally.'] },
      { h: 'Usually keep out of home bins', p: ['Meat, fish, dairy and oily food can attract pests and smell. Municipal schemes may accept them; check local rules.'] },
    ],
    takeaways: ['Compost inedible scraps rather than landfilling them.', 'Balance wet "greens" with dry "browns".', 'Check local schemes for what they accept.'],
    related: ['understanding-food-waste', 'packaging-waste', 'leftover-ideas'],
  },

  // ---------------- E. Sustainable grocery shopping ----------------
  {
    id: 'choosing-seasonal', title: 'Choosing seasonal ingredients', category: 'shopping', minutes: 3,
    intro: 'Shopping with the seasons can mean better flavor and better prices. Here is how to make it a habit.',
    sections: [
      { list: ['Notice what is plentiful and on offer at markets and in stores.', 'Use the Ingredient Explorer in this app (set your region in Settings).', 'Plan recipes around one or two seasonal vegetables each week.', 'Out of season, choose frozen, canned or long-storing alternatives.'] },
      { h: 'Example', example: 'Autumn: butternut squash soup, apple porridge, cabbage and bean skillet. Summer: tomato and bread salad, summer vegetable bake, berry oats.' },
    ],
    takeaways: ['Watch what is plentiful and well priced.', 'Build meals around a few seasonal ingredients.', 'Frozen and canned are good out-of-season options.'],
    related: ['seasonal-food', 'local-food-options', 'affordable-sustainable-ingredients'],
  },
  {
    id: 'reading-labels', title: 'Reading food labels', category: 'shopping', minutes: 5,
    intro: 'Labels tell you what is in a product, possible allergens, and how to store it. Formats differ between countries, but the basics are similar.',
    sections: [
      { h: 'Ingredients list', p: ['Ingredients are listed in order of weight, from most to least. Check for whole grains first in breads and cereals, and watch for added sugars, which have many names (syrup, dextrose, etc.).'] },
      { h: 'Allergens', p: ['Many countries require major allergens to be highlighted. "May contain" statements warn about possible cross-contact. If you or someone you cook for has an allergy, read every label every time, because recipes change.'] },
      { h: 'Nutrition panel', list: ['Check the serving size, which may be smaller than you expect.', 'Compare products per 100 g for a fair comparison.', 'Look at fiber, sugars, salt/sodium and saturated fat.'] },
      { h: 'Sustainability labels', p: ['Certifications for organic production, fair trade, sustainable fishing and others each have their own standards. They can be helpful, but none covers every aspect of sustainability.'] },
    ],
    takeaways: ['Ingredients are listed by weight.', 'Read allergen information every time.', 'Compare nutrition per 100 g.'],
    related: ['date-labels', 'whole-grains', 'nuts-and-seeds'],
  },
  {
    id: 'buy-what-you-need', title: 'Buying only what you need', category: 'shopping', minutes: 3,
    intro: 'Over-buying is one of the main causes of household food waste. A little planning helps.',
    sections: [
      { list: ['Take a quick photo of your fridge, or check the Kitchen Inventory, before shopping.', 'Shop from a list generated from your meal plan.', 'Be cautious with multi-buy offers on perishables; they only save money if you use everything.', 'Buy loose produce in the amounts you need.', 'Shop when you are not hungry, if you can.'] },
    ],
    takeaways: ['Check what you have first.', 'Shop from a plan-based list.', 'Bulk deals on perishables only help if you use them.'],
    related: ['meal-prep-planning', 'reduce-food-waste-intro', 'affordable-sustainable-ingredients'],
  },
  {
    id: 'reducing-packaging', title: 'Reducing packaging when you shop', category: 'shopping', minutes: 3,
    intro: 'Small habits reduce the packaging you bring home without making shopping harder.',
    sections: [
      { list: ['Keep reusable bags by the door or in your bag.', 'Choose loose produce for items you will use soon.', 'Buy larger packs of staples you use often.', 'Try refill or bulk stores if there is one nearby.', 'Pick packaging that is widely recyclable where you live.'] },
      { h: 'Do not overdo it', p: ['If packaging stops food from spoiling before you can eat it, it is often worth it. Wasted food is usually worse than the wrapper.'] },
    ],
    takeaways: ['Reusable bags and loose produce are easy wins.', 'Buy larger packs of staples you use.', 'Packaging that prevents waste can be worthwhile.'],
    related: ['packaging-waste', 'buy-what-you-need', 'composting-basics'],
  },
  {
    id: 'affordable-sustainable-ingredients', title: 'Affordable sustainable ingredients', category: 'shopping', minutes: 4,
    intro: 'Eating sustainably does not have to cost more. Many of the most planet-friendly foods are among the cheapest.',
    sections: [
      { h: 'Budget heroes', list: ['Dried or canned lentils, beans and chickpeas.', 'Oats, rice, pasta and other grains.', 'Cabbage, carrots, onions, potatoes and other long-keeping vegetables.', 'Frozen vegetables and fruit.', 'Eggs, peanut butter and tofu (prices vary by country).', 'Seasonal produce when it is plentiful.'] },
      { h: 'Money-saving habits', list: ['Plan meals around what is on sale and in season.', 'Batch-cook and freeze portions.', 'Use leftovers before buying more.', 'Track spending in the Budget section to see where money goes.'] },
    ],
    takeaways: ['Legumes, grains and long-keeping vegetables are cheap and low-impact.', 'Frozen produce is affordable and reduces waste.', 'Planning and using leftovers save the most.'],
    related: ['buy-what-you-need', 'legumes-nutrition', 'choosing-seasonal'],
  },
  {
    id: 'local-food-options', title: 'Understanding local food options', category: 'shopping', minutes: 3,
    intro: 'From farmers markets to veg box deliveries, there are many ways to buy food closer to its source.',
    sections: [
      { list: ['Farmers markets: talk to growers and learn what is in season.', 'Veg box schemes: a mix of seasonal produce delivered regularly; good for trying new vegetables.', 'Community-supported agriculture (CSA): pay a farm upfront for a share of its harvest.', 'Pick-your-own farms and community gardens.'] },
      { h: 'Tips', p: ['Veg boxes can lead to waste if you do not plan for unfamiliar items; use the recipe search to find ideas. Compare prices: local can be cheaper or more expensive depending on the item and season.'] },
    ],
    takeaways: ['Markets, veg boxes and CSAs connect you with growers.', 'Plan for unfamiliar produce to avoid waste.', 'Compare prices; local varies.'],
    related: ['local-food-systems', 'choosing-seasonal', 'food-transport'],
  },
  {
    id: 'sustainable-vs-strict', title: 'Sustainable eating vs strict diet rules', category: 'basics', minutes: 4,
    intro: 'Sustainable eating principles are flexible guides. Strict diets are rule sets. Knowing the difference helps you build habits that last.',
    sections: [
      { h: 'Principles, not prescriptions', list: ['Principle: "Eat more plants." Rule: "Never eat meat."', 'Principle: "Waste less." Rule: "Only buy exactly X items."', 'Principle: "Choose whole foods often." Rule: "No bread ever."'] },
      { h: 'Why flexibility works', p: ['Rigid rules can be hard to sustain and may lead to feelings of guilt when broken. Flexible principles let you adapt to budgets, cultures, social meals and changing circumstances.'] },
      { h: 'When rules do matter', p: ['Allergies, medical conditions and some religious or ethical commitments involve firm rules, and that is completely valid. For medical diets, follow advice from a qualified health professional; this app is not a medical nutrition service.'] },
    ],
    takeaways: ['Principles guide; rules restrict.', 'Flexible habits are easier to keep.', 'Medical and allergy needs require professional advice.'],
    related: ['what-is-sustainable-eating', 'balanced-plant-forward-plate', 'reading-labels'],
  },
];

export const ARTICLE_BY_ID: Record<string, Article> = Object.fromEntries(ARTICLES.map((a) => [a.id, a]));
