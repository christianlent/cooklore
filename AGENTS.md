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

Counts as of 2026-12-16 (`bun run check`: 0 errors, 105 LEGACY uses):

- `servings: 1` means "unknown" for migrated recipes (82), and the site
  shows it that way (nutrition for the whole recipe only). Most print no
  yield at all; `REVIEW-QUEUE.md` says what to look for.
- Ingredients with no `fdcId`: 12, all with no USDA food close enough
  (mirin, powdered dashi, Old Bay, Italian seasoning, five-spice powder,
  Beau Monde, MSG, Gravy Master, Kitchen Bouquet, angel food cake mix,
  two salad dressing mixes). Things with no nutrition worth counting
  (water, food coloring, anise oil, butter flavoring, a turkey carcass
  for broth) are marked `noNutrition: true` instead.
- `text` on an ingredient line (8): kept only where the site's text
  generator can't say the line yet (see "Site limitations" below).
- Empty `directions` (3): chicken-and-broccoli,
  homemade-spaghetti-or-fettuccine, veal-or-chicken-a-la-grecque. The
  printed book has to supply them.
- `unit` is free text (71 distinct values, no parser debris left). It
  should become a fixed list the nutrition math can convert to grams.

`REVIEW-QUEUE.md` lists the recipes whose problems only the printed book
can settle (missing steps, missing amounts, doubtful numbers).

## Conventions for recipe lines

The 2026-12-16 QA pass applied these everywhere; keep to them.

- An ingredient is one food, named plainly and in the singular ("egg",
  "caper"): the site pluralizes the name's last word. Size, preparation,
  brand and alternatives go on the recipe's line.
- A count of whole things puts the thing in `unit` ("egg", "clove",
  "large onion", "chop", "link"), so the nutrition math can find a USDA
  portion for it.
- A container becomes a weight with the container in `quantityNote`
  (10.75 `ounce`, note "1 can"); a size range on a count becomes a weight
  when the recipe gives one ("1 eggplant, about 2 pounds").
- A line with no number gets an `amount` instead of a quantity and unit:
  `to taste`, `pinch`, `dash`, `sprinkle`, `a little`, `handful` or
  `as needed` (`schema/amounts.ts`). The site shows it ("a pinch of
  nutmeg", "salt, to taste") and counts it as a small fixed amount, so
  it never holds up a recipe's nutrition. What it's for ("for frying",
  "for dredging") stays in `preparation`, with `amount: as needed`.
- Anything that adds real calories needs a quantity or an `amount`.
  `bun run check` reports a line with neither when a typical amount of
  the food (from its USDA portions) is worth 100 calories or more, and
  the site withholds the recipe's nutrition while such a gap could be a
  tenth of it ("We don't show nutrition for this one yet: the recipe
  doesn't say how much flour..."). A line that says `optional` or `if
  desired` in `preparation` is left out of nutrition and needs neither.
- Frying oil is `as needed`: it isn't all eaten, and counting a quart of
  it swamps the total.
- "Salt and pepper" is two lines. An alternative at the same amount is
  `or`; one with a different amount ("or 1/2 teaspoon dried") goes in
  `preparation` in parentheses, or in `notes`.
- Headings are sections, in both lists ("For the filling", "Stove top
  method"). Variations, tips and yields ("Makes 2 dozen") go in `notes`.
- `author` is set when the title or a note names whose recipe it is
  ("Christine's Meatballs", "Aunt Vera's recipe"). People are written as
  the family knows them: Nanny, Aunt Gerry, Aunt Vera, Aunt Fanny,
  Christine, Delma.

## USDA matches (`fdcId`)

Nothing checks that a match is the right food: review it by reading the
description `bun run format` writes after `fdcId`, and search
`reference/usda-foods.json` (`description`) for candidates. Prefer an SR
Legacy food that has portion data.

Deliberate stand-ins, for foods USDA doesn't have: anise and lemon
extract use vanilla extract; apple pie spice uses cinnamon; "nuts" use
walnuts; prosciutto uses roasted ham; meat drippings use lard; marinated
artichoke hearts and canned artichoke hearts use boiled artichoke;
scungilli uses whelk; Bisquick uses biscuit dry mix; "oil" and "cooking
oil" use soybean oil; almond liqueur and anisette use coffee liqueur;
sprinkles use hard candy; giardiniera uses sour pickles; a beef roast uses rib roast. Whole birds use
meat-and-skin, which counts the bones as meat, so "1 chicken, 2 1/2 to 3
pounds" overstates it by about a third.

## Site limitations

The site (`../gg-agg`, not this repo) still gets these wrong. Fix them
there, then simplify the content here.

- **Plurals add "s" to the name's last word**: "3 bay leafs", "basils".
  Lines that need "leaves" keep their `text`.
- **A unit of two or more words shows only its first word**, as a size
  ("large onion" shows "large"); a one-word count unit isn't shown at
  all. So "15 cubes mozzarella" and "1 rack of spareribs" keep their
  `text`.
- **The nutrition report lists `noNutrition` ingredients as unmatched**
  (water appears 77 times).

Spoon and cup measures used to fall back to water's density for most
foods, because the site didn't read USDA's "tbsp" or "tsp, ground"; it
does since 2026-12-16. About 60 lines still use water's density: wine,
broth and other liquids, where it's right, and foods USDA gives no
volume weight (whole-wheat flour, 8).

## Checking nutrition

The site, not this repo, computes nutrition: its code is in the site's
repo (`sites/cooklore/scripts/lib/nutrition.ts`, `toGrams`), checked out
at `../gg-agg`. Its build (`bun scripts/build-cookbook.ts` there) reads
its own clone of this repo in `sites/cooklore/content/`, so to see the
effect of unpushed changes, fetch them into that clone first
(`git -C ../gg-agg/sites/cooklore/content fetch "$PWD" <branch>`, then
`checkout FETCH_HEAD` there). Put it back afterwards with `bun run
content:pull` in `../gg-agg/sites/cooklore`; the site's deploy refuses
to publish content that isn't on GitHub's main anyway. It prints how many
recipes got nutrition and writes `data/nutrition-report.json` (recipes
with gaps, and why). On 2026-12-16: 200 recipes per serving, 75 whole
recipe only, 7 none (catfish, eggplant-parmigiana, flos-baked-clams,
pasta-a-lese, stuffed-flounder, turkey-in-a-bag, zeppoli: their printed
recipes give no amounts). Sanity check the extremes per serving; the
highest now are Mom's Easter Grain Pie (1,148: 6 servings for a 10x13
pan) and Angel Hair Pasta with Tuna (1,045: up to 1/2 cup olive oil for
2).
