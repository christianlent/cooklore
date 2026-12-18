# The Caliendo Cookbook

The Caliendo family's recipes and stories, as YAML, written in the
[cookbook format](schema/v1/README.md) (version 1). The format is the
whole contract: this repo holds data and the format's schemas, no code.
[cooklore.net](https://cooklore.net) publishes it with Cooklore; any
other program that reads the format could too.

```
cookbook.yaml                  the cookbook: name, locale and measures, categories, featured recipes, the family
essays/<slug>.yaml             the letter from the editor and other essays
recipes/<slug>/recipe.yaml     one recipe; the folder name is its web address (/recipes/<slug>)
recipes/<slug>/<photo>         its photo
schema/v1/                     the cookbook format: JSON Schemas, units, and the rules (README.md). An unedited copy.
cooklore.yaml                  how cooklore.net publishes it (theme, address): Cooklore's, not the format's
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
servings: 36                                # optional: leave it out when unknown
image: anise-biscuits.jpg                   # a file in this folder
imageCredit:                                # required with image
  by: LoboStudioHamburg                     # who took the photo
  via: Pixabay                              # where it was published (optional)
  source: https://pixabay.com/photos/biscotti-pastries-sweet-biscuits-66510/
  license: pixabay                          # own, cc0-1.0, public-domain-us-government or pixabay
ingredients:
  - section: For the biscuits               # optional headings, in ingredients or directions
  - name: canola oil                        # in the cookbook's own words
    quantity: 1
    unit: cup                               # cup, tablespoon, ounce, pound, gram... (schema/v1/units.json)
    food: { db: usda-fdc, id: 748278, description: "Oil, canola" }   # its USDA food, for nutrition
    or:
      - name: vegetable oil                 # same amount
        food: { db: usda-fdc, id: 172370 }
  - name: egg
    quantity: 6                             # counted: no unit
    size: large                             # optional: small, medium, large, extra-large, jumbo
  - name: garlic
    quantity: 2
    piece: clove                            # counted in pieces: clove, can, package, stick...
  - name: flour                             # "3 to 3 1/2 cups flour"
    quantityRange: { min: 3, max: 3.5 }
    unit: cup
  - name: salt                              # "a pinch of salt": an amount without a number
    amount: pinch                           # to taste, pinch, dash, sprinkle, a little, handful, as needed
  - name: almonds
    quantity: 1
    unit: cup
    preparation: sliced
    optional: true
  - name: water
    quantity: 1
    unit: cup
    noNutrition: true                       # instead of food, for things with none worth counting
directions:
  - text: Beat the eggs until frothy.       # a step, and the lines it uses
    uses: [egg]
  - text: Add the oil and beat some more.
    uses: [canola oil]
  - Bake at 375° for 15 minutes.            # a step that adds nothing
notes: |
  Optional tips, variations and history.
```

A line's `food` names a food in USDA FoodData Central
(https://fdc.nal.usda.gov/food-details/748278 for the canola oil): that's
where its nutrition comes from. `description` is FoodData Central's own
name for it, so a reviewer can see what the id means. Find foods on
FoodData Central's site; prefer an "SR Legacy" one, which has portion
weights (a cup, a large one). A line without a food is fine: its
nutrition just isn't counted, and the editor can match it later.

A step's `uses` names the lines it adds or works on, so the site can
show which ingredients go into it. Two lines with the same name (salt in
the dough and in the filling) get a `key` each (`key: salt for the
filling`), and steps use that.

A recipe can also say how long it takes (`times: { prep: 20, cook: 180 }`,
in minutes), what special tools it needs (`equipment`), and give `tips`,
`variations`, `storage` (keeping and reheating), questions people ask
(`faq`), and other recipes to serve with it (`serveWith`, by id). Steps
and the ingredients can have photos, and a line a `note` ("regular olive
oil, not extra virgin"). `notes` stays the family's own words: history
and memories. `cookbook.yaml`'s `collections` group recipes under a name
("Christmas Eve"). All of it is optional (schema/v1/README.md).

Units mean what `cookbook.yaml`'s `measures: us` says: US customary, as
NIST defines them (schema/v1/units.json).

## Checking

Pull requests run the format's check (`.github/workflows/check.yml`):
every file against its schema. To run it yourself, with Python:

```bash
pipx run check-jsonschema --schemafile schema/v1/recipe.schema.json recipes/*/recipe.yaml
```

Editors that understand JSON Schema check as you type: VS Code with the
YAML extension does, through `.vscode/settings.json`.

Cooklore also reports what's missing or doubtful (recipes without
servings, lines without amounts or foods): `bun run content:check` in
Cooklore's repo, which reads this one.

## Photos

A recipe's photo must be one you took yourself, in the public domain
(CC0, or a U.S. government work), or under the
[Pixabay Content License](https://pixabay.com/service/license-summary/).
Nothing under a license that needs attribution or share-alike (CC BY,
CC BY-SA), and nothing copied from another site. Every photo needs an
`imageCredit`; the site shows it under the photo.
