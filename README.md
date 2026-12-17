# Cooklore content

Everything people write for the Caliendo family cookbook lives here, as
YAML. The site, [cooklore.net](https://cooklore.net), is built from it:
ingredient display text, nutrition facts, and pages are all computed when
the site is built, never stored here.

```
cookbook.yaml                  the cookbook's name, theme (strands or recipe-box), categories, and which essays the home page shows
essays/<slug>.yaml             the letter from the editor and other essays: a heading and a body
ingredients/<id>.yaml          the ingredient list: a name, and the USDA food that gives its nutrition
recipes/<slug>/recipe.yaml     one recipe; the folder name is its web address (/recipes/<slug>)
recipes/<slug>/<photo>         its photo
IMAGE-CREDITS.md               every photo's credit (generated: bun run format)
assets/                        site images (the background tile)
reference/usda-foods.json      the USDA FoodData Central foods ingredients can point to
schema/                        the rules (Zod), and the writer for the standard file layout
tools/                         check and format
```

## A recipe

```yaml
id: ed4c4a31-2fbe-4541-9fb3-e1c6b10e8fef   # a UUID; never changes
title: Anise Biscuits
description: Crisp, twice-baked Christmas cookies.   # optional
author: Nanny                               # whose recipe it is (optional)
contributor: Christine                      # who added it (optional)
categories:
  - Desserts                                # from cookbook.yaml's list
servings: 36
image: anise-biscuits.jpg                   # a file in this folder
imageCredit:                                # required with image
  by: LoboStudioHamburg                     # who took the photo
  via: Pixabay                              # where it was published (optional)
  source: https://pixabay.com/photos/biscotti-pastries-sweet-biscuits-66510/   # the page it came from
  license: pixabay                          # own, cc0-1.0, public-domain-us-government or pixabay
ingredients:
  - section: For the biscuits               # optional headings, in ingredients or directions
  - ingredient: canola-oil                  # an id from ingredients/
    quantity: 1
    unit: cup
    or:
      - ingredient: vegetable-oil           # same amount
  - ingredient: almonds
    quantity: 1
    unit: cup
    preparation: sliced
  - ingredient: flour                       # "3 to 3 1/2 cups flour"
    quantityRange:
      min: 3
      max: 3.5
    unit: cup
  - ingredient: salt                        # "a pinch of salt": an amount without a number
    amount: pinch                           # to taste, pinch, dash, sprinkle, a little, handful, as needed
directions:
  - Beat the eggs until frothy.
  - Add the sugar and beat some more.
notes: |
  Optional tips, variations and history.
```

Ingredient lines refer to the ingredient list by id rather than spelling
foods out, so a correction to an ingredient (a better USDA match) reaches
every recipe that uses it. A new ingredient is a new file in
`ingredients/`, with the USDA FoodData Central id (`fdcId`) of the food
that best matches it.

(The comments above are only explanation. Files hold no comments of their
own, apart from the USDA food's name after each `fdcId`, which is written
automatically.)

The full rules are in `schema/content-schema.ts`.

## Checking

```bash
bun install
bun run check                    # must pass before anything is merged
bun run check --strict <paths>   # what new recipes and ingredients are held to
bun run format                   # rewrite files in the standard layout
```

Pull requests run both checks automatically.

Some recipes from the old printed cookbook don't meet today's rules yet.
The check counts those `LEGACY` exceptions; they're being cleaned up.

## Photos

A recipe's photo must be one you took yourself, in the public domain
(CC0, or a U.S. government work), or under the
[Pixabay Content License](https://pixabay.com/service/license-summary/).
Nothing under a license that needs attribution or share-alike (CC BY,
CC BY-SA), and nothing copied from another site.

Every photo needs an `imageCredit`: who took it (`by`), the site it was
published on (`via`), the page it came from (`source`, unless it's your
own), and its `license`, one of the ids in `IMAGE_LICENSES`
(`schema/content-schema.ts`): `own`, `cc0-1.0`,
`public-domain-us-government` or `pixabay`. The site shows the credit
under the photo. `IMAGE-CREDITS.md` is generated from these: run
`bun run format` after adding a photo (`bun run check` fails until you do).
