# Cookbook format, version 1

A cookbook is a folder of YAML files and photos. This folder is the whole
contract: three JSON Schemas, the unit table, and this page for what a
schema can't say. Nothing here depends on any program that reads
cookbooks; Cooklore (cooklore.net) is one.

Published at `https://cooklore.net/schema/v1/`. A cookbook keeps an
unedited copy of the version it's written to in its own `schema/v1/`, so
its checks run without fetching anything. A published version may gain
optional fields, which leave every valid cookbook valid and meaning what
it did (a cookbook that uses one needs a copy that has it). Any other
change (one that could make a valid cookbook invalid, or change what a
valid one means) is a new version in a new folder.

Added to version 1 since it was first published: a recipe's `video`;
steps' `uses`, and lines' `key`; a recipe's `times`, `ingredientsImage`,
`equipment`, `tips`, `variations`, `storage`, `faq` and `serveWith`,
steps' `image`, lines' `note`, and the cookbook's `collections`.

## Layout

```
cookbook.yaml                 the cookbook: name, locale, measures, categories, front matter   cookbook.schema.json
essays/<slug>.yaml            an essay or the letter from the editor                           essay.schema.json
recipes/<slug>/recipe.yaml    one recipe                                                       recipe.schema.json
recipes/<slug>/<photo>        its photos (.jpg, .jpeg, .png or .webp)
```

A `<slug>` is lowercase letters and digits in words joined by hyphens
(`nannys-pizza`). A recipe's slug is its folder name; a reader may use it
as the recipe's address, but files refer to recipes by their `id`, so a
renamed folder breaks nothing. Other files and folders (a README, CI
configuration, a reader's own settings) are allowed and ignored.

Files are YAML 1.2 (core schema), UTF-8, with `\n` line breaks. Comments
are allowed and mean nothing.

## Rules across files

A schema checks one file. These hold across them; readers should report a
break, not refuse the cookbook over it:

- Every recipe `id` is different.
- A recipe's `categories` are among `cookbook.yaml`'s.
- A recipe's `image`, `ingredientsImage` and steps' `image` are files in
  its folder.
- `cookbook.yaml`'s `letterFromEditor` and `essays` name files in `essays/`.
- `featured[].recipe`, `collections[].recipes`, and a recipe's
  `components` and `serveWith` are ids of recipes.
- An essay's `pullQuote` appears in its `body`.
- A `quantityRange`'s `min` is less than its `max`.
- Each of a step's `uses` names one of its recipe's lines: the line with
  that `key`, or else the one line with that `name` and no key. A `key`
  differs from every other line's key and name.

## Steps

A step is its text, or its text and the lines it `uses`, so a reader can
show which ingredients go into it. A step uses a line when it adds or
works on it ("Mix first 5 ingredients", "Combine the dry ingredients"),
not when it only mentions what's already in the pot. A line can be used
by several steps.

```yaml
directions:
  - text: Saute the onion and garlic in the oil.
    uses: [onion, garlic, olive oil]
  - Simmer 20 minutes.
```

Two lines with the same name (salt for the dough, salt for the filling)
get a `key` each, which steps use instead:

```yaml
  - name: salt
    key: salt for the filling
```

A step can have a photo, `image`. Without its own `imageCredit` it is the
cookbook's own, like `ingredientsImage` (a photo of the ingredients laid
out) without `ingredientsImageCredit`.

## Around the recipe

All optional, so a recipe can be as short as a card in a box:

```yaml
times: { prep: 20, cook: 180 }     # minutes; also rest (rising, chilling), and total when it isn't their sum
equipment:
  - A heavy 8-quart pot
tips:
  - Stir from the bottom; tomato paste scorches easily.
variations:
  - Add a pork bone with the meat.
storage: |-
  Keeps 4 days in the refrigerator, and freezes for 3 months.
faq:
  - question: Can I use fresh tomatoes?
    answer: Yes, about 5 pounds, peeled and crushed.
serveWith:
  - 0132c426-fb76-4bec-85f8-bf8d51bf0944   # another recipe's id
```

`notes` is the family's own words about the recipe: its history,
memories. A line's `note` is advice about that ingredient: what to buy,
what to use instead.

`cookbook.yaml`'s `collections` name groups of recipes ("Christmas Eve"),
each a `name`, an optional `description`, and recipe ids.

## Ingredient lines

Each line says what (`name`, in the cookbook's own words), how much, and
how it's prepared. Readers generate the printed line from the fields; a
`text` says it exactly instead, for lines the fields can't.

How much is one of:

- **Measured**: `quantity` (or `quantityRange`) and a `unit`: 1.5 cup.
- **Counted**: `quantity` and no unit. What's counted is the thing itself
  (2 eggs), or a `piece` of it (4 cloves of garlic, 2 cans of tomatoes),
  optionally with a `size` (1 large onion, 1 small can).
- **Without a number**: an `amount`: to taste, pinch, dash, sprinkle, a
  little, handful, as needed.
- **Unsaid**: none of these. Allowed; a reader can't count its nutrition.

### Units

`unit` is a name (`cup`, `tablespoon`, `ounce`, `gram`...) or a UCUM code
(`[cup_us]`, `mL`, `g`...). `units.json` gives each one's exact meaning as
a UCUM expression (https://ucum.org/ucum) and its value in milliliters or
grams. A name's meaning depends on `cookbook.yaml`'s `measures`: in a `us`
cookbook a cup is NIST's 236.5882365 mL, in a `metric` or `imperial` one
250 mL. Write a UCUM code to say exactly which, whatever the cookbook's
measures.

### Food

`food` says which food in a nutrition database the ingredient is, so a
reader can work out nutrition: `{db: usda-fdc, id: 168894}` is FoodData
Central's food 168894 (https://fdc.nal.usda.gov/food-details/168894). Its
optional `description` is the database's own name for the food, so a
person can see what the id means. Give `noNutrition: true` instead for
things that add nothing worth counting (water) or aren't food. A line
with neither is allowed; a reader can't count its nutrition.

`amount`s count as a fixed number of teaspoons: to taste and dash 1/8,
pinch 1/16, sprinkle 1, a little 3, as needed 3, handful 12. A line
marked `optional: true` counts as nothing.

## Checking a cookbook

Any JSON Schema (2020-12) validator that reads YAML will do. On GitHub:

```yaml
# .github/workflows/check.yml
on: [pull_request, push]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pipx run check-jsonschema --schemafile schema/v1/cookbook.schema.json cookbook.yaml
      - run: pipx run check-jsonschema --schemafile schema/v1/essay.schema.json essays/*.yaml
      - run: pipx run check-jsonschema --schemafile schema/v1/recipe.schema.json recipes/*/recipe.yaml
```
