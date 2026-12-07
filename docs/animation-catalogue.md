# Animation catalogue: bowling-TV-style feedback for curling, MLF edition

Bowling scoring screens react to every ball: strike, spare, gutter, split, turkey, foul, perfect game. This catalogue gives curling the same layer of feedback, themed on Marshmallow Laser Feast projects and narrated like a nature documentary.

## How each animation reads

Every animation has three layers, from most to least important:

1. **Title**: the curling event in plain words, big. *TAKEOUT!* Anyone in the room knows what happened.
2. **MLF tag**: a small line naming the gag and the project it comes from. *Dragonfly strike · In the Eyes of the Animal*
3. **Narrator line**: one hushed, deadpan nature-documentary sentence, on screen and optionally spoken. *"The dragonfly rarely misses. Neither, today, did the skip."*

**Plain mode** hides layers 2 and 3 for league nights.

### About the narrator

The narrator lines are **original writing in the style of a classic wildlife documentary**: hushed, slow, wonder at small things. They are **not** David Attenborough quotes and must not be credited to him. Don't use his name, likeness or a cloned voice in the product. That would make it look like he endorsed it, and it raises personality-rights issues for a commercial installation. If you want his real words anywhere (credits, a pitch deck), source them from published material and clear them first. For voice, cast or record an original narrator. The browser's built-in `speechSynthesis` also works offline as a placeholder.

**Trigger key**

- **Now**: derivable from the existing house camera. `findStones` + `frameMotion` give team stone positions, a settled/moving state and distances (`lyingScore`). Most shot types compare the settled snapshot **before** a throw with the one **after** it.
- **Cam+**: needs a second camera or sensor on the guard zone / hog line (the current camera only sees the house).
- **Op**: an operator or skip button on screen.

---

## Shared visual language

| Curling thing | MLF treatment | From |
|---|---|---|
| The house rings | **Tree rings.** The house is a cross-section of a trunk and the button is the heartwood | *Treehugger: Wawona* |
| Stones | **Marshmallows.** Team-coloured, toastable | The studio name |
| Lines (hog, tee, back) | **Lasers** | The studio name |
| Stone trails and transitions | **Pointillist point clouds**: stones dissolve into particles and reform | MLF's signature look |
| Sweeping | **Visible breath.** Particle clouds of exhaled air over the ice | *We Live in an Ocean of Air* |
| Replay camera | **Animal vision filters**: thermal owl, compound-eye dragonfly, CO₂-sensing mosquito | *In the Eyes of the Animal* |
| Stone paths | **Branching flows**, like oxygen through the body | *The Tides Within Us*, *Evolver* |

---

## 1. Per-shot results (the strike / spare / gutter layer)

Fires once per throw, after the house settles.

| # | Title | MLF tag | Narrator | Visual | Trigger (before → after) | Source |
|---|---|---|---|---|---|---|
| 1 | **ON THE BUTTON!** *(strike)* | Event horizon · *Distortions in Spacetime* | "And there it settles, at the very heart of the house. Nothing escapes the pull of the button." | The button collapses into a black hole and the rings warp into a spacetime grid | new own stone, distance < button radius | Now |
| 2 | **GOOD CURL!** *(spare, exists)* | Point-cloud trail · MLF pointillism | "A long, patient arc. In this habitat, patience is everything." | The stone's path redraws as a particle trail | new own stone < 20% ring radius | Now |
| 3 | **IN THE HOUSE** | Moss bloom · *Works of Nature* | "It has found a place to settle. Modest, but safe." | Moss and mycelium spread from where the stone stops | new own stone in house, nothing removed | Now |
| 4 | **SHOT ROCK!** | Heartwood · *Treehugger: Wawona* | "Closest to the heartwood. For now, this stone rules the forest." | Tree rings glow inward to the stone nearest the button | lying team changes to thrower | Now |
| 5 | **TAKEOUT!** | Dragonfly strike · *In the Eyes of the Animal* | "The dragonfly rarely misses. Neither, today, did the skip." | Compound-eye view: a dragonfly snatches the stone away | opponent count −1 | Now |
| 6 | **DOUBLE TAKEOUT!** *(double)* | Two pairs of wings · *In the Eyes of the Animal* | "Two pairs of wings. Two stones. One remarkably efficient hunter." | Each wing pair carries one stone off | opponent count −2 | Now |
| 7 | **TRIPLE TAKEOUT!!** *(turkey)* | Owl, dragonfly, mosquito · *In the Eyes of the Animal* | "Three hunters. Three stones. A sight very few have ever witnessed." | All three species each carry one stone away | opponent count −3 | Now |
| 8 | **HIT AND STAY** | Rooted · *Of the Oak* | "It strikes, and simply stays. Rooted, like an old oak." | Roots grow from the shooter into the ice | takeout + new own stone within ~1 stone of the hit spot | Now |
| 9 | **HIT AND ROLL** | Oxygen flow · *The Tides Within Us* | "Contact made, it drifts onward, seeking shelter elsewhere." | The shooter flows down a branching path to its new spot | takeout + new own stone ≥ ~1.5 stones away | Now |
| 10 | **RAISE!** | Levels up · *Evolver* | "A nudge from behind, and the younger stone moves up in the world." | The bumped stone grows through cell-like particle stages | own stone moved inward, thrower's stone behind it | Now |
| 11 | **FREEZE!** | Treehugger · *Treehugger: Wawona* | "Slowly, slowly, it comes to rest against its neighbour. A tender moment, on the coldest of floors." | The new stone wraps the other in a hug of branches | new stone ≈ 1 diameter from another, other stone unmoved | Now (precision-limited) |
| 12 | **TAP BACK** | One breath · *We Live in an Ocean of Air* | "Barely a touch. A single breath. And yet, everything has shifted." | A breath cloud pushes the stone gently back | opponent stone moved outward, still in house | Now |
| 13 | **SPLIT!** | Cell division · *Evolver* | "From a single throw, two stones in the house. Quite remarkable." | One marshmallow divides into two | two own stones newly in house | Now (partial) |
| 14 | **BITER, MEASURE IT** *(so close)* | Forest edge · *Sanctuary of the Unseen Forest* | "Clinging to the very edge of its territory. Does it count? Only the measure can say." | Stone half-in, half-out of a canopy edge; zoom to the edge | distance ≈ house radius + stone radius | Now (flag measure) |
| 15 | **TOO HEAVY: THROUGH THE HOUSE** *(gutter)* | Escape velocity · *Distortions in Spacetime* | "Full of youthful energy, it overshoots entirely. We will not see it again this end." | Stone streaks out the back into a starfield | motion crossed house, no new stone at rest | Now |
| 16 | **SHORT OF THE HOUSE** *(gutter)* | Nap time · MLF marshmallow | "Its journey ends here, just short. It settles down to rest." | Marshmallow dozes off in the guard zone | throw started, nothing reached the house | Cam+ (or Now with a throw cue) |
| 17 | **MISSED, NOTHING HIT** *(gutter)* | Mosquito vision · *In the Eyes of the Animal* | "It passes straight through. The rings, it must be said, are quite unbothered." | CO₂-vision sweep finds nothing to bite | motion through house, nothing moved or added | Now |
| 18 | **JAMMED** | Food chain · *Works of Nature* | "In nature, not every collision goes to plan." | Particles loop back and the own stone tumbles | own stone removed / displaced by own throw | Now |
| 19 | **GUARD!** | Sentinel tree · *Of the Oak* | "Out in front, a sentinel takes up its post." | A tree grows in front of the house | stone stops in free guard zone | Cam+ |
| 20 | **COME-AROUND!** | Thermal reveal · *In the Eyes of the Animal* | "Hidden behind cover, invisible to its rivals. But not to the owl." | Thermal view reveals the stone tucked behind the guard | new stone hidden behind guard line | Cam+ |
| 21 | **RUNBACK!** | Chain reaction · *Works of Nature* | "One stone strikes another, which strikes another. The whole ecosystem is connected." | Point-cloud domino | guard moves, house stone removed | Cam+ |
| 22 | **PEEL!** | Clear-cut · *Of the Oak* | "And just like that, the cover is gone." | Canopy vanishes in a gust of particles | guard and shooter both gone | Cam+ |

## 2. Live house-state overlays (TV-curling layer)

Visible during the end, not just at the end.

| Title | MLF tag | Narrator | Visual | Source |
|---|---|---|---|---|
| **RED SITTING 3** | Toasting fork · MLF marshmallow | "Three of its kind, gathered close to the centre." | A toasting fork holding 3 team-coloured marshmallows | Now |
| **SWEEP!** | Visible breath · *We Live in an Ocean of Air* | "Listen. The breathing of the sweepers. Every breath carries the stone a little further." | Breath clouds over the moving stone | Now (motion) |
| **RED NOW LYING** | Fork swap · MLF marshmallow | "The balance of power shifts." | Marshmallows slide from one fork to the other | Now |
| **MEASURE!** | Laser measure · MLF lasers | "Too close to call by eye. Now, we must wait." | A laser sweeps from the tee to each stone, drumroll. No winner shows until the operator confirms | Now (Op confirms) |
| **STONES LEFT** | Marshmallow plate | – | Unroasted marshmallows waiting on the plate | Op / throw count |
| **HAMMER** | Golden fork | – | A small golden toasting fork beside the team with last stone | Now (from previous end) |

## 3. Streaks and milestones (the turkey / 4-bagger layer)

| Title | MLF tag | Narrator | Visual | Source |
|---|---|---|---|---|
| **BACK-TO-BACK!** | Braided trails · MLF pointillism | "Once could be luck. Twice is a pattern." | Two particle trails braid together | Now + throw order |
| **3 ENDS IN A ROW: TOASTED!** | Golden marshmallow | "The team is warming to its task." | Team marshmallow turns golden | Scorecard |
| **5 ENDS IN A ROW: ON FIRE!** | Flambé | "Now, quite literally, on fire." | Marshmallow catches cartoon fire | Scorecard |
| **ALL 8 IN THE HOUSE** | Sugar rush · *Sweet Dreams* (title pun) | "Every single stone, in the house. The colony thrives." | Screen jitters with sugar-high particles | Now |
| **CLEAN END** (no misses) | Clean air · *We Live in an Ocean of Air* | "Not a single wasted breath." | Breath clouds clear to crisp blue | Now |

## 4. End results

| Title | MLF tag | Narrator | Visual | Source |
|---|---|---|---|---|
| **END 3** | New growth ring · *Treehugger: Wawona* | "Another ring forms. Another season begins." | A growth ring forms on the tree-ring house | Now |
| **RED SCORES 1** | One marshmallow | "A small meal. But a meal nonetheless." | One toasted marshmallow | Now |
| **BIG END: RED SCORES 4!** | Laser feast · MLF lasers | "A feast. There is no other word for it." | Laser show, one beam per point | Now |
| **STEAL!** (scored without hammer) | Night owl · *In the Eyes of the Animal* | "Under cover of darkness, the owl takes what was never meant to be its own." | Owl swoops in under moonlight | Now |
| **BLANK END: HAMMER KEPT** | Empty air · *We Live in an Ocean of Air* | "Not a single stone remains. Only air." | Empty house fills with drifting particles | Now |
| **TIE FOR SHOT: BLANK END** | Two-in-one · *Distortions in Spacetime* | "Two stones, exactly equal. Neither can claim the prize." | Two stones flicker in overlap, then fade | Op |
| **EIGHT-ENDER!!!** *(perfect game)* | The full feast · Marshmallow Laser **Feast** | "Eight stones. Every one counting. Few people will ever see this again." | Every marshmallow toasts, lasers, forest, black hole, owls. Make it 15 seconds long | Now |
| **HAMMER TO BLUE** | Golden fork flies | – | The golden fork flies across | Now |

## 5. Game flow

| Title | MLF tag | Narrator | Visual | Source |
|---|---|---|---|---|
| **RED vs BLUE** | Works of Nature presents | "On a frozen sheet, two tribes gather." | Teams form out of point clouds | Op |
| **NOW THROWING: \[NAME\], STONE 3 OF 8** | Through their eyes · *In the Eyes of the Animal* | "Observe the thrower. Calm. Focused. Slightly nervous." | Thrower's-eye filter | Op / throw count |
| **LAST STONE** (hammer) | Hold your breath · *We Live in an Ocean of Air* | "Everything has led to this. Hold your breath." | Screen dims, breathing ring contracts | Throw count |
| **HALF-TIME** | Breathing break · *Evolver* | "Rest now. Breathe in. And out." | 60-second breathing break | Scorecard |
| **EXTRA END** | One more ring · *Treehugger: Wawona* | "Still level. The tree must grow one more ring." | The tree grows another ring | Scorecard |
| **GAME CONCEDED** | Back to the forest · *Works of Nature* | "The contest is over. Both tribes return to the forest." | Both teams' point clouds merge | Op |
| **RED WINS 7–4!** | Oak wreath · *Of the Oak* | "And so, a champion emerges, crowned in oak." | Oak-leaf wreath over the winner | Scorecard |

## 6. Rules and officiating (the "FOUL" layer)

Calm and clear. The title states the rule, the narrator stays gentle, and the operator confirms before anything changes.

| Title | Rule detail | MLF tag | Narrator | Detection |
|---|---|---|---|---|
| **HOG LINE VIOLATION: STONE REMOVED** | Stone released after the near hog line | Laser tripwire · MLF lasers | "It held on a moment too long. The laser saw everything." | Handle sensor / hog camera (Cam+) or Op |
| **HOGGED: STONE REMOVED** | Didn't fully cross the far hog line | Sweet dreams · *Sweet Dreams* (title pun) | "It did not quite make it. Sweet dreams, little stone." | Cam+ / Op |
| **FREE GUARD ZONE VIOLATION: STONES REPLACED** | Guards can't be removed before the 6th stone of the end (five-rock rule) | Protected habitat · *Works of Nature* | "These guards are a protected species. At least until stone six." | Cam+ / Op |
| **BURNED STONE** | Moving stone touched by a player or broom. Non-offending team decides | Burnt marshmallow · MLF marshmallow | "Touched in motion. A little singed." | Op |
| **OUT OF PLAY** | Stone touched the back line | Leaves the habitat · *Works of Nature* | "It has wandered beyond the edge of its habitat." | Now (back line in view) |
| **WRONG THROWER** | Out-of-rotation delivery | Wrong species · *In the Eyes of the Animal* | "A case of mistaken identity." | Op |
| **MEASURE** | Disputed score: measure from the nearest part of each stone | Laser measure | "Too close to call by eye. Now, we must wait." | Op |
| **TIME WARNING** | Thinking-time warning (timed games) | Held breath · *Evolver* | "Time, as in nature, waits for no one." | Op |

---

## Suggested first batch (MVP)

All of these work with the current house camera and scorecard:

1. ON THE BUTTON!
2. GOOD CURL! (add the point-cloud trail, MLF tag and narrator line)
3. TAKEOUT! / DOUBLE TAKEOUT! / TRIPLE TAKEOUT!!
4. SHOT ROCK!
5. TOO HEAVY / MISSED, NOTHING HIT (gentle misses)
6. RED SITTING N
7. MEASURE!
8. STEAL! / BIG END / BLANK END
9. EIGHT-ENDER!!!
10. RED WINS

## Implementation notes

- Add a **shot classifier** that takes the settled stones before and after each throw (`{team, x, y, cm}[]`) and returns an event key. Feed it to a registry: `celebrate('double', team)` → `{title, tag, narrator, draw(ctx, team, seconds)}`. Replace the single `drawCurlScene`.
- Titles fill in team and score at runtime (`RED SITTING 3`, `RED WINS 7–4`).
- **Plain mode** is a flag that hides `tag` and `narrator`. It is not a second set of animations.
- Voice is off by default, since the celebration is currently silent. When on, read `narrator` through `speechSynthesis` (works offline, no network) or play recorded clips with the same keys.
- Priority when several match: Eight-ender > Triple > Double > Button > Shot rock > Takeout > Good curl > In the house. Play one main animation plus a small badge for the runner-up.
- Misses need a "throw started" cue so a quiet house is not read as a miss: motion entering the frame, a button, or a hog-line camera.
- Keep the existing reduced-motion still frame and dismiss-on-tap for every animation. Keep live estimates separate from the recorded score. Fouls never auto-apply: the operator confirms.
- The humour aims at the stones, never at the player. Misses are gentle and fouls are neutral.
