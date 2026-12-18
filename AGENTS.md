# The Caliendo Cookbook

The Caliendo family cookbook's recipes, essays and settings, as YAML in
the cookbook format (`schema/v1/README.md`, the contract; `README.md`
describes this repo). No code lives here. cooklore.net publishes it with
Cooklore, which lives in a separate repo (checked out at `../gg-agg`,
`sites/cooklore`) and computes everything derived (display text,
nutrition) when it builds, so never store derived data here.

## Working here

- Changes arrive as pull requests. Keep each one small and about one thing
  (one recipe, one kind of fix), so it's quick to review.
- CI (`.github/workflows/check.yml`) checks every file against the
  format's schemas. Run it before pushing:
  `pipx run check-jsonschema --schemafile schema/v1/recipe.schema.json recipes/*/recipe.yaml`
  (and the same for `cookbook.yaml` and `essays/*.yaml`).
- Cooklore's `bun run content:check` (in `../gg-agg/sites/cooklore`)
  also reports what's missing or doubtful. New recipes should have no
  warnings: `bun run content:check --strict recipes/<slug>` there. It
  reads its own clone of this repo (`sites/cooklore/content/`): fetch a
  branch into it to check unpushed work
  (`git -C ../gg-agg/sites/cooklore/content fetch "$PWD" <branch>`, then
  `checkout FETCH_HEAD`; `bun run content:pull` puts it back).
- `schema/v1/` is a copy of the format, never edited here. Cooklore
  refuses a copy that differs from its own.
- Cooklore writes files in a fixed layout (field order, `food` on one
  line); keep to it by hand, so its pull requests diff cleanly.
- A recipe's `id` never changes. Other files refer to recipes by id
  (`cookbook.yaml`'s `featured`, `components`). Renaming its folder
  changes its URL (/recipes/<slug>/): say so in the pull request, since
  the site needs a redirect from the old one.
- People appear in the recipes themselves (`author`, `contributor`, or in
  `notes`), written the same way everywhere ("Nanny", "Aunt Gerry"), and
  in `cookbook.yaml`'s `people`.
- The essays have scanning errors and lost their paragraphs. They'll be
  redone from scans of the printed book, so leave them alone until then.

## Photos

Each recipe's photo has a structured `imageCredit` (`by`, `via`, `source`,
`license`); the site shows it under the photo. Only licenses that need no
attribution or share-alike are allowed: `own`, `cc0-1.0`,
`public-domain-us-government`, `pixabay`.

## What's still missing

The 282 recipes migrated from the old site are incomplete in ways the
format allows but Cooklore warns about. Counts as of 2026-12-17
(`bun run content:check`: 0 errors, 201 warnings):

- No `servings` (81): most print no yield at all; `REVIEW-QUEUE.md` says
  what to look for. Nutrition shows for the whole recipe only.
- No amount on a line worth 100 calories or more (45): the site withholds
  the recipe's nutrition while such a gap could be a tenth of it.
- No `food` (19 lines), all with no USDA food close enough (mirin,
  powdered dashi, Old Bay, Italian seasoning, five-spice powder, Beau
  Monde, MSG, Gravy Master, Kitchen Bouquet, angel food cake mix, two
  salad dressing mixes). Things with no nutrition worth counting (water,
  food coloring, anise oil, butter flavoring, a turkey carcass for broth)
  are `noNutrition: true` instead.
- One name, two foods (13 lines): "chicken" and "turkey" are matched to
  different USDA foods in different recipes. Pick one each, or name them
  apart ("chicken breast").
- In no step (40 lines): ingredients the directions never mention.
  Mostly salt and pepper or things to serve with, but some are real
  gaps: pumpkin-walnut-cake never adds its pumpkin, hungarian-beef-goulash
  its garlic; nannys-pizza and turkey-soup stop early.
- No directions (3): chicken-and-broccoli,
  homemade-spaghetti-or-fettuccine, veal-or-chicken-a-la-grecque. The
  printed book has to supply them.

`REVIEW-QUEUE.md` lists the recipes whose problems only the printed book
can settle (missing steps, missing amounts, doubtful numbers).

## Conventions for recipe lines

The 2026-12-16 QA pass applied these everywhere; keep to them.

- A line's `name` is the food, named plainly and in the singular ("egg",
  "caper"): the site pluralizes its last word. Size, preparation, brand
  and alternatives go in their own fields. The name is the cookbook's
  words, so it may differ between recipes ("Rummo rigatoni").
- A count of whole things gives no unit (2 eggs); `size` says how big
  (`large`); a count of pieces of something says the piece (`piece:
  clove`, `can`, `link`, `stick`). The nutrition math looks for a USDA
  portion of that name.
- A container becomes a weight with the container in `quantityNote`
  (10.75 `ounce`, note "1 can"); a size range on a count becomes a weight
  when the recipe gives one ("1 eggplant, about 2 pounds").
- A line with no number gets an `amount` instead of a quantity and unit:
  `to taste`, `pinch`, `dash`, `sprinkle`, `a little`, `handful` or
  `as needed`. The site shows it ("a pinch of nutmeg", "salt, to taste")
  and counts it as a small fixed amount. What it's for ("for frying",
  "for dredging") stays in `preparation`, with `amount: as needed`.
- Anything that adds real calories needs a quantity or an `amount`. A
  line the recipe works without is `optional: true`: left out of
  nutrition, and it needs neither.
- Frying oil is `as needed`: it isn't all eaten, and counting a quart of
  it swamps the total.
- "Salt and pepper" is two lines. An alternative at the same amount is
  `or`; one with a different amount ("or 1/2 teaspoon dried") goes in
  `preparation` in parentheses, or in `notes`.
- Each step's `uses` lists the lines it adds or works on, by name
  ("Mix first 5 ingredients" uses those five; "Combine the dry
  ingredients" uses the dry ones). Not the lines it only mentions
  ("simmer until the onion is soft"). Lines sharing a name get a `key`
  that says which is which ("salt for the filling"). The 2026-12-18 pass
  wired every recipe by reading it; keep them wired when changing steps.
- Headings are sections, in both lists ("For the filling", "Stove top
  method"). Variations, tips and yields ("Makes 2 dozen") go in `notes`.
- `author` is set when the title or a note names whose recipe it is
  ("Christine's Meatballs", "Aunt Vera's recipe"). People are written as
  the family knows them: Nanny, Aunt Gerry, Aunt Vera, Aunt Fanny,
  Christine, Delma.

## USDA matches (`food`)

Nothing checks that a match is the right food: review it by reading its
`description`. Prefer an SR Legacy food that has portion data.

Deliberate stand-ins, for foods USDA doesn't have: anise and lemon
extract use vanilla extract; apple pie spice uses cinnamon; "nuts" use
walnuts; prosciutto uses roasted ham; meat drippings use lard; marinated
artichoke hearts and canned artichoke hearts use boiled artichoke;
scungilli uses whelk; Bisquick uses biscuit dry mix; "oil" and "cooking
oil" use soybean oil; almond liqueur and anisette use coffee liqueur;
sprinkles use hard candy; giardiniera uses sour pickles; a beef roast
uses rib roast. Whole birds use meat-and-skin, which counts the bones as
meat, so "1 chicken, 2 1/2 to 3 pounds" overstates it by about a third.
