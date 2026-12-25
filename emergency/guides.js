// Home guides: food, poisoning, water, warmth, power, heat, storms, leaving home.
// Written in plain words, based on the source named in each section, with common practical advice added. Checked 22 December 2026.
const G = {
  gen: ["General preparedness advice", ""],
  peel: ["Peel Region, food safety in a power outage", "https://peelregion.ca/sites/default/files/2024-03/food-safety-power-outage.pdf"],
  hprep: ["Toronto Hydro, preparing for a power outage", "https://www.torontohydro.com/explore-toronto-hydro/when-the-lights-go-out-preparing-for-a-power-outage"],
  hc: ["Health Canada, food and drinking water in an emergency", "https://www.canada.ca/en/health-canada/services/food-drinking-water-safe-emergency.html"],
  fs: ["FoodSafety.gov, food safety during a power outage", "https://www.foodsafety.gov/food-safety-charts/food-safety-during-power-outage"],
  temp: ["Health Canada, safe cooking temperatures", "https://www.canada.ca/en/health-canada/services/general-food-safety-tips/safe-internal-cooking-temperatures.html"],
  bot: ["City of Toronto, botulism fact sheet", "https://www.toronto.ca/community-people/health-wellness-care/diseases-medications-vaccines/botulism-fact-sheet/"],
  skd: ["SickKids, dehydration", "https://www.aboutkidshealth.ca/dehydration"],
  opc: ["Ontario Poison Centre, first aid", "https://www.ontariopoisoncentre.ca/get-help/first-aid/"],
  bat: ["SickKids, household hazards", "https://www.aboutkidshealth.ca/household-hazards-and-poisons-basement"],
  par: ["Parachute, poisoning", "https://parachute.ca/poisoning/"],
  chem: ["Health Canada, use household chemicals safely", "https://www.canada.ca/en/health-canada/services/home-safety/household-chemical-safety.html"],
  cdc: ["CDC, how to make water safe in an emergency", "https://www.cdc.gov/water-emergency/about/"],
  ak: ["State of Alaska, emergency water supply", "https://dec.alaska.gov/eh/dw/resources/emergency-water-supply"],
  cold: ["City of Toronto, cold injuries and illnesses", "https://www.toronto.ca/community-people/health-wellness-care/health-programs-advice/staying-healthy-in-cold-weather/cold-related-injuries-illnesses/"],
  win: ["Government of Canada, winter storms", "https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/hazards-emergencies/winter-storms/how-prepare.html"],
  qc: ["Government of Quebec, winter storms", "https://www.quebec.ca/en/public-safety-emergencies/emergency-situations-disasters-and-natural-hazards/winter-storm-and-extreme-cold"],
  tor: ["City of Toronto, during an emergency", "https://www.toronto.ca/community-people/public-safety-alerts/emergency-preparedness/during-an-emergency/"],
  hyd: ["Toronto Hydro, outages", "https://www.torontohydro.com/outages"],
  heat: ["Health Canada, extreme heat", "https://www.canada.ca/en/health-canada/services/climate-change-health/extreme-heat/how-protect-yourself.html"],
  torn: ["Government of Canada, tornadoes", "https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/hazards-emergencies/tornados/how-prepare.html"],
  thu: ["Government of Ontario, thunderstorms", "https://www.ontario.ca/page/thunderstorm"]
};
const sec = (h, g, p) => ({h, src: G[g][0], u: G[g][1], p});
const guide = (id, title, about, secs) => ({id: "g-" + id, title, about, source: "Canadian public health and emergency guidance", date: "", kind: "built-in", url: "", secs});
const GUIDES = [
guide("food", "Food safety in an emergency", "What to eat first, what to keep, what to throw out", [
 sec("How long food stays cold", "hc", [
  "Keep the fridge and freezer shut. A closed fridge stays cold for about 4 hours.",
  "A full freezer keeps food frozen for about 48 hours. A half-full one lasts about 24 hours.",
  "A fridge should be at 4°C or colder and a freezer at -18°C or colder. Keep a cheap thermometer in each, so you know instead of guessing.",
  "Don't put food outside in winter. Sun can thaw it and animals can get at it. If a friend has power, move it there."]),
 sec("What to eat first", "peel", [
  "Start with what's in the fridge, in the first few hours.",
  "Next use the freezer, while the food still has ice crystals in it.",
  "Leave cans, dried food and the emergency kit for last."]),
 sec("Throw out", "fs", [
  "Throw these out if they've been above 4°C for more than 2 hours:",
  "• Meat, chicken, fish and seafood, raw or cooked, including cold cuts, bacon and hot dogs",
  "• Milk, cream, yogurt, soft cheese and shredded cheese",
  "• Eggs and anything made with eggs",
  "• Opened baby formula",
  "• Leftovers, soup, gravy, and cooked rice, pasta, potatoes and vegetables",
  "• Cut fruit and cut vegetables",
  "• Pizza with toppings",
  "Never taste food to find out if it's safe. Food can make you sick and still look and smell normal."]),
 sec("Safe to keep", "fs", [
  "These are fine after hours without a fridge:",
  "• Hard cheese such as cheddar, Swiss and Parmesan, plus processed cheese",
  "• Butter and margarine",
  "• Whole, uncut fruit and vegetables",
  "• Bread, bagels, muffins, tortillas and plain cakes",
  "• Peanut butter, jam, ketchup, mustard, pickles, olives, and soy and barbecue sauce",
  "• Opened juice and vinegar-based salad dressing",
  "Opened mayonnaise and tartar sauce should go if they've been warm, above 10°C, for more than 8 hours."]),
 sec("Can thawed food be frozen again?", "hc", [
  "Yes, if it still has ice crystals or is as cold as it would be in the fridge. It may not taste as good.",
  "Throw it out if it has been at room temperature for 2 hours or more, or if the colour or smell is off.",
  "Throw out melted ice cream."]),
 sec("Cooking temperatures", "temp", [
  "Check the thickest part with a digital thermometer.",
  "• Ground beef, pork, veal and lamb, including burgers and sausages: 71°C",
  "• Pork chops and roasts: 71°C",
  "• Chicken and turkey pieces, and ground chicken or turkey: 74°C",
  "• Whole chicken or turkey: 82°C",
  "• Fish: 70°C",
  "• Leftovers, hot dogs, casseroles and egg dishes: 74°C",
  "Bacteria grow quickly between 4°C and 60°C. Eat or chill cooked food within 2 hours. With no fridge, cook only what you'll eat at that meal."]),
 sec("Cans, jars and botulism", "bot", [
  "Don't eat from a can that is bulging, leaking or badly dented, or a jar with a bulging lid. Don't taste it to check.",
  "Botulism is rare but can kill, and it doesn't change how food looks, smells or tastes.",
  "Signs usually start 12 to 36 hours after eating: blurred or double vision, a dry mouth, trouble swallowing or speaking, and weak muscles. Call 911.",
  "Never give honey to a baby under one, because of infant botulism. A swallowed button battery is the one exception; see the battery card."]),
 sec("Food after a flood", "hc", [
  "Throw out any food that flood water may have touched, and any container that leaks, is swollen, dented or punctured.",
  "Wash counters, dishes and cutting boards with soap and hot water. Then wipe them with 5 ml (1 teaspoon) of plain household bleach in 750 ml (3 cups) of water, leave it a few minutes, rinse and air dry.",
  "Add the bleach to the water, not the water to the bleach."]),
 sec("Feeding a baby", "hc", [
  "Keep breastfeeding if you are. It needs no clean water or power.",
  "Ready-to-use formula is the best kind for the kit, because it needs no water.",
  "Never make formula with water that might be contaminated. Use bottled water, or water you've boiled and cooled.",
  "Throw out opened formula that has been warm for more than 2 hours."]),
 sec("If someone gets food poisoning", "skd", [
  "Most people get cramps, vomiting, diarrhea or a fever, and recover at home with rest and fluids.",
  "Give small sips often. For children use an oral rehydration drink, 5 to 10 ml every five minutes.",
  "Get medical care for blood in the vomit or diarrhea, not being able to keep fluids down, very little pee, unusual sleepiness, or a baby, an older person or someone pregnant who is getting worse.",
  "Call 911 for blurred vision, trouble swallowing or weak muscles. That could be botulism."])
]),
guide("poison", "Poisoning: what to do and how to prevent it", "Medicine, cleaners, batteries, plants, fumes", [
 sec("What to do first", "opc", [
  "Call 911 if they've collapsed, are having a seizure or are struggling to breathe.",
  "Otherwise call the poison centre at 1-844-764-7669. It's free and open at any hour. Don't wait for symptoms.",
  "Have the package with you. They'll ask what it was, how much, when, and the person's age and weight.",
  "Don't make them throw up unless the poison centre tells you to.",
  "If you're told to go to the hospital, bring the package or a photo of it."]),
 sec("Swallowed, on the skin, in the eyes or breathed in", "opc", [
  "Swallowed: if they're awake and can swallow, give sips of water. Don't do this for a battery.",
  "On the skin: take off the clothes it touched and rinse with lukewarm water.",
  "In the eyes: rinse with lukewarm water. Don't force the eye open.",
  "Breathed in: get them to fresh air, but don't put yourself in danger.",
  "Then call the poison centre in every case."]),
 sec("Swallowed battery", "bat", [
  "Go to the nearest emergency department now, even if they seem fine. A button battery can burn through a child's throat in 2 hours.",
  "For a child over 12 months who can swallow, give 2 teaspoons of honey every 10 minutes on the way, up to 6 times. Don't delay leaving to look for honey.",
  "Give nothing else to eat or drink, and don't make them throw up.",
  "For a baby under one, call the poison centre on the way and ask about honey. The Canadian Paediatric Society says its benefit outweighs the risk in this one situation.",
  "Button batteries are in remotes, key fobs, toys, watches, thermometers and singing cards."]),
 sec("Cleaning products that must not be mixed", "chem", [
  "Never mix bleach with anything but water.",
  "• Bleach with ammonia, found in some glass cleaners, makes a toxic gas.",
  "• Bleach with an acid, such as vinegar or some toilet bowl and rust cleaners, makes chlorine gas.",
  "If you've mixed them, leave the room, close the door behind you, and get fresh air. Call the poison centre, or 911 if anyone is having trouble breathing.",
  "Keep cleaners in their own containers, never in a drink bottle."]),
 sec("Carbon monoxide", "tor", [
  "You can't see or smell it. The early signs are a headache, dizziness, nausea and tiredness, often in several people at once.",
  "Get everyone out to fresh air and call 911.",
  "Never use a barbecue, camp stove, propane or kerosene heater or generator indoors. That includes a garage and an enclosed balcony.",
  "Keep a working carbon monoxide alarm with a battery backup outside the bedrooms."]),
 sec("What children get into", "par", [
  "• Medicine and vitamins, including anything in a visitor's purse",
  "• Cannabis edibles, which look like candy",
  "• Laundry and dishwasher pods, bleach and drain cleaner",
  "• Alcohol, mouthwash and hand sanitizer",
  "• Vaping liquid and cigarettes",
  "• Windshield washer fluid and antifreeze",
  "Keep them up high and locked, in their own containers. An outage or a move is when things get left out, so check the go-bag and the kit too."]),
 sec("Plants, berries and wild mushrooms", "par", [
  "Never eat a wild mushroom or a berry you don't know. Poisonous mushrooms can look just like safe ones, and cooking doesn't fix that.",
  "If someone has eaten one, call the poison centre right away, even if they feel well. Some of the worst mushrooms take many hours to cause symptoms.",
  "Keep a piece of the plant or mushroom, or take a photo of it, for the poison centre."])
]),
guide("water", "Finding, storing and treating water", "How much you need, where to get it, how to make it safe", [
 sec("How much you need", "hc", [
  "Plan on 4 litres for each person each day: 2 litres to drink and 2 for cooking and washing. For four people over three days, that's 48 litres.",
  "Allow more in hot weather, for anyone who is sick or breastfeeding, and for pets.",
  "Don't ration drinking water. Drink what you need today, and look for more."]),
 sec("Storing water", "hc", [
  "Sealed bottled water is easiest. Keep some in small bottles you can carry down the stairs.",
  "To store tap water, use clean food-grade containers with tight lids. Don't reuse milk jugs, which are hard to get clean.",
  "Write the date on them. Keep them somewhere cool and dark, away from gas and cleaners, and replace the water once a year.",
  "When a storm is coming or the power goes out, fill pots, bottles and the bathtub right away. In a tall building the taps can stop when the pumps lose power. Use the bathtub water for flushing and washing, and never leave a small child near a full tub."]),
 sec("Finding water at home when the taps stop", "ak", [
  "If the taps stop, there is still water in your home. These are safe if the water was clean when it went in:",
  "• Melted ice cubes",
  "• The hot water tank, if your home has its own. Turn off its power or gas first, let it cool, and drain it from the tap at the bottom",
  "• The liquid in canned fruit and vegetables",
  "• The toilet tank, not the bowl, if you don't use a tank cleaner. Boil it before drinking",
  "Don't drink from the toilet bowl, radiators, the heating boiler or a waterbed. They can hold chemicals that boiling won't remove."]),
 sec("Finding water outside", "ak", [
  "Rain, streams, lakes and clean snow can all be used, but treat every drop first.",
  "Choose clear, moving water over still water. Stay away from water with an odd colour or smell, an oily film, or dead fish.",
  "Melt snow before you drink it. Eating snow cools your body down. Take fresh white snow, away from roads and buildings, and boil it.",
  "Never use flood water. It can hold sewage and fuel."]),
 sec("Boiling, the best method", "cdc", [
  "If the water is cloudy, let it settle and pour off the clear part, or strain it through a clean cloth, paper towel or coffee filter.",
  "Bring it to a full rolling boil for 1 minute. Above about 2,000 metres, boil it for 3 minutes.",
  "Let it cool with the lid on, and store it in clean, covered containers.",
  "Boiling kills bacteria, viruses and parasites. It doesn't remove fuel or chemicals."]),
 sec("Bleach, if you can't boil", "cdc", [
  "Use plain, unscented household bleach. Check the label for 5% to 9% sodium hypochlorite. Don't use scented, colour-safe or splashless bleach.",
  "Add 2 drops to each litre of clear water. Use 4 drops if the water is cloudy or very cold.",
  "Stir it and wait at least 30 minutes. It should smell slightly of bleach.",
  "Bleach kills most bacteria and viruses, but not every parasite, so boil lake or river water if you possibly can."]),
 sec("Filters and purifying tablets", "cdc", [
  "Tablets work well and are light to pack. Follow the time and dose on the package.",
  "A fridge or jug filter improves the taste. It doesn't make unsafe water safe.",
  "A camping filter removes parasites, and some remove bacteria. Most don't remove viruses, so filter first, then boil or use tablets."]),
 sec("When not to treat it", "cdc", [
  "If the water might hold fuel, chemicals or something radioactive, don't drink it. Boiling, bleach and most filters won't fix that. Use bottled water.",
  "If the city says do not drink or do not use, that's stricter than a boil water advisory. Follow it exactly."]),
 sec("During a boil water advisory", "hc", [
  "Use boiled or bottled water for drinking, brushing teeth, baby formula, ice, washing fruit and vegetables, and pets.",
  "Adults can shower if they keep the water out of their mouths. Give small children a sponge bath.",
  "When it's lifted, run each cold tap for a minute, and throw out ice and drinks made during the advisory."])
]),
guide("warm", "Staying warm", "At home with no heat, outside, and stuck in a car", [
 sec("At home with no heat", "win", [
  "Pick one small room, on the sunny side if you can, and have everyone live and sleep in it. Close the doors to the rest.",
  "Roll towels along the door. Cover the windows with blankets at night and open the curtains when the sun is on them.",
  "Put mattresses, rugs or cardboard on the floor. A tent or a blanket over a table holds body heat, and kids like it.",
  "Sleep close together. Wear a hat, socks and loose layers to bed.",
  "A home holds its heat for several hours, so keep the outside doors shut.",
  "If it keeps getting colder, leave while it's still easy. Go to friends or family, or call 311 for a warming centre."]),
 sec("Heating safely", "tor", [
  "Never use a barbecue, camp stove, oven, or propane or kerosene heater indoors unless the maker says it's for indoor use. They give off carbon monoxide and start fires.",
  "Keep an electric space heater at least 1 metre from bedding and curtains. Plug it straight into the wall, and turn it off when you sleep.",
  "A hot water bottle warms a bed safely. Wrap it in a towel, and don't use one with a baby.",
  "Check that the carbon monoxide alarm works on its battery."]),
 sec("Dressing for the cold", "gen", [
  "Wear three loose layers: one that moves sweat away, one that's warm, such as wool or fleece, and one that stops wind and water. Avoid cotton next to the skin.",
  "Cover your head, neck and ears. Mitts are warmer than gloves.",
  "Stay dry. Change wet socks and mitts right away, and open a layer before you start to sweat.",
  "Boots shouldn't be tight. Squeezed feet get cold faster."]),
 sec("Food and drink", "gen", [
  "Eat regularly. Your body burns food to make heat, and a snack before bed helps you sleep warm.",
  "Drink even if you aren't thirsty. Warm, sweet drinks help.",
  "Don't drink alcohol to warm up. It makes you feel warm while your body loses heat."]),
 sec("Signs someone is too cold", "cold", [
  "Shivering, tiredness, clumsy hands, slurred speech, confusion and drowsiness are signs of hypothermia. Call 911.",
  "In a baby, look for cold, red skin and very low energy.",
  "Get them somewhere warm, take off wet clothes, wrap them in blankets, and warm the chest first. Skin to skin under a blanket works well.",
  "Give warm, sweet drinks only if they're wide awake. Handle them gently."]),
 sec("Frostnip and frostbite", "cold", [
  "Frostnip is red or pale skin that's still soft, with tingling or numbness. Get inside, take off anything tight, and warm the part against skin, such as in an armpit.",
  "Frostbite is white or greyish-yellow skin that feels hard or waxy and has gone numb. It needs medical care.",
  "Warm frostbite in warm, not hot, water or with body heat, and only if it won't freeze again.",
  "Don't rub it, don't use snow, and don't use a heating pad or stove, because numb skin burns easily. Don't walk on frostbitten feet if you can help it."]),
 sec("Stuck in a car in a winter storm", "qc", [
  "Stay with the car unless you can clearly see shelter close by. Call for help and turn on the hazard lights.",
  "Clear snow away from the exhaust pipe, and check it again each time before you start the engine. A blocked pipe fills the car with carbon monoxide.",
  "Open a window a little on the side away from the wind. Run the engine for about 10 minutes every half hour.",
  "Tie something bright to the antenna or a window. Move your arms and legs often, and don't all sleep at the same time.",
  "Keep a car kit: blankets, hats and mitts, a shovel, a flashlight, snacks, water, a phone charger, and sand or kitty litter."]),
 sec("Keeping pipes from freezing", "win", [
  "Let a tap run at a trickle, and open the cupboards under sinks on outside walls.",
  "If a pipe freezes, open the tap and warm the pipe with a hair dryer or warm wet towels, starting near the tap. Never use a flame.",
  "If a pipe bursts, shut off the water to your unit and call the building."])
]),
guide("power", "Light, power and cooking without electricity", "Saving your phone, cooking safely, what to unplug", [
 sec("In the first ten minutes", "tor", [
  "Turn off the stove, oven, space heaters, irons and anything else that was running, so nothing starts a fire when the power returns.",
  "Unplug computers and TVs. Leave one light on so you'll know when it's back.",
  "Fill containers with water while the taps still run.",
  "Report it to Toronto Hydro at 416-542-8000 and press 1.",
  "Stay out of the elevator, even if it's working."]),
 sec("Light", "gen", [
  "Use flashlights, headlamps or battery lanterns. A headlamp for each person is best, and a flashlight pointed at a jug of water lights a room.",
  "Avoid candles. If you must use one, put it in a deep, sturdy holder, away from kids, pets and curtains, and never leave it burning when you leave the room or sleep."]),
 sec("Making a phone last", "gen", [
  "Turn on battery saver, turn the screen down, and close apps. Use airplane mode between checks.",
  "Text instead of calling. A text often gets through when a call can't, and it uses less power.",
  "Charge from a power bank, a laptop or the car. Never run a car in a garage to do it.",
  "Write the important numbers on paper.",
  "A battery or wind-up radio gives you news when the phone is dead. So does a car radio."]),
 sec("Eating and cooking", "tor", [
  "Eat food that needs no cooking first. Have a manual can opener.",
  "Barbecues and camp stoves are for outside only, well away from doors and windows. Most condos don't allow them on balconies, so check your building's rules before you need to.",
  "Cook only what you'll eat right away."]),
 sec("Generators", "hyd", [
  "Run a generator outdoors only, well away from open windows and doors.",
  "Plug appliances straight into it. Never connect it to your home's wiring, which can kill a line worker.",
  "Let it cool down before you add fuel."]),
 sec("In a tall building", "hprep", [
  "Expect no elevators, dim halls, and possibly no water. The pumps that push water to upper floors need power.",
  "Keep a flashlight by the door for the stairs, and a few days of water in the unit, not only in the basement locker.",
  "The garage door may not open. Ask the building now how to open it by hand.",
  "Check on neighbours who can't manage the stairs."]),
 sec("Medicine and medical equipment", "tor", [
  "If someone uses powered medical equipment, tell Toronto Hydro ahead of time and have a backup battery and a plan to leave early.",
  "Ask your pharmacist how long insulin and other refrigerated medicine can stay out."]),
 sec("When the power returns", "hyd", [
  "Turn on the heat and the fridge first. Wait 10 to 15 minutes before you plug in the rest.",
  "Check the food before you eat it. If in doubt, throw it out.",
  "Stay at least 10 metres from any wire that's down, and out of a flooded room with outlets or appliances in it."])
]),
guide("cool", "Staying cool in a heat wave", "Keeping a home and people cool", [
 sec("Keeping cool at home", "heat", [
  "Close blinds and curtains while the sun is on them. Open the windows at night if it's cooler outside.",
  "Don't use the oven. Eat cold meals.",
  "Take cool showers or baths, or put a wet cloth on your neck and wrists.",
  "A fan helps you feel better, but it won't cool your body well when it's above 35°C.",
  "If you have one air conditioner, cool one room and stay in it.",
  "A high apartment or condo gets very hot. Spend part of the day somewhere air-conditioned, such as a library, mall or pool. Call 311 for cool spaces."]),
 sec("Drinking enough", "heat", [
  "Drink water before you feel thirsty. Offer it to children often.",
  "Dark pee means you need more."]),
 sec("Who to watch closely", "gen", [
  "Check often on babies, small children, older people, anyone pregnant or sick, and anyone who lives alone.",
  "Never leave a child or pet in a parked car, even for a minute."]),
 sec("When it's an emergency", "heat", [
  "Headache, nausea, dizziness, a fast heartbeat and strong thirst are signs of heat exhaustion. Move somewhere cool and drink water.",
  "Confusion, fainting, or very hot, red skin is heat stroke. Call 911, and cool them with cold water on their skin or clothes and a fan until help comes."])
]),
guide("storm", "Storms, tornadoes and floods", "Where to shelter and what to stay away from", [
 sec("Tornado warning", "torn", [
  "A watch means one could form. A warning means one has been seen or is about to happen, so take shelter now.",
  "Go to the lowest, most central room, such as a basement, bathroom, closet or hallway, with as many walls as possible between you and outside.",
  "In a high-rise, take the stairs down if there's time. If not, use an inside hallway, stairwell or bathroom on your floor. Don't use the elevator.",
  "Get under something sturdy, and cover your head and neck with your arms or a mattress.",
  "Stay away from windows, and don't open them.",
  "Outside with no shelter: lie flat in a low spot, away from cars and trees, and cover your head."]),
 sec("Thunder and lightning", "thu", [
  "If you can hear thunder, you can be struck. Go inside a building or a hard-topped car.",
  "Stay in for 30 minutes after the last thunder.",
  "Keep away from water, tall trees, metal fences and open fields."]),
 sec("Ice storm or blizzard", "win", [
  "Stay home. Charge phones, fill water containers and get out the flashlights before it hits.",
  "Stay away from trees and wires loaded with ice.",
  "Keep vents and exhaust pipes clear of snow and ice, because blocked ones let carbon monoxide build up."]),
 sec("Flood", "gen", [
  "Don't walk or drive through moving water, or into a flooded underpass. Shallow water can knock you down or float a car.",
  "Get out of basements and underground parking when heavy rain is coming in.",
  "Don't step into a flooded room if the water is near outlets or appliances. Have the power shut off first.",
  "Flood water carries sewage. Wash your hands, throw out food it touched, and use bottled water until the city says the tap is safe."]),
 sec("Water leak in a condo", "gen", [
  "Turn off the valve for that fixture, or the main valve for your unit. Find both now, before you need them.",
  "Call the concierge or property manager right away, because it's running into the units below.",
  "Move things off the floor, and keep away from outlets and cords that are wet."])
]),
guide("leave", "Leaving home or staying put", "Evacuating, sheltering in place, finding each other", [
 sec("If you're told to leave", "tor", [
  "Go when they say to go, by the route they give you.",
  "Take the go-bag, medicines, phones and chargers, ID, cash, keys, glasses, and warm clothes. For kids, take formula, diapers and something that comforts them.",
  "Take pets, with food, a leash or carrier, and their medicine.",
  "Turn off lights and appliances, except the fridge and freezer. Lock the door.",
  "Leave a note or text someone to say where you've gone.",
  "If you've nowhere to go, the City opens reception centres. Call 311."]),
 sec("If you're told to stay inside", "tor", [
  "Get everyone in, pets too. Close and lock windows and doors.",
  "If the air outside is the danger, turn off fans, heating and air conditioning, and pick an inside room with few windows.",
  "Tape or cover the vents and put wet towels along the door.",
  "Listen for updates, and stay in until officials say it's over."]),
 sec("Finding each other", "gen", [
  "Pick two meeting places now: one right outside the building, and one in the neighbourhood in case you can't get home.",
  "Choose someone outside Toronto that everyone texts. Long-distance messages often work when local ones don't.",
  "Make sure the kids know their full names, their address and a phone number. Put a card in their bags.",
  "Know the school's plan and who's allowed to pick them up."]),
 sec("Looking after the kids", "gen", [
  "Tell them simply what's happening and what you're going to do next. Keep meals and bedtime as normal as you can.",
  "Give them a job, such as holding the flashlight or looking after a smaller child's toy.",
  "Limit the news. Expect clinginess or bad sleep for a while. Talk to a doctor if it goes on for weeks."]),
 sec("Coming back", "gen", [
  "Go back only when officials say you can.",
  "If you smell gas or see damage, leave and call from outside.",
  "Take photos for insurance before you clean up. Restock the kit."])
])
];
