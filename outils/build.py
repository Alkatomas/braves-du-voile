import json, re, html
exec(open('desc.py').read())
data=open('/home/claude/hds/data.js').read()
NAMES={int(a):(b,c,int(r)) for a,b,c,r in re.findall(r'^\s*\[(\d+), "([^"]+)", "(\w)", (\d)',data,re.M)}
def line(sp,el,desc):
    s=desc
    if SP.get(sp): s+=f". Species: {SP[sp]}"
    return s+f". Color accents: {ELC[el]}."
COMMON=("Pixel art character sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image (but different characters).\n"
"{N} DIFFERENT characters arranged in a {G} grid, clearly separated by white space, each one full body, three-quarter view, body AND head both facing right, same scale for all, nothing overlapping.\n"
"Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.\n"
"Setting: science fiction, no medieval or fantasy elements.\n"
"Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.\n")
NEG="Avoid: text, letters, numbers, watermark, frames, extra characters, cropped feet, characters touching each other, 3D render, photo, blur, smooth gradients."
POS=["Top-left","Top-right","Bottom-left","Bottom-right"]
sheets=[]
# lineage sheets
sp,el,st=LIN[5]
sheets.append({"title":"Syntara — lignée 4★ → 6★","ids":[[5,4],[5,5],[5,6]],"grid":"1x3 (left to right: stage 1, 2, 3)","lines":[("Left",line(sp,el,st[0])),("Center",line(sp,el,st[1])),("Right",line(sp,el,st[2]))],"lin":True})
sp,el,st=LIN[103]
ent=[("Top-left",line("", "D", st[0])),("Top-right",line("","D",st[1])),("Bottom-left",line(*D[16])),("Bottom-right",line(*D[19]))]
sheets.append({"title":"Entités : Augure, Augurd, Écho du Souffle, Vhel'Ashka","ids":[[103,3],[103,4],[16,0],[19,0]],"grid":"2x2","lines":ent})
prio=[7,13,101,102, 4,6,9,10, 11,15,20,17, 18,21,22,23, 24,25,26,27, 28,29,30,31, 32,33,34,35, 36,37,38,39, 40,41,42,43, 44,45,46,47, 48,49,50,108,
      107,109,51,52, 53,54,55,56, 57,58,59,60, 61,62,63,64, 65,67,68,69, 70,71,72,73, 74,75,76,77, 78,80,81,82, 83,84,85,86, 87,88,89,90, 91,92,93,94, 95,96,97,98, 99,100,104,105, 106]
done=set(prio)|{5,16,19,103,1,2,3,8,12,14,79,114,115}
missing=[i for i in NAMES if i not in done and i in D]
assert not missing, missing
groups=[prio[k:k+4] for k in range(0,len(prio)-5,4)]
groups+= [prio[-5:-2], prio[-2:]]
for grp in groups:
    sheets.append({"title":", ".join(NAMES[i][0] for i in grp),"ids":[[i,0] for i in grp],"grid":"2x2" if len(grp)==4 else f"1x{len(grp)}",
                   "lines":[(POS[j] if len(grp)==4 else (["Left","Center","Right"] if len(grp)==3 else ["Left","Right"])[j],line(*D[i])) for j,i in enumerate(grp)]})
for n,s in enumerate(sheets,1):
    N=len(s["lines"]); s["n"]=n
    s["prompt"]=COMMON.format(N={2:"TWO",3:"THREE",4:"FOUR"}[N],G=s["grid"])+("\nThe three are evolution stages of the SAME character: keep the face and body identical, only the outfit and aura evolve.\n" if s.get("lin") else "\n")+"\n".join(f"{p}: {t}" for p,t in s["lines"])+"\n\n"+NEG
DONE={27,25,24,23,22,21,20,19,18,17,16,15,14,13,12,11,10,9,1,2,3,4,5,6,7,8,26,"S","E","Z"}
for x in sheets: x["done"]=x["n"] in DONE

EXTRA=[
 {"n":"J","title":"Joss — lignée 2★ → 6★","done":True,"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image.
FIVE evolution stages of the SAME character in ONE row, left to right, each full body, three-quarter view, body AND head facing right, plain flat pure white background, no text, clearly separated.
Joss, a Brasiard (bronze-red skin with faint glowing ember cracks) from the Amedda clan, growing up from boy to giant. Color accents: red-orange fire.
1: young teen, the same oversized clan armor now fits a bit better, helmet still slightly too big, proud.
2: older teen squire, armor adjusted with straps, a small energy shield, determined.
3: young adult warrior, armor fitting perfectly, tall and strong, ember cracks glowing brighter.
4: imposing clan shield-bearer, heavier armor, large tower shield of glowing embers, protective stance.
5: a colossal giant towering over everyone, massive armor, and the ORIGINAL small childhood helmet now comically too small perched on top of his huge head, proud grin.
Avoid: text, extra characters, cropped feet, blur, 3D render."""},
 {"n":"Lignée Caillou","title":"Caillou — lignée 2★ → 6★ (joins son image actuelle)","done":__import__("os").path.exists("/home/claude/hds/sprites/u100-6.png"),"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same pebble as the attached reference image.
FIVE evolution stages of the SAME small grey round pebble with two tiny dot eyes, in ONE row, left to right, clearly separated by white space, three-quarter view, facing right, plain flat pure white background, no text.
It always stays a small pebble: no arms, no legs, no mouth, never a creature or a golem. Only its accessories, aura and presence grow, more and more absurdly epic. Each stage slightly bigger than the previous one. Color accents: warm brown and green earth.
1 (Mira's pebble): a cute little face lovingly painted on it with a white smile, and a tiny red ribbon tied around it.
2 (philosopher pebble): tiny round glasses perched on it, a small laurel wreath on top, a little thought bubble with a question mark, wise expression.
3 (gravity pebble): floating slightly above the ground, three tiny pebbles orbiting around it, faint concentric gravity rings, very serious dot eyes.
4 (the pebble you catch): mid-air, glowing softly, golden motion trails behind it as if just thrown, sparkles, a tiny heroic red cape fluttering.
5 (the original pebble), ultimate form: a primordial cosmic stone, galaxy and starlight veins glowing inside the grey rock, a small radiant halo, orbiting tiny planets, divine light, and yet still the same cute two dot eyes, deadpan.
Avoid: text, arms, legs, mouth, extra characters, blur, 3D render."""},
 {"n":"Novice Fréa","title":"Novice Fréa — personnage seul (oubliée des planches)","done":__import__("os").path.exists("/home/claude/hds/sprites/u66.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style as the attached reference image (but a different character).
ONE single character, full body, three-quarter view, body AND head both facing right.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Novice Fréa: a young human woman, novice healer of the Lucens, an order of light from the monastery planet Eralith. Simple white and pale gold novice robe, a bit too big for her, a small glowing light orb floating above her open palm, a satchel stuffed with notes and a stylus behind her ear, curious wide eyes, head slightly tilted as if about to ask yet another question. Color accents: white and warm gold light.
Avoid: text, letters, numbers, watermark, frames, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Kael de Noël","title":"Kael seul · joins « Ref Kael.png » (déjà en jeu, à refaire si tu veux mieux)","done":__import__("os").path.exists("/home/claude/hds/sprites/u110.png") or __import__("os").path.exists("/home/claude/hds/sprites/u110-4.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image.
ONE single character, full body, three-quarter view, body AND head both facing right.
Keep his identity exactly as in the reference: young human man, messy chestnut-brown hair, brown eyes, determined look, brown leather jacket over a dark shirt, dark cargo pants with many pouches, fingerless gloves, heavy boots, his pistol.
Christmas version: a red Santa hat with white fur trim and pompom on his messy hair, a long red knitted scarf with white snowflake pattern, and a big patched burlap sack full of wrapped presents slung over his shoulder, wrapped in a string of tiny glowing fairy lights. Warm confident half smile. Color accents: red-orange fire.
Science fiction setting, no medieval elements. The outfit looks handmade and patched, a poor smugglers' Christmas, not luxurious.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients, black hair, beard."""},
 {"n":"Mira de Noël","title":"Mira seul · joins « Ref Mira.png »","done":__import__("os").path.exists("/home/claude/hds/sprites/u111.png") or __import__("os").path.exists("/home/claude/hds/sprites/u111-4.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image.
ONE single character, full body, three-quarter view, body AND head both facing right.
Keep her identity exactly as in the reference: young human woman, long vivid red hair in a single thick braid over her shoulder, green eyes, freckles, determined frown, athletic build, worn beige combat gear with grey armor pieces, her heavy rifle.
Christmas version: a red Santa hat with white fur trim and pompom slightly askew on her red hair, a red and white knitted scarf, a short padded winter jacket over her combat gear, a string of tiny glowing fairy lights wrapped around the rifle strap, and in her free hand a small pebble wrapped in shiny gold gift paper with a red bow, raised as if about to throw it. Color accents: white and warm gold light.
Science fiction setting, no medieval elements. The outfit looks handmade and patched, a poor smugglers' Christmas, not luxurious.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients, black hair, green skin."""},
 {"n":"Alesha de Noël","title":"Alesha seul · joins « Ref Alesha.png »","done":__import__("os").path.exists("/home/claude/hds/sprites/u112.png") or __import__("os").path.exists("/home/claude/hds/sprites/u112-4.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image.
ONE single character, full body, three-quarter view, body AND head both facing right.
Keep her identity exactly as in the reference: frail young Sorynth girl with pale green skin, shoulder-length black hair with red tips, red eyes, a red mark on her cheek, small earring, distant calm expression, her patched acoustic guitar.
Christmas version: a red knitted beanie with white snowflakes and a big white pompom, a long red knitted scarf, a red winter cloak with white fur trim over her dark clothes, the guitar decorated with a sprig of holly, a red ribbon and a string of tiny glowing fairy lights, playing it softly with a faint smile. Color accents: white and warm gold light.
Science fiction setting, no medieval elements. The outfit looks handmade and patched, a poor smugglers' Christmas, not luxurious.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients, tentacle hair, dreadlocks, human skin tone."""},
 {"n":"Grelot de Noël","title":"Grelot seul · joins « Ref Grelot.png »","done":__import__("os").path.exists("/home/claude/hds/sprites/u113.png") or __import__("os").path.exists("/home/claude/hds/sprites/u113-4.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image.
ONE single character, full body, three-quarter view, body AND head both facing right.
Keep his identity exactly as in the reference: young human kitchen boy, curly ginger hair, freckles, white headband, blue clothes under a stained cream apron, a kitchen towel at his belt, heavy boots, cheerful round face.
Christmas version: a red elf hat with a small golden bell over his headband, a red knitted sweater with white pattern under his apron now covered in cocoa stains, holding a steaming mug of hot chocolate with marshmallows in one hand and a small Christmas log cake with holly on a plate in the other, proud grin. Color accents: blue water.
Science fiction setting, no medieval elements. The outfit looks handmade and patched, a poor smugglers' Christmas, not luxurious.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Lignée Kael de Noël","title":"Formes supérieures · joins son image de Noël actuelle","done":__import__("os").path.exists("/home/claude/hds/sprites/u110-6.png"),"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, hair, skin, species and Christmas outfit base identical).
TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head facing right, same scale, each stage slightly bigger and more impressive than the previous one.
Give each stage its own dynamic, characterful pose that tells a little story (never a stiff idle stance).
Left, 5 stars (Kael, Santa of the Den): the sack now huge and overflowing with presents and scrap-built toys, a red patched coat with white fur over his leather jacket, mid-stride and laughing, throwing a wrapped present over his shoulder to someone off-screen, fairy lights trailing behind him like a comet.
Right, 6 stars, ultimate form (Kael, the Spirit of Christmas): a long crimson coat with glowing white fur trim, warm golden fire-light swirling around him into falling snowflakes and small floating presents, one hand raised as he leaps forward, the sack glowing like a lantern, confident heroic grin. Color accents: red-orange fire and warm gold.
Science fiction setting, no medieval elements; the festive magic stays a poor smugglers' handmade Christmas that grows into something wondrous.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Lignée Mira de Noël","title":"Formes supérieures · joins son image de Noël actuelle","done":__import__("os").path.exists("/home/claude/hds/sprites/u111-6.png"),"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, hair, skin, species and Christmas outfit base identical).
TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head facing right, same scale, each stage slightly bigger and more impressive than the previous one.
Give each stage its own dynamic, characterful pose that tells a little story (never a stiff idle stance).
Left, 5 stars (Mira, the snowstorm): crouched low behind a snowdrift, rifle shouldered, the gold-wrapped pebble tucked in her belt, snow swirling around her, a fierce focused frown, her red braid whipping in the wind.
Right, 6 stars, ultimate form (Mira, the Star on the tree): standing tall in a long white winter coat with gold trim, a radiant golden star-shaped light glowing above her like the top of a Christmas tree, she throws the gold-wrapped pebble which leaves a trail of golden stars, her rifle slung on her back covered in fairy lights, a rare small proud smile. Color accents: white and warm gold light.
Science fiction setting, no medieval elements; the festive magic stays a poor smugglers' handmade Christmas that grows into something wondrous.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Lignée Alesha de Noël","title":"Formes supérieures · joins son image de Noël actuelle","done":__import__("os").path.exists("/home/claude/hds/sprites/u112-6.png"),"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, hair, skin, species and Christmas outfit base identical).
THREE evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head facing right, same scale, each stage slightly bigger and more impressive than the previous one.
Give each stage its own dynamic, characterful pose that tells a little story (never a stiff idle stance).
Left, 4 stars (Alesha, winter choir): sitting on a wooden crate, playing her patched guitar, a few glowing golden music notes floating up, snow gently falling on her beanie, eyes half closed.
Center, 5 stars (Alesha, voice of the snow): standing, strumming hard, head thrown back singing, the fairy lights on her guitar glowing brighter, swirls of glowing snowflakes dancing in rhythm around her, her red winter cloak flowing.
Right, 6 stars, ultimate form (Alesha, Silent Night): floating slightly above the ground, a long white and red winter cloak spread like wings, the guitar glowing with soft golden light, a halo of tiny lights and snowflakes frozen in the air around her, serene and moving, eyes closed with a gentle smile. Color accents: white and warm gold light.
Science fiction setting, no medieval elements; the festive magic stays a poor smugglers' handmade Christmas that grows into something wondrous.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Lignée Grelot de Noël","title":"Formes supérieures · joins son image de Noël actuelle","done":__import__("os").path.exists("/home/claude/hds/sprites/u113-4.png"),"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, hair, skin, species and Christmas outfit base identical).
TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head facing right, same scale, each stage slightly bigger and more impressive than the previous one.
Give each stage its own dynamic, characterful pose that tells a little story (never a stiff idle stance).
Left, 3 stars (Grelot, pastry chef): a too-big white chef hat with a golden bell, balancing a tall stack of three Christmas log cakes on one hand and a whisk in the other, tongue out in concentration, cocoa splashes everywhere.
Right, 4 stars (Grelot, the grand feast): pushing a little patched serving cart loaded with a giant log cake, steaming mugs, cookies shaped like mékhans and a small scrap-metal Christmas tree, arms wide open as if calling everyone to the table, huge proud grin. Color accents: blue water and warm cocoa brown.
Science fiction setting, no medieval elements; the festive magic stays a poor smugglers' handmade Christmas that grows into something wondrous.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Raid · Destructeur ranimé par le Râle","title":"Boss de raid · trois phases d'armure (une image, trois versions du même mékhan) · joins un sprite d'ennemi existant comme référence de style","done":__import__("os").path.exists("/home/claude/src/in/e944.png"),"prompt":"""Pixel art boss sprite sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image (but a different character).
THREE versions of the SAME giant war mékhan side by side in ONE image, left to right, same scale, same pose, full body, three-quarter view, body AND head facing right, clearly separated by white space.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
The Destroyer: a colossal ancient war mékhan, a dead war machine from a forgotten conflict, reanimated by the Râle, an evil anti-Souffle that drains life and breath. Hunched, massive and top-heavy, it towers like a walking fortress: huge armored shoulders, one arm ending in a giant siege-hammer fist, the other in a heavy cannon, a small cold head sunk between the shoulders with a single dying ember of an eye. Rust and old battle scars everywhere. The Râle shows as a sickly dark violet and ashen grey glow leaking from every joint, like a last rattling breath, with jagged dark-violet Nihil crystals growing out of the cracks. Thin wisps of grey-violet exhaust drift from vents on its back. A menacing forward-leaning stance, about to crush.
LEFT, "Phase 1": fully armored, heavy rusted plates intact, the violet glow only visible at the joints.
CENTER, "Phase 2": several armor plates broken off or hanging by cables, sparks, the inner frame visible, more Nihil crystals bursting out, the glow stronger and the eye wider.
RIGHT, "Phase 3": almost all armor gone, a skeletal frame held together by the Râle itself, a huge cracked core of dark violet light pulsing in its open chest, crystals everywhere, the ember eye blazing. Most terrifying.
Avoid: text, letters, numbers, watermark, frames, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Syntara (refonte)","title":"Syntara · nouvelles formes 4★, 5★ et 6★ (une image, trois personnages côte à côte) · sans image de référence","done":__import__("os").path.exists("/home/claude/src/in/s909.png"),"prompt":"""Pixel art character sprites, HD-2D style like Octopath Traveler.
THREE figures side by side in ONE image, left to right, same scale, full body, three-quarter view, body AND head both facing right. Each figure is a separate pose with clear empty space between them.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction. No medieval elements.
Background: plain flat pure white, no text, no labels, no frames, nothing else in the image.
Syntara is an android, clearly NOT human: a slender feminine silhouette made of seamless matte pearl-grey alloy plates with thin glowing seams, a smooth face mask with only minimal features (no nose detail, no lips, two luminous almond-shaped eyes), elegant mechanical joints visible at the neck, elbows and knees. Her head has no real hair: a sleek sculpted head shell shaped like a swept-back hairstyle, made of smooth layered metal plates, with a few fine glowing fiber-optic strands flowing from the back like a short ponytail of light. She ALWAYS levitates a few centimeters above the ground, feet pointed down, toes not touching anything, with a faint glow under her feet.
LEFT, "Syntara, mascotte": calm and clinical, hovering upright, hands joined in front of her, head slightly tilted as if analysing the viewer, a small holographic scan grid projected from one eye. Cool cyan seams.
MIDDLE, "Syntara, secret d'État": the alloy plates partly open along her arms and back revealing intricate black-and-gold circuitry like a secret code, the fiber-optic strands spread wider, one hand raised projecting a complex Auren holographic diagram, eyes brighter. More powerful, floating a bit higher.
RIGHT, "Syntara, cœur éveillé": a warm golden light glowing at the center of her chest through translucent plates like an awakened heart, one hand resting over it, the other reaching gently forward, the face mask showing a subtle soft expression for the first time, the fiber-optic strands glowing warm gold.
All three poses must be clearly different. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Avoid: human skin, real hair, text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Vaer'Khan 5★ et 6★ (refonte)","title":"Joins son image 4★ · bras gauche rongé par le Râle, dispositif de contention","done":__import__("os").path.exists("/home/claude/src/in/h955.png"),"prompt":"""Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the hood, mask, coat and identity identical).
TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head facing right, same scale, plain flat pure white background, no text.
Give each stage a dynamic action pose. Do NOT use the generic ultimate-form cliche: no arms spread wide, no halo, no circle or ring behind the head, no floating crystals arranged around him.
Character: Vaer'Khan, a former agent who survived an experiment with a dark anti-energy. His LEFT ARM ONLY is being eaten by it: from the fingers to the shoulder, the arm is cracked, blackened and overgrown with jagged dark violet crystals that glow from inside. A bulky containment device locks around that arm: several brass and steel rings and braces, glowing pale cyan-white, holding the corruption back. The rest of his body stays normal (worn coat, dark armor), with almost no violet on it.
Left, 5 stars: kneeling on one knee, gripping his corrupted left arm with his right hand to hold it down, the containment rings straining and sparking cyan, violet cracks trying to crawl past the shoulder, gritted determination.
Right, 6 stars, ultimate form: lunging forward, he unlocks one ring of the device on purpose and drives his corrupted left fist forward into a violent strike, a burst of violet energy tightly channelled by cyan-white light spiralling around the arm, the two energies clashing. Clearly more powerful and impressive than the left one.
Color accents: dark violet crystals on the left arm only, pale cyan-white containment light, brass.
Avoid: text, extra characters, cropped feet, blur, 3D render, violet on the whole body."""},
 {"n":"Rhein, la marionnette","title":"Rhein possédé par Xethir · formes 3★ à 6★ (une image, quatre personnages)","done":__import__("os").path.exists("/home/claude/hds/sprites/u117-6.png"),"prompt":"""Pixel art character sprites, HD-2D style like Octopath Traveler. Attached reference image: Rhein Solarn, a Lucens general. Keep EXACTLY his face, build, hair and the shape of his white-and-gold Lucens armor, and make him progressively corrupted.
FOUR figures in ONE image, arranged in a 2x2 grid, same scale, full body, three-quarter view, body AND head both facing right. Each figure is a separate pose with clear empty space between them.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: dark science fiction. No medieval elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Corruption: thin glowing violet threads of energy attached to his wrists, elbows, shoulders and neck, rising upward and out of frame like marionette strings; violet veins spreading under the skin; violet light in the eyes.
TOP LEFT, "Pantin désarticulé": a broken puppet, body slumped and limbs bent at wrong angles, head hanging sideways, feet barely touching the ground, held up only by the threads. Armor cracked and dented, cape torn. Eyes empty.
TOP RIGHT, "Corps de Tisse-Souffle": standing again but stiff and jerky, one arm raised by a thread in an unnatural way, the other hand crackling with stolen Souffle energy (pale gold mixed with violet). Half his face still Rhein, half twisted by violet veins.
BOTTOM LEFT, "Rhein manipulé": in a precise, terrifying combat stance, his Lucens weapon held perfectly steady, the threads now taut and numerous, his armor blackened with violet cracks. A single tear of light on his cheek: Rhein is still in there, fighting.
BOTTOM RIGHT, "Rhein, véhicule du mal": Xethir has taken over his body. The white-and-gold armor is now black and violet, reshaped with sharp edges, a long dark cape, the threads cut and floating loose around him like ribbons. Cold arrogant smile, eyes fully violet, one hand calmly open with a small orb of violet void energy.
All four poses must be clearly different. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Mékhans d'exercice","title":"Mékhans d'exercice · 1★ · six éléments (une image, six robots en ligne) · joins le sprite d'Écrou 2★ comme référence de style","done":True,"prompt":'Pixel art sprite sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image (but different robots).\nSIX small robots side by side in ONE image, in a single row, left to right, clearly separated by white space, same scale, full body, three-quarter view, body AND head both facing right, nothing overlapping.\nArt direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.\nSetting: science fiction. They are "mékhans": training robots that exist only to be absorbed by heroes for experience. Cute, simple, readable silhouettes, more like collectible toys than war machines.\nBackground: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.\nAll six share EXACTLY the same body design; only the color scheme and the glowing core change, in this order from left to right: 1) red-orange fire (small flame vents), 2) deep blue water (droplet-shaped core, wet sheen), 3) green nature (a few leaves sprouting from the joints), 4) yellow lightning (tiny antenna sparking), 5) white and gold light (polished white plates, softly glowing core), 6) violet shadow (dark plates, wisps of violet smoke).\nDesign: \'Mékhan d\'exercice\', a stubby barrel-shaped training dummy robot on two short legs, padded round torso covered in practice-target marks and dents, two simple clamp arms, a single round eye visor, a little plate on the chest without any readable text.\nEach of the six has a slightly different idle pose (a wave, a tilt of the head, a little hop, a salute...). NOT arms spread wide, NO halo, NO circle of objects behind the head.\nAvoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients.'},
 {"n":"Mékhans d'élite","title":"Mékhans d'élite · 3★ · six éléments (une image, six robots en ligne) · joins le sprite d'Écrou 2★ comme référence de style","done":True,"prompt":'Pixel art sprite sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image (but different robots).\nSIX small robots side by side in ONE image, in a single row, left to right, clearly separated by white space, same scale, full body, three-quarter view, body AND head both facing right, nothing overlapping.\nArt direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.\nSetting: science fiction. They are "mékhans": training robots that exist only to be absorbed by heroes for experience. Cute, simple, readable silhouettes, more like collectible toys than war machines.\nBackground: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.\nAll six share EXACTLY the same body design; only the color scheme and the glowing core change, in this order from left to right: 1) red-orange fire (small flame vents), 2) deep blue water (droplet-shaped core, wet sheen), 3) green nature (a few leaves sprouting from the joints), 4) yellow lightning (tiny antenna sparking), 5) white and gold light (polished white plates, softly glowing core), 6) violet shadow (dark plates, wisps of violet smoke).\nDesign: \'Mékhan d\'élite\', the reinforced version of the training robot: same stubby proportions but taller, armored shoulder plates, a sturdier chest with a visible glowing core, a crest on the head, a small shield fixed to one forearm, proud stance.\nEach of the six has a slightly different idle pose (a wave, a tilt of the head, a little hop, a salute...). NOT arms spread wide, NO halo, NO circle of objects behind the head.\nAvoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients.'},
 {"n":'Mékhans dorés',"title":"Mékhans dorés · 5★ · six éléments (une image, six robots en ligne) · joins le sprite d'Écrou 2★ comme référence de style","done":True,"prompt":'Pixel art sprite sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image (but different robots).\nSIX small robots side by side in ONE image, in a single row, left to right, clearly separated by white space, same scale, full body, three-quarter view, body AND head both facing right, nothing overlapping.\nArt direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.\nSetting: science fiction. They are "mékhans": training robots that exist only to be absorbed by heroes for experience. Cute, simple, readable silhouettes, more like collectible toys than war machines.\nBackground: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.\nAll six share EXACTLY the same body design; only the color scheme and the glowing core change, in this order from left to right: 1) red-orange fire (small flame vents), 2) deep blue water (droplet-shaped core, wet sheen), 3) green nature (a few leaves sprouting from the joints), 4) yellow lightning (tiny antenna sparking), 5) white and gold light (polished white plates, softly glowing core), 6) violet shadow (dark plates, wisps of violet smoke).\nDesign: \'Mékhan doré\', a rare luxurious training robot: same stubby proportions, entirely plated in polished GOLD with engraved filigree for all six, only the glowing core, eye visor and small trims take the element color, tiny sparkles around the body, a smug little pose as if it knows it is worth a fortune.\nEach of the six has a slightly different idle pose (a wave, a tilt of the head, a little hop, a salute...). NOT arms spread wide, NO halo, NO circle of objects behind the head.\nAvoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients.'},
 {"n":"Lignée Veyne","title":"Veyne · formes 4★, 5★ et 6★ (une image, trois personnages) · joins son image actuelle · héroïne de départ","done":__import__("os").path.exists("/home/claude/hds/sprites/u28-6.png"),"prompt":"""Pixel art character sprites, HD-2D style like Octopath Traveler. Attached reference image: Veyne, an Umbrens blade. Keep EXACTLY her face, sly grin, short dark hair, purple eyes, hooded dark armor with bronze plates, tattered violet cape and her two curved glowing violet blades.
THREE figures side by side in ONE image, left to right, same scale, full body, three-quarter view, body AND head both facing right. Each figure is a separate pose with clear empty space between them, nothing overlapping.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
LEFT, "Veyne, lame du désordre" (4★): hood pushed back, a longer torn violet cape, lighter armor with glowing violet seams, low lunging stance with one blade reversed along her forearm and the other pointed forward, wild grin.
CENTER, "Veyne, la Régicide" (5★): darker reinforced armor with a high collar, a broken crown of a fallen dictator hanging from her belt as a trophy, mid-spin with both blades sweeping, violet afterimages trailing the blades, the cape whipping around her.
RIGHT, "Veyne, le Chaos souriant" (6★): elegant black-and-violet battle armor with bronze filigree, a long split cape edged with violet shadow flames, the two blades now larger and crackling with shadow energy, landing from a leap on one knee with one blade planted in the ground and the other raised behind her, head tilted with a confident smirk.
All three poses must be clearly different. NOT arms spread wide, NO halo, NO circle of objects behind the head. Color accents: violet shadow.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Vanika","title":"Vanika, la banque honnête · formes 3★ à 6★ (personnage de bêta-testeur) · joins le sprite de Zulech","done":__import__("os").path.exists("/home/claude/hds/sprites/u124-6.png"),"prompt":"""Planche reçue et intégrée (Vanika 3★ à 6★, Lumière, DEF)."""},
 {"n":'Pomme modèle',"title":"Pomme · ÉTAPE 1, le modèle (sa forme 3★) · planche 986 · joins reference-tariq-enfant.png (pour le style et l'espèce)","done":__import__("os").path.exists("/home/claude/hds/sprites/pomme-ok-986"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same species look as the attached reference image (a young Cyralis boy), but a DIFFERENT, NEW character. Use the reference ONLY for the style and the species, NOT for the face, the outfit or the pose.
ONE single character, full body, three-quarter view, body AND head both facing right.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Pomme Gala, chapardeur d'Armor" (3★): a SHORT young thief, about 14, compact and nimble. Species: a Cyralis (humanoid alien with ashen grey skin speckled with deep blue dots, red eyes with orange pupils), with normal messy dark hair like the reference. Mischievous theatrical face, big grin. Outfit: a hooded dark tech-fabric rain cloak with thin glowing magenta seams, an apple-red scarf, a small glowing triskelion metal brooch, fingerless gloves, a slim wrist computer, two short curved vibro-daggers with a thin red-violet energy edge, a belt with small pouches and data chips, worn boots.
Pose: tiptoeing forward on the tips of his feet, one finger raised to his lips (shh), the other hand hiding a glowing data crystal behind his back. Color accents: violet shadow and apple red.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Pomme 2★ (étape 2)',"title":"Pomme · ÉTAPE 2 : sa forme 2★, le premier fruit · planche 987 · joins le MODÈLE obtenu à l'étape 1","done":__import__("os").path.exists("/home/claude/hds/sprites/pomme-ok-987"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species, colors and identity identical).
ONE single character, full body, three-quarter view, body AND head both facing right.
Give the character its own dynamic, characterful pose that shows the personality of that form. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Pomme, le premier fruit" (2★): the SAME Cyralis boy (blue-grey speckled skin, red eyes, pointed ears, messy dark red-brown hair) but YOUNGER, about 10, small and skinny: a real street kid of the undercity who has nothing. KEEP THE SPECIES: grey-blue skin, NOT human skin tone.
Clothes, filthy and soaked by acid rain: a huge grey hood far too big for him, torn with holes and rust-brown stains, dripping water from its ragged edges; a long shapeless patched coat made of scraps, sleeves too long, one square leather patch on the arm, hems shredded into tatters; a long dirty dark-red scarf, frayed and dripping; rolled-up baggy trousers torn at both knees, a scraped knee; MISMATCHED shoes: one old brown buckled boot, one worn grey sneaker with the toes poking out of a hole. Smudges of dirt on his cheek. No gadgets, no daggers, no neon, no brooch: he owns nothing yet.
Pose: standing, three-quarter view facing right, shoulders a little hunched, cradling ONE red apple in both hands close to his face like a treasure. He has just taken the very first bite of his life (small bite mark) and his face lights up: wide shining eyes, a shy wondering smile, a warm golden glow from the apple lighting his face from below. Sadness in the clothes, wonder in the face.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Pomme 4★ 5★ (étape 3)',"title":"Pomme · ÉTAPE 3 : ses formes 4★ et 5★ (une image, deux personnages) · planche 988 · joins le MODÈLE de l'étape 1","done":__import__("os").path.exists("/home/claude/hds/sprites/pomme-ok-988"),"prompt":"""Pixel art character sprites, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species, colors and identity identical).
TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head both facing right; same scale.
Give each stage its own dynamic, characterful pose that shows the personality of that form. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
LEFT, "Pomme Rose, conteur des docks" (4★): longer cloak with pink-red lining, standing on a small neon cargo crate like a stage, one hand flourishing a vibro-dagger like a storyteller's prop, the other hand theatrically on his heart, a small holographic padlock popping open above his wrist computer, mouth open mid-tale, delighted.
RIGHT, "Pomme Rouge, maître du casse" (5★): reinforced dark leather with red trims and light armor plates, a bandolier of gadgets and hacking tools, a tiny drone clipped to his belt, low sliding dash to the right with both vibro-daggers held reversed, red-violet afterimages trailing behind him, a cocky wink.
WEAR AND TEAR (important, keep it on BOTH figures): this is a street thief who lives rough, NOT a clean hero. Scuffed and scratched leather, frayed and patched hems, grease and dust stains, a torn sleeve stitched back with mismatched thread, chipped neon parts, dirt on the boots, a small bandage on one hand. Gritty and lived-in, like a worn adventurer, but still readable and stylish.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Pomme 6★ (étape 4)',"title":"Pomme · ÉTAPE 4 : sa forme 6★, la nuit blanche · planche 989 · joins le MODÈLE de l'étape 1","done":__import__("os").path.exists("/home/claude/hds/sprites/pomme-ok-989"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species, colors and identity identical).
ONE single character, full body, three-quarter view, body AND head both facing right.
Give the character its own dynamic, characterful pose that shows the personality of that form. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Pomme d'Or, la nuit blanche" (6★): elegant dark-violet master thief coat with fine circuit-like golden apple embroidery, a long red scarf whipping in the wind, armored boots and gloves with neon accents. Pose: mid-air spinning leap to the right, one vibro-dagger slashing forward, the other hand tossing a glowing holographic golden apple-shaped coin, eyes bright and slightly tired like someone who never stops playing, wide grin.
WEAR AND TEAR (important): even at his most elegant he stays a street thief, NOT a clean prince. The fine coat is scuffed at the edges, frayed hems, a patched elbow, small soot and grease stains, chipped gold paint on the armor, scratched gloves, mud on the boots. Classy but lived-in.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Azylyss modèle',"title":"Azylyss · ÉTAPE 1, le modèle (sa forme 3★) · planche 990 · joins reference-sam.png (pour le style et l'espèce)","done":__import__("os").path.exists("/home/claude/hds/sprites/azy-ok-990"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same species look as the attached reference image (a Lynthera), but a DIFFERENT, NEW character. Use the reference ONLY for the style and the species, NOT for the face, the outfit or the pose.
ONE single character, full body, three-quarter view, body AND head both facing right.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Azylyss, apprentie des jardins" (3★): a young female healer apprentice. Species: a Lynthera (feline humanoid alien: fawn fur, golden stripes on the face, bony horn-like crests rising just above the ears, a long ringed feline tail). Warm gentle face, kind green eyes, long wavy DARK BROWN hair with a few small braids and a white flower, a small glowing earpiece. Outfit: a simple lagoon-blue and white hooded tunic with a small white cross, loose trousers, scuffed boots, a satchel overflowing with glowing cyan nano-medicine capsules, a slim bio-tech medical staff with a glowing fox-ear shaped crystal on her back. A small orange fox cub and a small grey tabby cat (both with tiny glowing collars) stand at her feet and count as part of her figure. Color accents: deep blue water and soft cyan glow.
Pose: mid-stumble with one foot catching on nothing, a capsule flying from her satchel that she is about to catch, sheepish smile, the fox cub looking up at her amused, the cat sitting unimpressed.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Azylyss 2★ (étape 2)',"title":"Azylyss · ÉTAPE 2 : sa forme 2★, avant de devenir soigneuse · planche 991 · joins le MODÈLE obtenu à l'étape 1","done":__import__("os").path.exists("/home/claude/hds/sprites/azy-ok-991"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species, colors and identity identical).
ONE single character, full body, three-quarter view, body AND head both facing right.
Give the character its own dynamic, characterful pose that shows the personality of that form. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Azylyss, l'amie des renards" (2★): the SAME young Lynthera woman, a little younger, before she became a healer: plain worn lagoon-blue tunic, frayed edges, dusty boots, a small scuffed satchel, no staff.
Pose: sitting on the ground, knees drawn up, one arm hugging her knees, head tilted down, eyes closed, a single tear on her cheek, tired and sad. The small orange fox cub has climbed onto her and gently licks the tear on her cheek; her other hand barely touches the fox, the very beginning of a faint smile. The cat is curled against her side keeping her warm. Soft and touching.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Azylyss 4★ 5★ (étape 3)',"title":"Azylyss · ÉTAPE 3 : ses formes 4★ et 5★ (une image, deux personnages) · planche 992 · joins le MODÈLE de l'étape 1","done":__import__("os").path.exists("/home/claude/hds/sprites/azy-ok-992"),"prompt":"""Pixel art character sprites, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species, colors and identity identical).
TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head both facing right; same scale.
Give each stage its own dynamic, characterful pose that shows the personality of that form. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
LEFT, "Azylyss, gardienne des renardeaux" (4★): now truly a healer: cleaner layered blue-and-white robe, a wrist med-scanner projecting a tiny holographic heartbeat line, kneeling on one knee and pouring a glowing blue drop from a capsule onto the fox cub's paw, the cat rubbing against her side, tender focused expression, the staff leaning on her shoulder.
RIGHT, "Azylyss, cœur de Nyssara" (5★): confident at last: longer flowing robe with wave patterns and light shoulder plates, striding forward with the staff held out in front of her, a ribbon of healing water flowing from the crystal toward the right, the fox and the cat running at her heels, determined smile.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Azylyss 6★ (étape 4)',"title":"Azylyss · ÉTAPE 4 : sa forme 6★, la classe · planche 993 · joins le MODÈLE de l'étape 1","done":__import__("os").path.exists("/home/claude/hds/sprites/azy-ok-993"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species, colors and identity identical).
ONE single character, full body, three-quarter view, body AND head both facing right.
Give the character its own dynamic, characterful pose that shows the personality of that form. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, no medieval or fantasy elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Azylyss, rempart des siens" (6★): elegant armored healer dress in lagoon blue and pearl white with thin glowing cyan seams, her tail held high, a translucent hexagonal hard-light water shield raised in front of her with one hand, the staff planted firmly in the ground with the other, stepping in front of a now grown fox and the cat to protect them, fierce protective look. She is ready to do anything to protect her family.
ANATOMY CHECK: exactly two arms, two hands, two legs per figure.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Pomme 2★',"title":'Pomme 2★ · le premier fruit : petit, triste, il goûte sa toute première pomme · planche 982 · joins reference-pomme-3etoiles.png',"done":__import__("os").path.exists("/home/claude/hds/sprites/u125-2.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler. Attached reference image: Pomme, a short young thief. Keep his face (messy dark hair, red eyes) and the pixel art style, but he is YOUNGER here, a skinny street kid of about 11. Use the reference ONLY for the character and the style, NOT for the pose or the outfit.
ONE single character, full body, three-quarter view, body AND head both facing right.
Art direction: crisp but gritty pixel art with dithering, limited palette with strong hue-shifted shading, deep shadows, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction slums of a rainy ocean moon. No medieval elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
"Pomme, le premier fruit" (2★): a lonely, poor, sad kid. Everything in his clothes says he is not doing well: a dirty, oversized, torn grey-brown hood pulled over his head with stains and loose threads, a ragged hand-me-down jacket too big for him with patched elbows, a thin faded red scarf, mismatched worn-out shoes with a hole in one, scraped knees, a smudge of dirt on his cheek, damp from the rain.
Pose: standing still, slightly hunched, holding ONE red apple in both hands close to his face. He has just taken the very first bite of his life: a small bite mark is visible on the apple, and his face lights up, eyes wide and shining, the first small, surprised smile. A soft warm glow from the apple lights his face from below, contrasting with the cold grey tones of his clothes. Moving and quiet, a small moment of light.
ANATOMY CHECK: exactly two arms and two hands, both holding the same apple. Only ONE apple in the whole image.
NOT arms spread wide, NO halo, NO circle of objects behind the head.
Avoid: text, letters, numbers, watermark, extra characters, extra limbs, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Azylyss 2★',"title":"Azylyss 2★ · avant de devenir soigneuse : triste, le renardeau la console · planche 983 · joins l'image d'Azylyss 2★ que tu as obtenue","done":__import__("os").path.exists("/home/claude/hds/sprites/u126-2.png"),"prompt":"""Edit the attached image. Keep the same character (long wavy DARK BROWN hair with the flower, lagoon-blue tunic, satchel), the fox, the cat and the plain white background, but change the MOOD and the RENDERING.
Mood: this is the moment before she becomes a healer. She is sitting on the ground, sad and unwell: knees drawn up, shoulders slumped, one arm hugging her knees, head tilted down, eyes half closed and teary, a single tear on her cheek, tired face, no smile. The small orange fox cub has climbed up to her and gently licks the tear on her cheek to comfort her; with her other hand she barely touches the fox, the very beginning of a faint smile. The cat is pressed against her side, eyes closed, keeping her warm. Soft, touching, not dramatic.
Rendering: it is too clean and too cute-cartoon compared to the other sprites of the game. Make it grittier and more detailed, like a HD-2D Octopath Traveler sprite: denser pixel art with visible pixel clusters and dithering, a limited palette with strong hue-shifted shading (cool shadows, warm highlights), deeper shadows, thinner colored dark outlines (no thick cartoon outline), slightly more realistic proportions (smaller head, less big chibi-like eyes), worn fabric with folds, frayed edges and a little dust, scuffed satchel and boots, textured fur on the fox and the cat.
Full body, three-quarter view, body facing right. Remove the little sweat drops and exclamation marks. Same image size.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Pomme',"title":'Pomme (Mael) · retouche sci-fi des formes 3★ à 6★ · planche 980 · joins ta planche actuelle de Pomme',"done":__import__("os").path.exists("/home/claude/hds/sprites/u125-6.png"),"prompt":"""Edit the attached image (a sheet of four pixel art sprites). Keep EXACTLY the same character, face, hair, proportions, the four poses, their positions in the 2x2 grid, the pixel art style, the palette and the plain white background. Only change the outfit and the props (and the details listed below) to add a science fiction / cyberpunk touch, so the character fits a futuristic galaxy instead of a fantasy world:
- The rain cloak becomes a weathered tech-fabric cloak with thin glowing magenta seams along the torn edges, and the hood gets a small translucent holo-visor or a cyber eyepiece over one eye.
- The two curved daggers become vibro-blades with a thin glowing red-violet energy edge and a small grip emitter.
- A slim wrist computer on his left forearm projecting a tiny holographic lock-hacking display; the lockpicks on his belt become sleek electronic hacking tools and data chips.
- Boots and gloves get small metal plates and a few neon accent lights; the triskelion brooch becomes a glowing metal emblem.
- 3★ (top-left): the stolen trinket in his hand is a glowing data crystal. 4★ (top-right): the crate is a neon cargo container (as now). 5★ (bottom-left): add a tiny drone gadget clipped to his belt. 6★ (bottom-right): the golden apple is a holographic golden apple-shaped coin, the coat gets fine circuit-like gold embroidery.
Keep it subtle and stylish, the character must stay instantly recognizable. Same image size, same layout, nothing else added.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":'Azylyss',"title":"Azylyss · retouche sci-fi des formes 3★ à 6★ · planche 981 · joins ta planche actuelle d'Azylyss","done":__import__("os").path.exists("/home/claude/hds/sprites/u126-6.png"),"prompt":"""Edit the attached image (a sheet of four pixel art sprites). Keep EXACTLY the same character, face, hair, proportions, the four poses, their positions in the 2x2 grid, the pixel art style, the palette and the plain white background. Only change the outfit and the props (and the details listed below) to add a science fiction / cyberpunk touch, so the character fits a futuristic galaxy instead of a fantasy world:
- The staff becomes a bio-tech medical staff: a sleek metal shaft with a glowing crystal emitter at the top (keep the fox-ear shape) and small light rings along it.
- The vials become glowing nano-medicine capsules and auto-injectors in the satchel; add a slim wrist med-scanner projecting a tiny holographic heartbeat line.
- The flowing robe keeps its colors but gets clean tech-fabric panels, a few thin glowing cyan seams, and light armored plates on the shoulders in 5★ and 6★.
- IMPORTANT: change her hair color to dark brown (brunette), same hairstyle (long wavy hair with small braids), in all four figures.
- The flower in her hair can stay, next to a small glowing earpiece.
- The fox and the cat stay cute and natural, but each wears a small glowing tech collar with a tiny blinking light.
- 6★ (bottom-right): the water shield becomes a hexagonal hard-light energy shield with a water shimmer (as now, slightly more technological).
Keep it subtle and stylish, the character must stay instantly recognizable. Same image size, same layout, nothing else added.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Lena 3★ et 4★","title":"Lena · formes 3★ et 4★ (une image, deux personnages côte à côte)","done":__import__("os").path.exists("/home/claude/hds/sprites/u115-4.png"),"prompt":"""Pixel art character sprites, HD-2D style like Octopath Traveler. Attached reference image: Lena at 2★. Keep EXACTLY her face, freckles, golden eyes, messy dark ponytail with the yellow ribbon, holo-earpiece, yellow scarf and color palette.
TWO figures side by side in ONE image, left and right, same scale, full body, three-quarter view, body AND head both facing right. Each figure is a separate pose with clear empty space between them.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, the lawless lower districts of a smuggler moon. No medieval elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
LEFT, "Lena, cheffe des indics" (about 12 years old): standing on top of a battered cargo crate, one foot forward, two fingers in her mouth whistling loudly to call her network of street kids, the other hand holding a small cracked datapad with a glowing yellow screen. Her hoodie now has a few pinned trinkets and badges, a second patched pouch on her belt, the scarf longer and flapping behind her. Confident, bossy grin.
RIGHT, "Lena, l'oreille de Morn'zaar" (about 14 years old, a bit taller, still a kid): mid-run sliding sideways on one knee, one hand pressed to an upgraded custom earpiece with a small antenna, listening intently, the other arm stretched behind her trailing a small glowing yellow holographic map of alleys projected from a wrist gadget. A short weathered jacket over the hoodie, the long scarf whipping in the wind, sneakers patched with tape. Sharp, focused eyes, half smile.
Both poses must be clearly different. NOT arms spread wide, NO halo, NO circle of objects behind the head.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"Lena","title":"Lena seule · nouvelle héroïne 2★ de la Meute","done":__import__("os").path.exists("/home/claude/hds/sprites/u115.png"),"prompt":"""Pixel art character sprite, HD-2D style like Octopath Traveler, same art style as the attached reference image (but a different character).
ONE single character, full body, three-quarter view, body AND head both facing right.
Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.
Setting: science fiction, the lawless lower districts of a smuggler moon. No medieval elements.
Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.
Lena: an 11-year-old human street girl, eyes too big for her face, messy dark hair, an oversized patched hoodie with the sleeves rolled up, a long scarf, fingerless gloves, worn sneakers, a cheap blinking holo-earpiece. Pose: crouched on her toes and leaning forward as if sharing a secret, one hand cupped near her mouth to whisper, the other holding up a crumpled scrap of paper with a scribbled map, a sly knowing grin. Color accents: yellow lightning.
Avoid: text, letters, numbers, watermark, extra characters, cropped feet, 3D render, photo, blur, smooth gradients."""},
 {"n":"S","title":"Sam (correction, image seule)","done":True,"prompt":"Déjà intégrée."},
 {"n":"E","title":"Ennemis de Morn'zaar : Colosse, Brute aux chaînes, Égorgeur, Sorn","done":True,"prompt":"Déjà intégrée."},
 {"n":"Z","title":"Zulech refait (image seule)","done":True,"prompt":"Déjà intégrée."},
]
json.dump([{"n":s["n"],"ids":s["ids"],"grid":s["grid"]} for s in sheets],open('sheets.json','w'))
print(len(sheets))
def card(s):
    return f'''<section class="card{' int' if s['done'] else ''}" data-n="{s['n']}"><header><label><input type="checkbox" data-n="{re.sub(r'\W','_',str(s['n']))}"{' checked disabled' if s['done'] else ''}><span class="num">{'Planche ' + str(s['n']) if isinstance(s['n'],int) else (s['n'] if len(str(s['n'])) > 2 else s['title'].split(' ')[0])}</span>{'<span class="ok">Intégrée ✓</span>' if s['done'] else ''}</label>{'' if s['done'] else '<button data-copy="'+re.sub(r'\W','_',str(s['n']))+'">Copier</button>'}</header><p class="who">{html.escape(s['title'])}</p>{'' if s['done'] else '<details><summary>Voir le prompt</summary><pre id="p'+re.sub(r'\W','_',str(s['n']))+'">'+html.escape(s['prompt'])+'</pre></details>'}</section>'''
from lin4 import L4
import os as _os2
LDONE={i for i in range(1,200) if _os2.path.exists(f"/home/claude/hds/sprites/u{i}-5.png") and _os2.path.exists(f"/home/claude/hds/sprites/u{i}-6.png")}
def linprompt(i):
    sp,el,desc=D[i]; f,st=L4[i]
    base=desc + (". Species: "+SP[sp] if SP.get(sp) else "")
    return ("Pixel art character sheet, HD-2D style like Octopath Traveler, same art style AND same character as the attached reference image (keep the face, species and identity identical).\n"
      "TWO evolution stages of the SAME character in ONE row, left to right, clearly separated by white space, each full body, three-quarter view, body AND head facing right, same scale, plain flat pure white background, no text.\n"
      "Give each stage its own dynamic, characterful pose that shows the personality and power of that form (never a stiff idle stance), still full body and facing right. Avoid the generic ultimate-form cliche of arms spread wide with a halo or a circle of objects behind the head: the action itself must tell who this character is.\n"
      "Character (current form, for reference): "+base+".\n"
      "Left, 5 stars ("+f[5]+"): "+st[0]+".\n"
      "Right, 6 stars, ultimate form ("+f[6]+"): "+st[1]+". It must look clearly more powerful and impressive than the left one.\n"
      "Color accents: "+ELC[el]+".\nAvoid: text, extra characters, cropped feet, blur, 3D render.")
LIN=[{"n":"Lignée "+NAMES[i][0],"title":"5★ "+L4[i][0][5]+" · 6★ "+L4[i][0][6]+" (joins son image actuelle)","done":i in LDONE,"prompt":linprompt(i)} for i in L4]
from media import BG,BGT,MU,MT,SX,ANIM,BG2,BGT2,BG3,PLT,PLANETS,BHT,BOSSHD,DJT,DJS,PROT,PRO
import json as _j,os as _o
BGDONE=set(_j.load(open("/home/claude/hds/bg.json"))) if _o.path.exists("/home/claude/hds/bg.json") else set()
_BGJ=_j.load(open("/home/claude/hds/bg.json")) if _o.path.exists("/home/claude/hds/bg.json") else {}
_BGD={k:d for k,_,d in BG}
MED3=[{"n":"Décor HD "+nm,"title":"Décor HD · format carré · variante de milieu de monde","done":str(_BGJ.get(k,"")).endswith("-hd.webp"),"prompt":BGT2+d} for k,nm,d in BG3]
_PJ=_j.load(open("/home/claude/hds/planets.json")) if _o.path.exists("/home/claude/hds/planets.json") else {}
PLA=[{"n":t,"title":"Planètes : "+", ".join(x[1] for x in L)+" (une image, quatre planètes)","done":all(x[0] in _PJ for x in L),"prompt":PLT+"".join(f"{pos}: {x[1]}, {x[2]}.\n" for pos,x in zip(["Top left","Top right","Bottom left","Bottom right"],L))+"Avoid: text, labels, stars background, cropped planets, blur, 3D render."} for t,L in PLANETS]
DJA=[{"n":t,"title":"Vignettes de donjons : "+", ".join(x[1] for x in L)+(" (une image, quatre vignettes)" if len(L)==4 else " (une image, deux vignettes côte à côte)"),"done":all(x[0] in _PJ for x in L),"prompt":(DJT if len(L)==4 else DJT.replace("FOUR different round vignettes arranged in a 2x2 grid","TWO different round vignettes side by side (wide image, 3:2)"))+"".join(f"{pos}: {x[1]}, {x[2]}.\n" for pos,x in zip(["Top left","Top right","Bottom left","Bottom right"] if len(L)==4 else ["Left","Right"],L))+"Avoid: text, labels, cropped circles, blur, 3D render."} for t,L in DJS]
_BHJ=_j.load(open("/home/claude/hds/bosshd.json")) if _o.path.exists("/home/claude/hds/bosshd.json") else {}
BHD=[{"n":"Boss HD · "+nm,"title":"Boss de planète, grand format (joins une image d'ennemi du jeu comme référence de style)","done":nm in _BHJ,"prompt":BHT+d+". Color accents: "+ELC[el]+".\nAvoid: copying the pose of the reference image, twisted or extra hands, fused fingers, arms crossing the body, arms spread wide, head thrown back looking at the sky, a huge torn cape spread behind the body, text, extra characters, cropped feet, blur, 3D render."} for nm,el,d in BOSSHD]
MED2=[{"n":"Décor HD "+nm,"title":"Décor HD · format carré · "+("décor du combat final (dernière zone seulement)" if k.endswith("-z") else "variante de fin de monde (zones finales et boss)" if k.endswith("-b") else "début de monde"),"done":str(_BGJ.get(k,"")).endswith("-hd.webp"),"prompt":BGT2+(d or _BGD[k.split("-")[0]])} for k,nm,d in BG2]
MED=[{"n":"Décor "+nm,"title":"Décor de combat · format paysage 3:2","done":k in BGDONE,"prompt":BGT+desc} for k,nm,desc in BG]
PROC=[{"n":nm,"title":"Prologue · format portrait 2:3 · référence : "+ref,"done":__import__("os").path.exists(f"/home/claude/hds/pro/{k}.webp"),"prompt":PROT+d+"\nAvoid: text, letters, extra limbs, extra arms, extra fingers, duplicated characters, cropped subject, blur, 3D render, photo."} for k,nm,ref,d in PRO]
MUS=[{"n":"Musique "+nm,"title":"À générer avec Suno ou Udio, exporte en MP3","done":__import__("os").path.exists(f"/home/claude/hds/music/{k}.mp3"),"prompt":MT+st} for k,nm,st in MU]
SFXL=[{"n":"Son "+nm,"title":"Bruitage court · ElevenLabs Sound Effects ou équivalent, exporte en MP3","done":False,"prompt":p} for nm,p in SX]
ANI=[{"n":"Pose d'attaque","title":"Modèle à adapter pour chaque héros : joins son image actuelle et décris son geste","done":False,"prompt":ANIM}]

from enemies import NOEL, NOEL_BOSS, NOEL_SANTA, VELARIS, VELARIS_BOSS, BOSSES, DONJ, WORLD, DONJ2
import unicodedata as _u
def _eslug(n): return re.sub(r"[^a-z0-9]+","-",_u.normalize("NFKD",n).encode("ascii","ignore").decode().lower()).strip("-")
_EK=set((_j.load(open("/home/claude/hds/artx.json")).get("E") or {}).keys()) if _o.path.exists("/home/claude/hds/artx.json") else set()
def _edone(lst): return all(n in _EK or _o.path.exists("/home/claude/hds/sprites/e-"+_eslug(n)+".png") for n,_,_ in lst)
ECOMMON=("Pixel art enemy sprite sheet, HD-2D style like Octopath Traveler, same art style as the attached reference image (but different characters).\n"
"{N} DIFFERENT enemies arranged in a {G} grid, clearly separated by white space, each one full body, three-quarter view, body AND head facing right, same scale, nothing overlapping.\n"
"They are hostile foes of a science fiction JRPG: menacing or comically threatening, each in a dynamic combat-ready pose that shows its personality (never a stiff idle stance).\n"
"Art direction: crisp pixel art, limited palette with hue-shifted shading, soft rim light, colored dark outlines (no pure black), no anti-aliasing, no blur.\n"
"Background: plain flat pure white, no text, no labels, no frames, no shadows on the ground, nothing else in the image.\n")
EPOS={1:[""],2:["Left","Right"],3:["Left","Center","Right"],4:["Top-left","Top-right","Bottom-left","Bottom-right"]}
EGRID={1:"single",2:"1x2",3:"1x3",4:"2x2"}
ENW={1:"ONE",2:"TWO",3:"THREE",4:"FOUR"}
def eprompt(lst):
    n=len(lst); s=ECOMMON.format(N=ENW[n],G=EGRID[n]).replace("ONE DIFFERENT enemies arranged in a single grid","ONE single enemy")+"\n"
    for p,(nm,el,d) in zip(EPOS[n],lst): s+=(p+": " if p else "")+d+". Color accents: "+ELC[el]+".\n"
    return s+"Avoid: text, letters, numbers, watermark, frames, extra characters, cropped feet, characters touching each other, 3D render, photo, blur, smooth gradients."
EGROUPS=[("Noël · sbires",NOEL),("Noël · boss",[NOEL_BOSS]),("Noël · boss secret du Cauchemar",[NOEL_SANTA])]+[("Boss",BOSSES[k:k+4]) for k in range(0,len(BOSSES),4)]+[("Donjons",DONJ[:4])]
_W=DONJ[4:]+WORLD
EGROUPS+=[("Ennemis",_W[k:k+4]) for k in range(0,len(_W),4)]
EGROUPS+=[("Velaris",VELARIS[:4]),("Velaris",VELARIS[4:]+[VELARIS_BOSS])]
EGROUPS+=[("Donjons",DONJ2[:4]),("Donjons",DONJ2[4:])]
from media import ACTE3
EGROUPS+=[("Acte III",ACTE3[:4]),("Acte III",ACTE3[4:])]
from enemies import VELARIS_MIL
EGROUPS+=[("Velaris · milice",[VELARIS_MIL])]
ENEMS=[]; ESHEETS=[]
for k,(t,lst) in enumerate(EGROUPS):
    ENEMS.append({"n":"Ennemis "+str(k+1),"title":t+" : "+", ".join(n for n,_,_ in lst)+(" · joins un sprite d'ennemi existant comme référence de style" if k==0 else ""),"done":_edone(lst),"prompt":eprompt(lst)})
    ESHEETS.append({"n":978 if t=="Velaris · milice" else 920+k if k<24 else 946+k,"ids":[["E:"+n,0] for n,_,_ in lst],"grid":{1:"1x1",2:"1x2",3:"1x3",4:"2x2"}[len(lst)]})
_j.dump(ESHEETS,open("/home/claude/prompts/esheets.json","w"),ensure_ascii=False)
H2=lambda i,t,sub="": '<h2 class="sub" id="'+i+'">'+t+'</h2>'+('<p class="who">'+sub+'</p>' if sub else '')
EQT=("Game item icon sheet for a science fiction JRPG, HD-2D pixel art style like Octopath Traveler: crisp detailed pixel art, no blur, no 3D render.\n"
"ONE single horizontal row of FIVE separate item icons, evenly spaced, each centered in its own square cell, plain pure WHITE background, NO frames, NO borders, NO text, NO numbers, NO shadows on the ground.\n"
"The five items go from the poorest (left) to the most legendary (right): each one richer, more detailed and more glowing than the previous one. Item seen at a slight 3/4 angle, filling about 80 % of its cell.\n"
"Universe: smugglers' moons, rusty metal, neon, ancient alien tech; the legendary items glow softly with golden light.\n")
EQP=[("arme","Équipement · armes","1. a crude scrap-metal knife wrapped in cloth tape; 2. a smuggler's vibroblade with a cracked blue energy edge; 3. a compact pulse rifle with orange cooling vents; 4. an ancient Ashkaari curved blade of dark metal with violet runes; 5. a legendary sword whose blade is made of woven golden threads of light (the 'Thread of Breath'), pale gold glow."),
 ("armure","Équipement · armures","1. a patched old canvas jacket; 2. a Morn'zaar leather vest with metal buckles; 3. a militia chest plate, dented steel with red stripes; 4. an elegant Auren cuirass, white and silver with blue lines; 5. a legendary long coat 'of the Last Sun', dark red and gold with a glowing sun emblem."),
 ("acc","Équipement · accessoires","1. a lucky rusty hex nut on a string; 2. a braided cord bracelet with small metal beads (the Pack's bracelet); 3. a pendant with a small sea-blue crystal from a Mediterranean planet; 4. a golden council medallion with a sun engraving; 5. a dark violet Nihil crystal set in a golden claw mount, faint golden glow.")]
EQC=[{"n":nm,"title":"Grille 1×5, de gauche (1★) à droite (5★) · aucune référence","done":__import__("os").path.exists(f"/home/claude/hds/eq/{k}-5.png"),"prompt":EQT+"Items, from left to right: "+d+"\nAvoid: text, letters, frames, characters, hands, blur, 3D render, photo."} for k,nm,d in EQP]
EQC.append({"n":"La Tour du Voile (en-tête)","title":"Format paysage 16:9 · aucune référence","done":__import__("os").path.exists("/home/claude/hds/bg/tour-hd.webp"),"prompt":"Wide cinematic key art for a science fiction JRPG, HD-2D pixel art style like Octopath Traveler: crisp detailed pixel art, no blur, no 3D render. LANDSCAPE 16:9.\nShot: an impossibly tall dark tower made of floating fragments of ruined cities stacked on top of each other (rusty smuggler docks at the bottom, ice station, monastery stones, volcanic metal, violet crystal at the top), rising through a black void into a violet storm; thin golden threads of light wrap around it like a spiral staircase, small glowing golden knots mark each floor. At the very top, a faint violet glow and a crown of black crystal shards. Tiny silhouette of a group of five heroes at the foot of the tower, seen from behind, for scale. Dark, epic, mysterious; colors: black, deep violet, gold.\nAvoid: text, letters, UI, frame, watermark, blur, 3D render, photo."})
cards=('<nav class="jump"><a href="#s-pro">Prologue</a><a href="#s-eq">Équipements</a><a href="#s-h">Héros</a><a href="#s-l">Lignées</a><a href="#s-e">Ennemis</a><a href="#s-pl">Planètes</a><a href="#s-dj">Donjons</a><a href="#s-bhd">Boss HD</a><a href="#s-dhd">Décors HD</a><a href="#s-d">Décors</a><a href="#s-m">Musique</a><a href="#s-s">Bruitages</a><a href="#s-a">Animations</a><a href="#s-x">Extras</a></nav>'
 +H2("s-pro","Prologue (cinématique)","Six plans dans l'ordre, format portrait. Une seule image de référence par prompt, celle indiquée sur la carte. Les plans 4 et 5 se font à partir du plan 3 pour garder le même lieu.")+"".join(card(x) for x in PROC)
 +H2("s-eq","Équipements et Tour du Voile","Une planche par type d'objet : 5 icônes en ligne, de la plus pauvre (1★) à la légendaire (5★). En attendant, le jeu affiche des symboles.")+"".join(card(x) for x in EQC)
 +H2("s-h","Planches de héros")+"".join(card(s) for s in sheets)
 +H2("s-l","Lignées des héros 4★")+"".join(card(x) for x in LIN)
 +H2("s-e","Ennemis","Les plus urgents d'abord : ceux de Noël. Envoie-moi chaque image avec son numéro (« Ennemis 1 »…). Joins le sprite de Sorn ou du Colosse comme référence de style.")+"".join(card(x) for x in ENEMS)
 +H2("s-pl","Planètes","Une illustration par monde pour l'onglet Histoire, quatre planètes par image.")+"".join(card(x) for x in PLA)+H2("s-dj","Donjons","Une vignette ronde par donjon pour l'onglet Donjons, quatre par image.")+"".join(card(x) for x in DJA)+H2("s-bhd","Boss de planète (HD)","Un boss par image, grand et détaillé, pour les combats de boss uniques. Joins une image d'ennemi du jeu pour garder le style.")+"".join(card(x) for x in BHD)+H2("s-dhd","Décors HD (nouveaux)","Format carré pour le Fold, deux par monde : un pour le début, un pour la fin et le boss. Envoie-moi l'image avec son nom (« Décor HD Vydos · les cuves gelées »…). Garde l'image d'origine, sans la réduire.")+"".join(card(x) for x in MED2+MED3)+H2("s-d","Décors de combat","Un par monde. Envoie-moi l'image avec son nom (« Décor Vydos »…).")+"".join(card(x) for x in MED)
 +H2("s-m","Musique","Le jeu est prêt : chaque morceau se branche tout seul (menus, Tanière, combats par monde, boss, victoire). Envoie-moi les fichiers MP3.")+"".join(card(x) for x in MUS)
 +H2("s-s","Bruitages","Optionnel : le jeu a déjà des bruitages de synthèse, ceux-ci les remplaceraient.")+"".join(card(x) for x in SFXL)
 +H2("s-a","Animations","Une pose d'attaque par héros (ou par forme), affichée pendant ses coups. Priorité : Kael, Mira, Tariq, Alesha, Sam, Vekar, Elya, Syntara.")+"".join(card(x) for x in ANI)
 +H2("s-x","Extras")+"".join(card(x) for x in EXTRA))

_unused="".join(f'''<section class="card" data-n="{s['n']}"><header><label><input type="checkbox" data-n="{re.sub(r'\W','_',str(s['n']))}"><span class="num">Planche {s['n']}</span></label><button data-copy="{s['n']}">Copier</button></header><p class="who">{html.escape(s['title'])}</p><details><summary>Voir le prompt</summary><pre id="p{s['n']}">{html.escape(s['prompt'])}</pre></details></section>''' for s in sheets)
page=f'''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Braves du Voile — prompts des héros</title>
<style>
:root{{--bg:#0f0c22;--panel:#1b1640;--line:#352d6e;--txt:#ece8ff;--mute:#a49bd0;--gold:#f5b642;--cyan:#5ee6d0}}
*{{box-sizing:border-box}}body{{margin:0;background:radial-gradient(ellipse at top,#2a1f5c,var(--bg) 60%);color:var(--txt);font:15px/1.5 system-ui,-apple-system,sans-serif;padding:18px 14px 60px;max-width:760px;margin:auto}}
h1{{font-size:24px;margin:4px 0 6px;color:var(--gold)}}.intro{{color:var(--mute);margin:0 0 14px}}
.steps{{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:16px}}.steps ol{{margin:6px 0 0;padding-left:20px}}.steps li{{margin:4px 0}}
.bar{{position:sticky;top:0;z-index:2;background:#0f0c22e6;backdrop-filter:blur(6px);padding:8px 0 10px;margin-bottom:8px}}.prog{{height:8px;background:#ffffff14;border-radius:6px;overflow:hidden}}.prog i{{display:block;height:100%;background:linear-gradient(90deg,var(--cyan),var(--gold));width:0;transition:width .3s}}.pt{{font-size:13px;color:var(--mute);margin-top:4px}}
.card{{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0;transition:opacity .2s}}.card.done,.card.int{{opacity:.5}}.ok{{font-size:12px;font-weight:700;color:#1b1230;background:var(--cyan);border-radius:8px;padding:2px 8px}}.sub{{color:var(--gold);font-size:18px;margin:22px 0 4px;scroll-margin-top:70px}}.jump{{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px}}.jump a{{color:#1b1230;background:var(--cyan);border-radius:8px;padding:5px 10px;font-weight:700;font-size:13px;text-decoration:none}}
header{{display:flex;align-items:center;justify-content:space-between;gap:10px}}label{{display:flex;align-items:center;gap:10px;cursor:pointer}}input[type=checkbox]{{width:22px;height:22px;accent-color:var(--cyan)}}
.num{{font-weight:700;font-size:17px}}.who{{margin:6px 0 4px;color:var(--mute)}}
button{{background:var(--gold);color:#1b1230;border:0;border-radius:10px;padding:9px 16px;font-weight:700;font-size:15px;cursor:pointer;min-width:96px}}button.ok{{background:var(--cyan)}}
summary{{cursor:pointer;color:var(--cyan);font-size:14px}}pre{{white-space:pre-wrap;background:#0b0920;border-radius:10px;padding:10px;font-size:12.5px;color:#d8d2ff;margin:8px 0 0}}
</style></head><body>
<h1>Prompts de Braves du Voile</h1><p class="intro">{len(sheets)} planches pour donner un vrai design à tous les héros de Braves du Voile.</p>
<div class="steps"><b>Comment faire</b><ol><li>Dans ChatGPT, joins une planche déjà réussie (Elya ou Mira) comme référence de style.</li><li>Appuie sur <b>Copier</b> et colle le prompt.</li><li>Envoie-moi l'image en précisant « Planche N ». Je découpe, je pixelise et j'intègre.</li><li>Coche la planche pour suivre ta progression.</li></ol></div>
<div class="bar"><div class="prog"><i id="pg"></i></div><div class="pt" id="pt"></div></div>
{cards}
<script>
const K="bdv-prompts-done";let done={{}};try{{done=JSON.parse(localStorage.getItem(K)||"{{}}")}}catch(e){{}}
const boxes=[...document.querySelectorAll("input[type=checkbox]")];
function upd(){{let c=0;boxes.forEach(b=>{{b.checked=b.disabled||!!done[b.dataset.n];b.closest(".card").classList.toggle("done",b.checked);if(b.checked)c++}});document.getElementById("pg").style.width=(c/boxes.length*100)+"%";document.getElementById("pt").textContent=c+" / "+boxes.length+" planches faites";}}
boxes.forEach(b=>b.addEventListener("change",()=>{{done[b.dataset.n]=b.checked;try{{localStorage.setItem(K,JSON.stringify(done))}}catch(e){{}}upd()}}));
document.querySelectorAll("[data-copy]").forEach(btn=>btn.addEventListener("click",async()=>{{const t=document.getElementById("p"+btn.dataset.copy).textContent;try{{await navigator.clipboard.writeText(t)}}catch(e){{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove()}}btn.textContent="Copié ✓";btn.classList.add("ok");setTimeout(()=>{{btn.textContent="Copier";btn.classList.remove("ok")}},1600)}}));
upd();
</script></body></html>'''
open('index.html','w').write(page)
