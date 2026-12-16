# Recipes to check against the printed book

The QA pass of 2026-12-16 fixed what the evidence supported and listed
here what it couldn't settle: things only the printed page (or the
family) can answer. When one is resolved, fix the recipe and delete its
line.

## Parts of the recipe are missing

- **chicken-and-broccoli**: the directions were lost in migration; only a
  garbled ingredient fragment was left (now ingredient lines: spaghetti,
  onion, garlic).
- **homemade-spaghetti-or-fettuccine**: no directions; the amounts read
  like per-egg ratios ("2/3 to 1 cup flour per egg").
- **veal-or-chicken-a-la-grecque**: the ingredient list had been pasted
  into the directions (now rebuilt as ingredient lines); the directions
  themselves are missing.
- **turkey-soup**: the directions stop after "Place turkey carcass, neck,
  giblets and stock".
- **nannys-pizza**: the directions stop once the dough has risen; no
  assembling or baking.
- **grandma-caliendos-cheesecake**: no baking time or temperature. Its
  own note also doubts it's Grandma's recipe.
- **stuffed-flounder**: the first step (mixing the filling) was missing,
  reconstructed from the ingredient list. No amounts.
- **liver-pate**: the last steps ("roll like jelly roll", slice, brown at
  425°) look like a variation on trimmed white bread that lost its
  heading.

## Amounts missing or doubtful

- No amounts at all: **catfish**, **eggplant-parmigiana**,
  **flos-baked-clams**, **pasta-a-lese**, **zeppoli**,
  **easy-bake-chicken**.
- Some amounts missing: **mexican-pizza** (all but the beans),
  **mussels-marinara** (mussels, oil, basil, linguine), **potato-cakes**
  (cheese, cracker meal, garlic), **baked-clams-ii** (bread crumbs, lemon
  juice), **carusela** (milk, cheese, bread per batch), **stufolli**
  (flour), **shrimp-creole** (shortening), **perfect-roast-beef**,
  **turkey-in-a-bag** (size of roast or bird).
- Ingredients the directions use but the list lacked, added without an
  amount: **aunt-fannys-baked-chicken** (the chicken),
  **carrot-tsimmes** (raisins), **shepherds-pie** (celery),
  **scallops-with-a-white-wine-mushroom-sauce-over-pasta** (the pasta).
- **hungarian-beef-goulash**: the directions call for 1 gallon brown
  stock, a large can of tomato puree and 1/2 pound bread flour, but the
  list had 4 cups water and 5 bouillon cubes. The missing ones were added;
  the quantities need the original.
- **cheeseless-cheese-cake**: how much boiling water for the gelatin?
- **quick-sausage-sauce**: how big is "1 large jar" of spaghetti sauce?
- Printed amounts that made no sense, corrected by guess:
  **date-nut-bread** flour "11 3/4 cups" (now 1 3/4),
  **chocolate-zucchini-cake** "2 cubes sugar" (now 2 cups),
  **shrimply-divine-dip** "1/2 cube shrimp" (now 1/2 cup),
  **cappelletti-dough** "1/2 milk" (now 1/2 cup).
- **sticky-chicken-fricassee**, **oven-fried-chicken**: "1 chicken" given
  a weight of 2 1/2 to 3 pounds so nutrition can count it.

## Other questions

- **cream-puffs**: "I believe this is Aunt Gerry's recipe": confirm, then
  set `author`.
- **pepperoni-palm-tree**: "Stick ape on top of tree": what goes on top?
- **mary-ann-mckennas-oatmeal-applesauce-bread**: titled "applesauce",
  but the list has chopped apple and no applesauce.
- **sour-cream-dressing**: titled "sour cream", but made with mayonnaise
  and buttermilk.
- **wheat-muffins**: titled "wheat", but made with plain flour.
- **ultimate-pancakes**: an alternative read as "reduced-fat wheat
  crackers" was taken to be reduced-fat Bisquick.
- **moms-easter-grain-pie**: this is Dom DeLuise's version; its note asks
  for the Caliendo family's Pizza Grana.
- **stufolli**: the title is now "Struffoli". The folder (its URL) still
  says stufolli; rename it only with a redirect.

## Servings

`bun run check --list` names the 82 recipes whose servings are still
unknown (1). Most give no yield at all; a printed "makes 3 dozen" or "two
loaves" would settle them. Set by convention, so worth a glance: loaves
of bread as 12 slices (date-nut-bread, maple-buttermilk-bread,
mary-ann-mckennas-oatmeal-applesauce-bread, whole-wheat-banana-bread), a
batch of muffins as 12 (cranberry-orange-muffins, wheat-muffins),
italian-zucchini-bake as 4, mushroom-salad as 4, cheeseless-cheese-cake
as 4 (its "1/4 pie equals" note), new-england-clam-chowder-quiche as 6.
