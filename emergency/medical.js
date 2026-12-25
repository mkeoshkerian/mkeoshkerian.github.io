// Medical care when help is slow to arrive. Replaces the medical chapter of the 2002 army manual.
// Written in plain words from the sources named in each section. Checked 22 December 2026. Not reviewed by a clinician.
const RC = "Canadian Red Cross, First Aid & CPR guide (2025)", RCU = "https://cdn.redcross.ca/prodmedia/crc/azure/documents/first-aid-program-2025/fa_cpr_learner_guide_en.pdf";
const SK = "SickKids, AboutKidsHealth";
const MEDICAL = {id: "medical", title: "Medical care when help is slow", source: "Canadian first aid and public health guidance", date: "", kind: "built-in", url: "", secs: [
 {h: "Checking someone over", src: RC, u: RCU, p: [
  "Look before you go in. Is it safe for you, what happened, and how many people are hurt?",
  "See if they respond. Then check the airway, check breathing for 5 to 10 seconds, and look for heavy bleeding. Deal with those before anything else.",
  "Once nothing is threatening their life, ask what hurts, what allergies they have, what medicine they take, what conditions they have, when they last ate and what happened. Write it down for the paramedics.",
  "Check them over from head to toe. Every few minutes, check again that they're awake and breathing normally, and look at their skin colour."]},
 {h: "Cuts and scrapes", src: RC, u: RCU, p: [
  "Press on the cut with a clean cloth if it's bleeding much.",
  "Rinse the wound under clean running water for 5 minutes. In an outage, use drinking water, bottled or boiled and cooled.",
  "Cover it with a clean bandage. Change the bandage when it gets wet or dirty.",
  "For a splinter, pull the exposed end out with clean tweezers, then treat it as a cut.",
  "Get it seen if it gapes open, won't stop bleeding, is deep or dirty, or came from a bite."]},
 {h: "Infected wound", src: RC, u: RCU, p: [
  "Look at any open wound every day. Redness, swelling or discharge in the days after an injury can mean infection.",
  "Get medical attention if you see those signs. Go sooner if the redness is spreading, the pain is getting worse, or the person has a fever.",
  "Don't use leftover antibiotics. Call 811 or a pharmacist if you can't get to a clinic."]},
 {h: "Nosebleed", src: RC, u: RCU, p: [
  "Sit them down with the head tipped slightly forward, so blood doesn't run down the throat.",
  "Pinch the nostrils shut for 10 to 15 minutes without letting go to check.",
  "Call 911 if it's still bleeding after 15 minutes."]},
 {h: "Broken bones, sprains and strains", src: RC, u: RCU, p: [
  "Rest it. Have them sit or lie comfortably and stop using the part.",
  "Keep it still. If you can't tell whether it's broken or sprained, treat it as broken.",
  "Cool it with a cold pack wrapped in a towel for up to 20 minutes of every hour. Snow in a bag works.",
  "Raise it, if that doesn't make the pain worse.",
  "Call 911 if bone is showing, the limb is bent the wrong way, they can't move it, it's cold or numb below the injury, or the pain is severe."]},
 {h: "Making a splint or sling", src: RC, u: RCU, p: [
  "Splint a broken bone only if you have to move the person or help is a long way off. Leave the limb in the position you found it.",
  "Before you start, feel the skin below the injury and look at its colour, so you can tell if something changes.",
  "Use something stiff, such as a rolled magazine or a board. It should reach past the injury above and below. Pad it with clothing and tie it firmly.",
  "Check the skin below again. If it has gone cold, pale or numb, loosen the ties.",
  "For a sling, have them hold the arm across the chest. Slide a triangle of cloth under the arm, bring the bottom corner up over the shoulder on the hurt side and tie it behind the neck. Then tie a wide band around the arm and chest to keep it still."]},
 {h: "Neck or back injury", src: RC, u: RCU, p: [
  "Suspect this after a fall, a car crash or a hard blow to the head. Call 911.",
  "Tell them to keep as still as they can. If they can't hold their head up, support it with your hands in the position you found it.",
  "Move them only if staying put is more dangerous, such as in a fire."]},
 {h: "Something in the eye", src: RC, u: RCU, p: [
  "Have them blink several times. If that doesn't work, rinse gently with running water.",
  "If it's still there, get medical attention. Don't rub the eye.",
  "For a chemical, rinse for at least 15 minutes with the water running away from the good eye, and call 911.",
  "If something is stuck into the eye, leave it there, keep them still and call 911."]},
 {h: "Knocked-out tooth", src: RC, u: RCU, p: [
  "Have them bite on a clean dressing to stop the bleeding.",
  "Pick the tooth up by the crown, the part you normally see. Don't touch or scrub the root.",
  "Keep it in whole milk, egg white or coconut water, and get to a dentist quickly with the tooth.",
  "Call 911 if a hard blow to the head or face caused it."]},
 {h: "Insect stings", src: RC, u: RCU, p: [
  "Scrape the stinger away, then put on a cold pack wrapped in a thin towel.",
  "Watch for swelling of the face or throat, hives or trouble breathing. That's a severe allergic reaction: use an epinephrine auto-injector and call 911."]},
 {h: "Removing a tick", src: "Government of Canada, how to remove a tick", u: "https://www.canada.ca/en/public-health/services/diseases/ticks-tick-borne-diseases/remove-tick.html", p: [
  "Do it as soon as you find it. The sooner a tick is off, the lower the chance of infection.",
  "Use clean, fine-point tweezers. Grip the head as close to the skin as you can and pull slowly straight out. Don't twist or squeeze it.",
  "Wash the bite with soap and water or alcohol sanitizer.",
  "Don't use a match, nail polish or petroleum jelly.",
  "Keep the tick in a sealed container and note the date. See a health-care provider if you can't get it out, or if a rash, fever or illness follows in the next few weeks."]},
 {h: "Animal and snake bites", src: RC, u: RCU, p: [
  "Get away from the animal. Don't try to catch it.",
  "Wash the wound with clean water, cover it and watch for infection.",
  "Get medical attention if the animal is wild, a stray, unknown to you or acting strangely, because of rabies.",
  "For a snake bite, call 911. Keep them still with the bite level with the heart, take off rings and tight clothing, and wash and cover the wound. Don't cut it, suck it or tie it off."]},
 {h: "Poison ivy", src: RC, u: RCU, p: [
  "Wash the skin and the clothes that touched the plant.",
  "Calamine lotion or a similar cream helps with the itch, and so can an antihistamine tablet.",
  "See a health-care provider if the rash is severe, or on the face or groin."]},
 {h: "Fever in a child", src: SK, u: "https://www.aboutkidshealth.ca/fever", p: [
  "A temperature of 38°C or higher is a fever.",
  "Dress them lightly and give extra to drink. How they seem matters more than the number. Sponging with water doesn't help much.",
  "Acetaminophen or ibuprofen can make them more comfortable. The amount depends on the child's weight and the product, so follow the chart on the package or ask a pharmacist.",
  "Never give a child ASA (Aspirin) for a fever unless a doctor says to. Check with a provider before giving a baby under 3 months any fever medicine.",
  "Go to emergency for a fever in a baby under 3 months, or in any child who is hard to wake, confused, has a stiff neck, is struggling to breathe, has a seizure, has purple spots that don't fade when pressed, has pale, grey or blotchy skin, won't move an arm or leg normally, or can't keep fluids down.",
  "See a provider within a day or two if the child is 3 to 6 months old, has had a fever for more than 3 days, has ear or throat pain or pain when peeing, or the fever went away for a day and came back."]},
 {h: "Vomiting, diarrhea and dehydration in children", src: SK, u: "https://www.aboutkidshealth.ca/dehydration", p: [
  "Signs of dehydration are a dry mouth, less or darker pee, no tears, sunken eyes, low energy, and in a baby a sunken soft spot.",
  "Give small amounts often: 5 to 10 ml, which is 1 to 2 teaspoons, every five minutes. Give more as they keep it down.",
  "Use an oral rehydration drink such as Pedialyte, diluted apple juice or whatever they'll take. Plain water isn't enough by itself, because it has no sugar or salt.",
  "Keep breastfeeding or giving formula. Don't water down formula or milk.",
  "Don't give children over-the-counter medicine for vomiting or diarrhea.",
  "Go to emergency if there's blood in the vomit or diarrhea, the vomit is green, they refuse to drink, they're very sleepy or very irritable, or there's no pee for 6 hours in a baby or 12 hours in a child."]},
 {h: "Making a rehydration drink", src: "World Health Organization, oral rehydration solution", u: "https://applications.emro.who.int/docs/WHOEMCSR594E-eng.pdf", p: [
  "Packets or bottles from a pharmacy are better. Make your own only if you can't get them. Keep some packets in the kit.",
  "Stir 6 level teaspoons of sugar and half a level teaspoon of salt into 1 litre of safe drinking water until they dissolve.",
  "Measure carefully. Too much salt is dangerous, most of all for a small child.",
  "Take small sips often. Make a fresh batch every day."]},
 {h: "Heat exhaustion", src: RC, u: RCU, p: [
  "Get them out of the heat, loosen tight clothing and have them lie down.",
  "Cool them: wet their clothes or a towel and fan them, or put cold packs in the armpits and on the chest.",
  "Give a cool drink if they're alert.",
  "Call 911 if they're vomiting, dizzy or confused. That can be heat stroke."]},
 {h: "Shock", src: RC, u: RCU, p: [
  "After a serious injury, bleeding or allergic reaction, a person can turn pale, cold and sweaty, with fast breathing, and become restless or confused.",
  "Call 911. Treat the cause, such as the bleeding.",
  "Keep them lying down, still and warm. Stay with them and keep checking that they're breathing."]},
 {h: "Toilets and washing with no water", src: "Washington County, Oregon, disaster sanitation", u: "https://washingtoncountyor.gov/take5/disaster-sanitation", p: [
  "Don't flush if the building's drains or pumps are out. In a tall building it can back up into the units below.",
  "Use two buckets with lids: one for pee and one for poo. Line the poo bucket with heavy bags. Toilet paper goes in the poo bucket.",
  "After each use, cover poo with dry material such as sawdust, shredded paper or cat litter.",
  "Stop at half full. Double-bag it and keep it away from food, water, pets and other garbage until the city says what to do with it.",
  "Wash your hands with soap and water, or use hand sanitizer with at least 60% alcohol, after the toilet and before touching food. That stops most of the stomach illness that follows a disaster."]},
 {h: "Medicines in an emergency", src: SK, u: "https://www.aboutkidshealth.ca/fever", p: [
  "Read the package every time. Children's doses go by weight, and different products have different strengths.",
  "Write down what you gave, how much and when, so no one gives it twice.",
  "Many cold and flu products already contain acetaminophen or ibuprofen. Don't give both the cold product and the plain medicine without checking.",
  "Keep a list of everyone's prescriptions and allergies on the family card. In a long emergency, a pharmacist can often help with a refill.",
  "For a possible overdose, call the poison centre at 1-844-764-7669 right away, even if they seem fine."]},
 {h: "Helping someone who is panicking or in distress", src: RC, u: RCU, p: [
  "Move somewhere quieter if you can. Speak slowly, and tell them who you are and that you'll stay.",
  "Listen without judging, and don't argue with how they feel.",
  "Help them reach family, a doctor or a support line. In Ontario, call 811 for a nurse or 211 for local services.",
  "If they might hurt themselves or someone else, call 911. For thoughts of suicide, call or text 9-8-8 at any hour."]}
]};
