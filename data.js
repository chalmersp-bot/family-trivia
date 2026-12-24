// Shared question data for the group game (host.html and index.html).
// Copied from solo.html; if you edit questions, edit both files.
const ROUNDS = [
 { title:"Things We Heard Every Day", pic:"img/grandma.jpg", blurb:"Warm up those memories.", qs:[
  {q:'Finish Mom\'s morning wake-up song: "Wake up, wake up, you sleepy head..."', ans:'"...wake up, wake up, get out of bed!"', note:"Sing it together.", by:"Michelle", accept:["get out of bed", "out of bed"]},
  {link:true, q:"What did the kids do every morning when Mom started singing it?", opts:["Sang along","Pulled the blankets over their heads","Ran to breakfast","Turned up the radio"], a:1, img:"img/wakeup.jpg", by:"Michelle"},
  {q:"What was Grandma's favorite thing to say to Paul, Kent and Keith?", opts:['"Go outside and play"','"I\'m going to knock your teeth out"','"Wait till your father gets home"','"Eat your vegetables"'], a:1, qimg:"img/grandma.jpg"}
 ]},
 { title:"Kitchen and Table", pic:"img/crickets.jpg", blurb:"Food, fire and the occasional cricket.", qs:[
  {q:"After Thanksgiving dinner, which brother stuffed his pockets with turkey?", opts:["Scott","Larry","Paul","Kent","Keith"], a:1, fixed:true, img:"img/turkeypockets.jpg"},
  {link:true, q:'Where did the turkey carcass supposedly end up "for later"?', opts:["The freezer","Under his bed","The garage","The dog"], a:1, img:"turkey.jpg"},
  {link:true, q:"Official ruling: did the turkey carcass under the bed really happen?", vote:true, pct:true, names:["Yes","No"], ans:"Mom and Dad, the floor is yours.", note:"Still disputed to this day."},
  {q:"On a family camping trip, what kept jumping into the hot oil?", opts:["Grasshoppers","Flies","Crickets","Moths"], a:2, fixed:true},
  {link:true, q:"What was the name of the campground where the crickets attacked?", opts:["Pine Hollow","Cedar Bluff","Juniper Flats","Aspen Ridge"], a:1, note:"Named for the one cedar tree there."},
  {link:true, q:"What were we cooking when the crickets attacked?", opts:["Pancakes","Dip and tortillas","Fish","Hot dogs"], a:1, img:"img/crickets.jpg"},
  {q:"Larry learned you can make microwave popcorn in a paper lunch bag. What did he use instead?", opts:["A lunch bag","A paper grocery bag","A pillowcase","A garbage bag"], a:1, note:"He liked to eat.", img:"img/popcornbag2.jpg"},
  {link:true, q:"When the bag caught fire, what did Larry do?", opts:["Used the fire extinguisher","Unplugged the microwave and threw it out on the patio","Dumped water on it","Yelled for Mom"], a:1, img:"img/microwave.jpg"},
  {q:"What did Dad keep in the fridge in his closet while we were all drinking powdered milk?", opts:["Real milk","Pies","Chocolate","All of the above"], a:3, fixed:true, img:"img/closetfridge.jpg"},
 ]},
 { title:"Church and Sundays", pic:"img/foodfight.jpg", blurb:"Reverence not guaranteed.", qs:[
  {q:"Kent skipped school and said he slept where?", opts:["The barn","A little room upstairs at the church","A friend's car","The library"], a:1},
  {link:true, q:"How did Kent claim he got through the locked door?", opts:["Snuck in through a window","Kicked the bottom of the door so it would open","The door was unlocked","A hatch in the roof"], a:1, fixed:true, img:"img/kentdoor.jpg"},
  {link:true, q:"When Dad made him go to the church and prove it, how many times did the kick work?", ans:"Zero. He kicked it over and over.", accept:["zero", "0", "none", "never", "not once", "no times"]},
  {q:"What was our family's name for Sunday afternoon activities?", opts:["The Den","The Pit","Family Hour","The Huddle"], a:1},
  {link:true, q:"What usually happened in the Pit?", opts:["Board games","Wrestling","Scripture study","Naps"], a:1, img:"img/pit.jpg"},
  {q:'At a youth activity spaghetti dinner with everyone\'s hands tied together, boy, girl, boy, girl, which brother yelled "Food fight!"?', opts:["Scott","Larry","Paul","Kent","Keith"], a:4, fixed:true, qimg:"img/foodfight.jpg"},
  {link:true, q:"What ended up all over the church walls?", opts:["Jell-O","Spaghetti","Mashed potatoes","Whipped cream"], a:1}
 ]},
 { title:"Lost and Found", pic:"img/waterpark.jpg", blurb:"Headcount, anyone?", qs:[
  {q:'Leaving a water park, we heard a child screaming and Mom said, "That poor child\'s parents." Who was it?', opts:["Lynette","Keith","Kent","Paul"], a:2, fixed:true, note:"Left behind at the water park and chasing after us.", img:"img/waterpark.jpg"},
  {q:"On a camping trip in Nauvoo, who disappeared in the middle of the night and needed a search party?", opts:["Scott","Larry","Kim","Paul","Lynette"], a:2, fixed:true, img:"img/nauvoo.jpg"},
  {link:true, q:"When the search party found Kimberly, what was she doing?", opts:["Sleeping in the car","Hanging out with boys","Lost in the woods","At the camp store"], a:1}
 ]},
 { title:"The House Took a Beating", pic:"img/doors.jpg", blurb:"Mom and Dad, we're sorry about the house.", qs:[
  {q:"Two brothers were fighting and Dad broke it up. What did one of them cut his head on?", opts:["The doorknob","The bolt lock","The coffee table","The stair railing"], a:1},
  {q:"One brother hid behind a door. What did the other brother use to poke holes through it?", opts:["His fists","A broom handle","A baseball bat","A hockey stick"], a:1, img:"img/broom.jpg"},
  {q:"Scott was so upset about one chore that he punched through a window. Which chore?", opts:["Doing the dishes","Mowing the lawn","Cleaning his room","Weeding the garden"], a:1, note:"He cut his arm.", img:"img/mower.jpg"},
  {q:"The brothers were locked in their room (lock on the outside, so the older kids could babysit). Which neighbor climbed onto the patio roof and stuck his face in the window?", ans:"Mickey", qimg:"img/doors.jpg", accept:["mickey", "mikey", "micky"]},
  {link:true, q:"How was Mickey's face painted when he yelled at us to shut up?", opts:["Like a clown","Like the devil","Like a zombie","Camo face paint"], a:1}
 ]},
 { title:"Poor Paul", pic:"img/pool2.jpg", blurb:"The brothers' favorite target.", qs:[
  {q:"Playing hide and go seek, where was Paul hiding when Mom and Dad came home?", ans:"Hanging off the balcony.", accept:["balcony"], img:"img/balcony.jpg"},
  {q:"The brothers dug a pool in the backyard. Who got drafted to test it first?", opts:["Lynette","Keith","Kent","Paul"], a:3, fixed:true, img:"img/pool2.jpg"},
  {q:"The brothers tied Paul upside down in his underwear to what?", opts:["The basketball hoop","The mailbox","The swing set","The clothesline"], a:1, img:["img/mailbox2.jpg", "img/mailbox.jpg"]},
  {q:"During a family game night, what secret got spilled to Mom and Dad about Paul?", opts:["A speeding ticket","A tattoo","A secret engagement","A wrecked car"], a:1, note:"Fitting, since we're playing a game right now."},
  {link:true, q:"Which sibling spilled it?", opts:["Jenni","Becky","Michelle","Kim","Kent"], a:1, fixed:true}
 ]},
 { title:"Grown-Up Mischief", pic:"img/dad.jpg", blurb:"We didn't all grow out of it.", qs:[
  {q:"After Paul got kicked out of Rick's, what was his first plan for his couch?", opts:["Sell it","Soak it in gas and push it into an intersection","Leave it on the curb","Donate it"], a:1},
  {link:true, q:"The brothers talked him out of that. What did they do instead?", opts:["Set it on fire on top of a snow pile","Took it to the dump","Moved it into Mom and Dad's basement","Sank it in a pond"], a:0},
  {link:true, q:"Who showed up?", opts:["The president of Rick's College","All the police in town","All the fire trucks in town","All of the above"], a:3, fixed:true, img:"img/couchfire.jpg"}
 ]},
 { title:"Family Firsts", pic:"img/van.jpg", blurb:"Somebody had to go first.", qs:[
  {q:"Which of the kids was the first to get married?", ans:"Jenni", accept:["jenni", "jenny"]},
  {link:true, q:"And which of the kids was the first to have a baby?", ans:"Jenni", note:"Jenni, leading the way.", accept:["jenni", "jenny"]},
  {q:"Mom and Dad took each of the kids to an amusement park, just Mom, Dad and one kid. Which park did each kid go to?", list:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"], ans:"Go down the list and have each kid say which park was theirs.", note:"One kid, two parents, a whole day of rides.", by:"Scott", noauto:true},
  {q:"Which child would never eat a sandwich with mustard on it?", opts:["Kent","Larry","Scott","Keith"], a:2, note:"Hold the mustard.", by:"Scott"},
  {link:true, q:"Which child would never eat a sandwich with mayonnaise?", opts:["Scott","Kent","Larry","Keith"], a:3, note:"Hold the mayo."},
  {q:"What was Scott's favorite family Christmas vacation?", opts:["Disneyland","Disney World","Hawaii","St. George"], a:1, note:"The whole family, the Magic Kingdom, at Christmas.", by:"Scott"},
  {q:"What Christmas movie did the whole family have to leave mid-movie because of an inappropriate scene?", opts:["Home Alone","A Christmas Story","National Lampoon's Christmas Vacation","Gremlins"], a:1, fixed:true, img:"img/christmasstory.jpg"},
  {q:"Counting spouses and grandkids, how many in the family followed Grandpa's example and became teachers?", opts:["4","5","7","9"], a:2, fixed:true, note:"Scott, Jenni, Marcia, Kim, Nate, Michelle and Kent.", by:"Scott"},
    {link:true, q:"Counting spouses and grandkids, how many in the family followed Grandma's example into the medical field?", opts:["3","5","7","8"], a:2, fixed:true, note:"Michelle, Lynette, Stacy, Lauren, Hannah, Kaley and Dennis.", by:"Scott"},
    {q:"What's the most people the family ever fit in the Plymouth Voyager 12-seater van?", opts:["12","18","24","30"], a:3, fixed:true, note:"Thirty. In a 12-seater.", qimg:"img/van.jpg", by:"Scott"},
    {q:"Where did we live when all five boys shared one room?", ans:"Simi Valley, California", note:"Five boys, one bedroom.", by:"Scott", accept:["simi valley", "simi"], img:"img/boysroom.jpg"},
    {q:"What did Mom and Dad use to lock us in our rooms?", opts:["Chair under the doorknob","Rope tied to the knob","Hook and eye lock","Deadbolt on the outside"], a:2, img:"img/hookeye.jpg", by:"Scott"},
    {link:true, q:"How did we get out of the locked rooms?", opts:["Climbed out the window","Ripped pages out of books and slid them up the door jamb to lift the hook","Pried it open with a butter knife","Yelled until Mom came"], a:1, note:"Sorry, books.", img:"img/bookpages.jpg", by:"Scott"},
    {q:"What did Mom use to call us in to dinner when we lived in West Bountiful?", opts:["A dinner bell","A whistle","A cowbell","Yelling from the back door"], a:2, img:"img/cowbell.jpg", by:"Michelle"},
    {q:"Who peeked during the prayer, grabbed the biggest potato, and ended up with the smallest one wrapped in tons of tin foil as a joke?", opts:["Larry","Kent","Scott","Keith"], a:2, note:"That's what you get for peeking.", img:"img/potato.jpg", by:"Michelle"},
    {q:"Who was so messy when they ate that it was a good idea to wear protection when you sat by them?", opts:["Kent","Larry","Paul","Keith"], a:1, note:"Splash zone.", img:"img/messy.jpg", by:"Michelle"},
    {q:"While hiking at Brighton Ski Resort one summer, the trail got too steep. What did Dad do to make sure Mom got down safely?", opts:["Carried her down piggyback","Held her hand and slid down first","Looped his belt through her belt loop and lowered her down slowly","Flagged down the ski lift"], a:2, note:"Big Al's leash method.", img:"img/brighton.jpg", by:"Keith"},
    {q:"When cross-country road trips got down to just Mom, Dad and Keith, what would Keith blurt out whenever Mom and Dad started losing patience with each other?", opts:['"Are we there yet?"','"I have to go to the bathroom!"','"Liar!"','"I\'m telling Grandma!"'], a:2, note:"Peacekeeping, Keith style.", img:"img/liar.jpg", by:"Keith"},
  {q:"On a trip to Mexico, what did a restaurant have to send someone out to buy because our family ran them out of it?", opts:["Tortillas","Water","Ice","Limes"], a:1, fixed:true, by:"Becky"},
  {q:"After a long day at Disney World, what did we do as a family while waiting in line?", opts:["Played I Spy","Started everyone in line singing Christmas carols","Had a dance-off","Played the quiet game"], a:1, fixed:true, img:"img/disneycarols.jpg", by:"Becky"},
  {q:"On which girls' trip did we give each other nicknames like Shark Bait and Barbie?", opts:["Bear Lake","St. George","Carolina Beach","San Diego"], a:2, fixed:true, by:"Becky"},
  {q:"What's your favorite memory with Mom and Dad?", memory:"family", sub:"Type or say it on your phone. No points, just memories.", reveal:"Your favorite memories with Mom and Dad", by:"Becky"},
  {link:true, q:"What's your favorite Christmas memory as a family?", memory:"christmas", sub:"Type or say it on your phone. No points, just memories.", reveal:"Your favorite Christmas memories as a family"}
 ]},
 { title:"Pure Chalmers Chaos", pic:"img/hair70s.jpg", blurb:"Every picture tells a story.", qs:[
    {q:"What science experiment was done on these glasses?", opts:["Frozen in the freezer","Put in the microwave","Run through the dishwasher","Left on the dashboard in the sun"], a:1, note:"Don't try this at home.", qimg:"img/glasses.jpg", img:"img/glasses_answer.jpg", by:"Scott"},
    {q:"Which grandkid looks best in glasses?", vote:true, mom:true, pct:true, names:["A","B","C","D"], qimg:"img/grandkids_glasses.jpg", by:"Scott"},
    {q:"Who wears the outfit better, Keith or Kent?", vote:true, mom:true, pct:true, names:["Keith","Kent"], qimg:"img/outfit.jpg", by:"Scott"},
    {q:"Who rocked the '70s hairstyle better?", vote:true, mom:true, pct:true, names:["A","B","C","D","E"], qimg:"img/hair70s.jpg", by:"Scott"},
    {q:"What was carved into the piano?", opts:["A Superman symbol","A heart","Z","Keith's initial (K)"], a:2, fixed:true, img:"img/piano.jpg", by:"Scott"},
    {link:true, q:"Who carved it into the piano?", vote:true, pct:true, names:["Keith","Becky","Larry","Kent","Scott"], confess:true, by:"Scott"},
    {q:"Who drove the van into a tree branch?", opts:["Becky","Scott","Larry","Paul","Jenni"], a:1, fixed:true, img:"img/vantree.jpg", by:"Scott"},
    {q:"Name That Baby! Who is this?", vote:true, mom:true, pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"], ans:"Mom, who is it?", note:"Mom has the final word.", qimg:"img/baby1.jpg", by:"Scott"},
    {link:true, q:"Name That Baby! Who is this one?", vote:true, mom:true, pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"], ans:"Mom, who is it?", note:"Mom has the final word.", qimg:"img/baby2.jpg", by:"Scott"},
    {q:"What did the license plate on the Plymouth Voyager say when we lived in California?", ans:"WERELDS", img:"img/plate.jpg", by:"Michelle", accept:["werelds", "were elds"]},
    {q:"What happened to the van the first time we went to church in Florida?", opts:["It got a flat tire","The door fell off","It ran out of gas","It got towed from the parking lot"], a:1, note:"Grand entrance.", img:"img/vandoor.jpg", by:"Lynette"},
    {q:"Why was Kim driving the car at 14?", opts:["Mom and Dad were too tired to drive","She lost a bet","So the older kids could moon people out the windows","Dad was teaching her early"], a:2, note:"Full moon tonight.", img:"img/kimdriving.jpg", by:"Kim"},
    {q:"What did we use as a swimming pool in West Bountiful?", opts:["A horse trough","Garbage cans","The bathtub","A kiddie pool from the neighbors"], a:1, note:"Fancy.", img:"img/garbagecans.jpg", by:"Lynette"},
    {q:"How did Mom and Dad make sure Kim didn't sneak out again while camping in Nauvoo?", opts:["Zip-tied her tent zipper shut","Made her sleep in their tent","Put their tent doors together"], a:2, note:"Nobody gets past Big Al.", img:"img/tents.jpg", by:"Kim"},
    {q:"Which sister got in a knife fight with a neighbor?", opts:["Michelle","Becky","Jenni","Kim","Lynette"], a:1, fixed:true, img:"img/knifefight.jpg", by:"Lynette and Kim"},
    {q:"Which two sisters got in a fight about music, including one jumping on the other's back?", sub:"Pick two. You need both for the points.", opts:["Michelle","Becky","Jenni","Kim","Lynette"], a:[0,1], fixed:true, img:"img/musicfight.jpg", by:"Larry"},
    {q:"Which two brothers pulled over the car and got in a fist fight in front of it on the side of the road?", sub:"Pick two. You need both for the points.", opts:["Scott","Larry","Paul","Kent","Keith"], a:[0,1], fixed:true, by:"Kent"},
    {q:"What was the favorite activity on Sunday drives with the kids in West Bountiful?", opts:["Going to Dairy Queen","Getting pizza from Little Caesars","Seeing how much air we could get over the railroad tracks","All of the above"], a:3, fixed:true, note:"Sunday best.", img:"img/tracks.jpg", by:"Lynette"},
    {q:"In West Bountiful, who forgot to put the little car in park, so it rolled out of our driveway and into the Devores' fence?", vote:true, pct:true, names:["Michelle","Becky","Jenni","Kim","Lynette"], ans:"Who's ready to confess?", note:"Michelle chased it and tried to jump in but couldn't. It stopped when it hit the Devores' fence and broke a sprinkler, which went off. Going over to apologize was humiliating, but he was so kind.", qimg:"img/runawaycar.jpg", by:"Michelle"},
 ]},
 { title:"Most Likely To", pic:"img/mom.jpg", blurb:"On the count of three, everyone points. Mom and Dad break ties.", vote:true, qs:[
  {q:"Which sibling is most likely to remember your birthday?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"If you're in jail, which sibling (not your spouse) is your one call?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"Which sibling is most likely to show up late to family dinner?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"Which sibling would Mom call first with family news?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"Which sibling is most likely to start a food fight at a church activity?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"Which sibling would survive longest on a deserted island?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"Which sibling still has the most childhood stuff at Mom and Dad's house?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
  {q:"Which sibling is most likely to give the longest talk in sacrament meeting?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"]},
    {q:"Who is Mom's favorite child?", pct:true, names:["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"], ans:"Mom, the floor is yours."}
 ]},
 { title:"How Well Do You Know Your Family?", pic:"img/momdad.jpg", blurb:"Mom and Dad's wedding, the grandkids and the great-grandkids.", qs:[
    {q:"What date did Mom and Dad get married?", opts:["May 31, 1969","June 14, 1969","May 31, 1968","August 22, 1969"], a:0},
    {link:true, q:"How many years have Mom and Dad been married?", opts:["52","55","57","60"], a:2, fixed:true, note:"Married May 31, 1969. They hit 57 years this May."},
    {q:"How many grandkids are there, not counting great-grandkids and including significant others?", ans:"54", accept:["54", "fifty four"]},
    {link:true, q:"Name all of them!", sub:"Use dictation on your phone, you boomer!", roll:["Tanner", "Emily|emilie", "Bre|bree|brie", "Nathan|nate|nathaniel", "Haley|hailey|hayley", "Ken|kenny", "Katie|katy|kate", "Rick|ricky", "Micah", "Brickley", "Julia", "Paige", "Carter", "Ellie", "Natalie", "Ashton", "Tighe", "Vance", "Jocelyn", "Ryan", "Haden|hayden|hadin", "Taylor", "Addie|addy", "Woodie|woody", "Jaxon|jackson|jaxson", "Megan|meghan", "Ty", "Cierra|sierra|ciera", "Weston", "Matt|matthew", "Brittnee|brittney|britney|brittany", "Bj", "Olivia", "Sammie|sammy|sami", "Payton|peyton", "Kylie", "Lauren", "Bailey", "Cole", "Kade|cade", "Jaxon|jackson|jaxson", "Kaylee (Kay)|kay|kaley|kailey|kayley|kaylie", "Hannah|hanna", "Albreicht|albrecht|albright", "Madeline|madelyn|madeleine|maddie", "Katarina|katrina|catarina", "Dietrict|dietrich|dieter", "Adela", "Ava", "Andi|andy", "Jayde|jade", "Blake", "Max", "Royce"], ans:"Tanner, Emily, Bre, Nathan, Haley, Ken, Katie, Rick, Micah, Brickley, Julia, Paige, Carter, Ellie, Natalie, Ashton, Tighe, Vance, Jocelyn, Ryan, Haden, Taylor, Addie, Woodie, Jaxon, Megan, Ty, Cierra, Weston, Matt, Brittnee, Bj, Olivia, Sammie, Payton, Kylie, Lauren, Bailey, Cole, Kade, Jaxon, Kaylee (Kay), Hannah, Albreicht, Madeline, Katarina, Dietrict, Adela, Ava, Andi, Jayde, Blake, Max, Royce"},
    {link:true, q:"How many great-grandkids are there?", ans:"13", accept:["13", "thirteen"]},
    {link:true, q:"Name them all!", sub:"Use dictation on your phone, you boomer!", roll:["Carson", "Nolan", "Hudson", "Kendall|kendal", "Emery|emory", "Sadie|sady", "Hewitt|hewit", "Haley|hailey|hayley", "Ruby", "Bailey|baily", "Oakley", "Melody", "Hailey|haley|hayley"], ans:"Carson, Nolan, Hudson, Kendall, Emery, Sadie, Hewitt, Haley, Ruby, Bailey, Oakley, Melody, Hailey"}
 ]},
 { title:"Final Question", pic:"cover.jpg", blurb:"For all the marbles.", qs:[
  {q:"Which grandkids wrote a school paper about these family stories and got accused of making them up?", ans:"Jenni's kids", note:"Everything in tonight's game is true.", accept:["jenni", "jenny", "jennis", "jennys"]}
 ]}
];

// Reorder options so the right answer lands on varied letters (fixed pattern, same every load).
const PATTERN = [2,0,3,1,0,2,1,3,2,0,3,1];
let pi = 0;
ROUNDS.forEach(r => r.qs.forEach(q => {
  if (!q.opts || q.fixed) return;  // fixed: keep number choices in order
  const target = PATTERN[pi++ % PATTERN.length] % q.opts.length;
  const right = q.opts[q.a];
  const others = q.opts.filter((_, i) => i !== q.a);
  others.splice(target, 0, right);
  q.opts = others; q.a = target;
}));


// Each category is its own round, named for the category. The host picks which category to play,
// at the start and after each round. Questions are shuffled within a category for each game; questions
// marked link:true stay right after the one before them. The shuffle is seeded with the room code,
// so the TV and every phone in a room build the same order, and a new room gets a new order.
// Slide list: title, the category picker (PICK), then for each category its intro, its questions and
// its scores, then the end. The host jumps from the picker to a category's intro (ROUND_START).
let GAMES = [], SLIDES = [], TOTAL_Q = 0, GAME_SEED = undefined, PICK = 1, ROUND_START = [], END_STEP = 0;
function seededRand(seed) {
  let h = 1779033703 ^ String(seed).length;
  for (const c of String(seed)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
function categoryOrder(r, ri, rand) {
  const blocks = [];
  r.qs.forEach((q, qi) => { const x = { r, ri, q, qi }; if (q.link && blocks.length) blocks[blocks.length - 1].push(x); else blocks.push([x]); });
  if (rand) for (let i = blocks.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [blocks[i], blocks[j]] = [blocks[j], blocks[i]]; }
  return blocks.flat();
}
// Categories already played in a room: any of their questions has been revealed.
function playedRounds(room) {
  const sc = (room && room.scored) || [];
  return GAMES.map(g => g.some(x => sc.includes(x.ri + "-" + x.qi)));
}
function buildGame(seed) {
  if (seed === GAME_SEED && SLIDES.length) return;
  GAME_SEED = seed;
  const rand = seed ? seededRand(seed) : null;
  GAMES = ROUNDS.map((r, ri) => categoryOrder(r, ri, rand));
  SLIDES = [{type:"title"}, {type:"pick"}];
  PICK = 1; ROUND_START = [];
  let qn = 0;
  GAMES.forEach((g, gi) => {
    ROUND_START.push(SLIDES.length);
    SLIDES.push({type:"round", r: ROUNDS[gi], gi, first: true});
    g.forEach((x, k) => {
      const kind = (x.r.vote || x.q.vote) ? "vote" : (x.q.opts ? "mc" : "open");
      SLIDES.push({type:"q", r: x.r, ri: x.ri, q: x.q, qi: x.qi, n: ++qn, gi, gn: k + 1, gsize: g.length, kind, key: x.ri + "-" + x.qi});
    });
    SLIDES.push({type:"board", gi, keys: g.map(x => x.ri + "-" + x.qi)});
  });
  END_STEP = SLIDES.length;
  SLIDES.push({type:"end"});
  TOTAL_Q = qn;
}
buildGame(null);
const DEFAULT_NAMES = ["Michelle","Becky","Jenni","Scott","Larry","Kim","Lynette","Paul","Kent","Keith"];
