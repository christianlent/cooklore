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

## LEGACY allowances

The 282 recipes migrated from the old site don't meet today's rules. The
schema lets them through with allowances, each tagged `LEGACY` in
`schema/content-schema.ts`. `bun run check` counts their uses, and
`bun run check --list` names each one. As uses are cleaned up, delete the
allowance from the schema and from this list.

- `text` on an ingredient line (~500 lines): the old line verbatim, shown
  instead of the text generated from the structured fields. Fix the fields
  until the generated text says the same, then remove `text`.
- Ingredients with no `fdcId` (120), wrong matches ("red food coloring" →
  sour cherries, "tomato soup" → grape tomatoes, "meatball" → meatless
  meatballs), near-duplicates ("egg"/"eggs"), and non-foods ("salt and
  pepper"). `reference/usda-foods.json` is the USDA database to match
  against.
- `unit` is free text (~110 values, some parser debris like "and").
  It should become a fixed list the nutrition math can convert to grams.
- `servings: 1` means "unknown" for migrated recipes, and the site shows it
  that way (nutrition for the whole recipe only).
- Empty `ingredients`/`directions`: four recipes written as prose in `notes`.
- 44 steps that are really headings ("To brown Sausages:"): make them
  `- section: ...` items.
- "�" for characters lost in an earlier migration (mostly °), in three
  recipes.
