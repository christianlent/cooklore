# Cooklore content

The recipes, essays and settings of the Caliendo family cookbook at
cooklore.net, as YAML. `README.md` describes the layout;
`schema/content-schema.ts` is the full set of rules (Zod), and
`schema/content-yaml.ts` writes files in their one canonical form.

The site itself (Next.js, built and deployed by hand) lives in a separate
repo and reads this one. It computes everything derived (display text,
nutrition) at build time, so never store derived data here.

## Working here

- Changes arrive as pull requests. Keep each one small and about one thing
  (one recipe, one kind of fix), so it's quick to review.
- `bun install`, then `bun run check` before pushing. Errors must be fixed.
  New recipes and ingredients must also pass `bun run check --strict <paths>`.
  CI (`.github/workflows/check.yml`) runs both.
- Write files through `schema/content-yaml.ts`, or run `bun run format`
  after editing by hand: files hold no comments, and their field order and
  quoting are fixed.
- A recipe's `id` never changes. Renaming its folder changes its URL
  (/recipes/<slug>/): say so in the pull request, since the site needs a
  redirect from the old one.
- People appear in the recipes themselves (`author`, `contributor`, or in
  `notes`), written the same way everywhere ("Nanny", "Aunt Gerry").
- The essays have scanning errors and lost their paragraphs. They'll be
  redone from scans of the printed book, so leave them alone until then.

## Photos

Each recipe's photo has a structured `imageCredit` (`by`, `via`, `source`,
`license`, one of `IMAGE_LICENSES` in the schema); the site shows it under
the photo. `IMAGE-CREDITS.md` is generated from them by `bun run format`,
and `bun run check` fails when it's stale, so never edit it by hand. Only
licenses that need no attribution or share-alike are allowed; add one to
`IMAGE_LICENSES` only after reading its terms.

## LEGACY allowances

The 282 recipes migrated from the old site don't meet today's rules. The
schema lets them through with allowances, each tagged `LEGACY` in
`schema/content-schema.ts`. `bun run check` counts their uses, and
`bun run check --list` names each one. As uses are cleaned up, delete the
allowance from the schema and from this list.

Counts as of 2026-12-16 (`bun run check`: 0 errors, 766 LEGACY uses):

- `text` on an ingredient line (496 of 2,219 lines): the old line
  verbatim, shown instead of the text generated from the structured
  fields. Fix the fields until the generated text says the same, then
  remove `text`. Most overrides exist because the fields are wrong (see
  below), not because the generator can't say it: `"1/2 pumpkin puree"`
  has unit `puree`; `"15 cubes mozzarella cheese"` has ingredient
  `cubes-mozzarella-cheese` and unit `cheese`.
- Ingredients with no `fdcId`: 120 (see below).
- `unit` is free text: 109 distinct values (below). It should become a
  fixed list the nutrition math can convert to grams.
- `servings: 1` means "unknown" for migrated recipes (96), and the site
  shows it that way (nutrition for the whole recipe only).
- Empty `ingredients` (3) / `directions` (4): recipes written as prose in
  `notes`.
- 44 steps that are really headings ("To brown Sausages:"): make them
  `- section: ...` items.
- "�" for characters lost in an earlier migration (mostly °), in three
  recipes.

## Known problems with ingredients

The migration parsed each old ingredient line ("2 6 oz. cans shrimp tiny,
drained and rinsed") into fields, and the parser was poor. Its mistakes
are systemic, so fix them by kind, across recipes, not one recipe at a
time. Numbers are from 2026-12-16.

### The ingredient list (ingredients/, 779 files)

An ingredient should be one food, named the way a recipe says it
("olive oil", "egg"), with everything else on the recipe's line
(`quantity`, `unit`, `preparation`, `quantityNote`). Today:

- **Parser debris in ids and names** (31 ids at least): a trailing "and"
  (`apples-and`, `shrimp-and`, `whole-tomatoes-and`, and 20 more),
  quantities (`1-2`, `2-milk`, `4-5-lg-potatoes`, `1-28-35-whole-tomato`),
  and fragments (`any-type-you-like`, `american-cheese-diagonally`).
- **Preparation, size or brand baked into the name** (about 93): "onions
  thick", "eggplant about", "boneless chicken breasts bite size pieces",
  "zucchini med thick skin scrubbed and left on", "noodles until barely
  limp", "apple juice warmed", "rice carolina brand". Move those words to
  the line's `preparation`/`unit` and point the line at the plain food.
- **Near-duplicates** (26 pairs with the same words, more with synonyms):
  egg/eggs, onion/onions, tomato/tomatoes, clam/clams, shrimp/shrimps,
  potato/potatoes, carrot/carrots, `white-wine`/`wine-white`,
  `vegetable-oil`/`oil-vegetable`, `pepper-cayenne`/`cayenne-pepper`,
  `bananas-ripe`/`ripe-bananas`, `milk`/`2-milk`. Keep one (singular),
  repoint every recipe line, delete the other.
- **Several foods in one** (34 names with "and"/"or"): "salt and pepper"
  and six variants ("garlic powder salt and pepper", "slat and pepper"),
  "orange rind and juice", "turkey neck and giblets". Split the recipe line
  into separate lines, or use `or` for alternatives. ("half and half" and
  "sweet and low" are single foods.)
- **Not food at all**: "cake decorating nail", "blender", "round
  styrofoam bases flat", "cayenne pepper and make sure use rubber glove",
  "ripe bananas right the pan", "onion blender". Equipment and
  instructions belong in the directions or notes.
- **Brand names** (18): Bisquick (3 variants), Crisco, Campbell's,
  Lipton, Velveeta, Uncle Ben's, Progresso, Lawry's, Old Bay, Equal,
  Sweet'N Low, Gravy Master, MSG. Keep a brand only where the recipe
  depends on it (Bisquick), and then match it to a fitting USDA food.

### USDA matches (`fdcId`)

- **120 with none.** No nutrition for them at all. Most are the debris
  above; fixing the name usually makes a match obvious. Real foods still
  missing: linguine, penne, anisette, anise extract, pumpkin puree,
  pectin, Crisco, stew meat. Things with no nutrition (water, food
  coloring) need the schema's "no nutrition" marker, which doesn't exist
  yet: add it.
- **Wrong matches.** Nothing checks the food is right, and many aren't.
  The worst skew the totals: "tomato sauce added garlic spices and olive
  oil" → *olive oil* (12 ounces of it: 2,900 calories in Christine's pizza
  crust); "devil's food cake mix" → *SnackWell's cookie cakes*; "1-2" →
  *SlimFast shake mix*; "whole" → *dried egg*; "red food coloring" → sour
  cherries; "tomato soup" → grape tomatoes; "meatball" → meatless
  meatballs. Stand-ins that are close but wrong: cumin → chili powder;
  bay leaf and Italian seasoning → oregano; cilantro → parsley; dry
  vermouth, marsala and sherry → white table wine; Bisquick → plain flour.
  Review every match by reading the description `bun run format` writes
  after `fdcId`; `reference/usda-foods.json` has the candidates (search
  its `description`s).
- **Foods without portion data.** The site converts cups and spoons to
  grams with the USDA food's own portion weights; when the chosen food
  has none, it assumes the density of water. That happens on 405 lines,
  and it's badly wrong for dry goods: bread flour (10 lines) comes out
  about 1.7× too heavy, and spices, baking powder, dried herbs and
  grated cheese are off too. Top cases: parsley 38, pepper 32, oregano
  20, baking powder 19, cinnamon 14, basil 12, baking soda 12, paprika
  11, garlic powder 10, bread flour 10. The fix on this side: prefer a
  USDA food that has portions (SR Legacy entries usually do, Foundation
  ones often don't). Each food's `portions` are in
  `reference/usda-foods.json`.

### Recipe lines

- **`unit`** (109 values). Real units: cup, teaspoon, tablespoon,
  ounce, pound, clove, pinch, dash, package, can, stick, slice. Parser
  debris: "and", "leave" (from "bay leaves"), "thick", "chop", "on",
  "about", "approx.", "separated", "lengthwise", "crosswise", "size",
  "sized", "small oil", "large and", "medium pan", "glove", "bia", "lite",
  "quarted". And food names taken as units: "puree", "ricotta",
  "cheese", "milk", "sugar", "oil", "tomato", "water", "juice". A count of
  whole things should use the thing ("egg", "large onion"), which the
  nutrition math understands; "to taste" (43 lines) is not a unit: leave
  out quantity and unit, and put "to taste" in `preparation`.
- **Amounts the nutrition math can't use** (109 lines with a quantity and
  a USDA food): unit is a container or vague count it has no weight for:
  "package"/"envelope" of yeast, soup mix, sweetener; "potato",
  "pepper", "leaf", "stalk", "head", "sprig", "chunk", "wedge", "large".
  Give a weight in `quantity`/`unit` and keep the container in
  `quantityNote` ("10 3/4 ounces", note "1 can").
- **No quantity** on 175 lines. Some are right ("salt to taste"); many
  dropped the amount in parsing. Compare with `text`.
- **Preparation mangled** into word lists: "grated only" (from "grated
  rind of 1 orange (orange part only)"), "drained rinsed", "chopped
  optional". Rewrite it as the recipe says it. "Optional" has no field yet.

### Checking nutrition

The site, not this repo, computes nutrition: its code is in the site's
repo (`sites/cooklore/scripts/lib/nutrition.ts`, `toGrams`), checked out
at `../gg-agg`. Its build (`bun scripts/build-cookbook.ts` there) reads
its own clone of this repo in `sites/cooklore/content/`, so to see the
effect of unpushed changes, fetch them into that clone first
(`git -C ../gg-agg/sites/cooklore/content fetch "$PWD" <branch>`, then
`checkout FETCH_HEAD` there). Put it back afterwards with `bun run
content:pull` in `../gg-agg/sites/cooklore`; the site's deploy refuses
to publish content that isn't on GitHub's main anyway. It prints how many recipes
got nutrition and writes `data/nutrition-report.json` (recipes with gaps,
and why). Today: 185 recipes per serving, 85 whole recipe only, 12 none
(carusela, catfish, eggplant-parmigiana, flos-baked-clams,
mussels-marinara, pasta-a-lese, pepperoni-palm-tree, perfect-roast-beef,
stuffed-flounder, turkey-in-a-bag, turkey-stuffing, zeppoli). Sanity
check the extremes per serving: Christine's pizza crust at 1,879
calories (the olive-oil "tomato sauce", water-density flour), brownies at
5 (its "1 package" of cake mix has no weight, so none of it counts, and
the mix is matched to diet cookie cakes anyway).
