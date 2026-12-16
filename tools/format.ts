#!/usr/bin/env bun
/**
 * Rewrites every YAML file in canonical form (schema/content-yaml.ts):
 * schema field order, standard quoting and spacing, and each ingredient's
 * USDA description comment refreshed from its fdcId. Also regenerates
 * IMAGE-CREDITS.md from the recipes' imageCredit (tools/credits.ts). Files that don't parse
 * or don't pass the schema are left alone and reported.
 *
 *   bun run format
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { z } from "zod";
import {
	CookbookConfigSchema,
	EssaySchema,
	IngredientSchema,
	RecipeSchema,
} from "../schema/content-schema";
import {
	parseYaml,
	stringifyCookbook,
	stringifyEssay,
	stringifyIngredient,
	stringifyRecipe,
} from "../schema/content-yaml";
import { CREDITS_FILE, readCredits, renderCredits } from "./credits";
import { CONTENT_ROOT, getUsdaFoods } from "./load";

const foods = getUsdaFoods();
let changed = 0;
let failed = 0;

function format<S extends z.ZodTypeAny>(
	path: string,
	schema: S,
	write: (value: z.output<S>) => string,
) {
	const text = readFileSync(path, "utf8");
	let result: z.SafeParseReturnType<unknown, z.output<S>>;
	try {
		result = schema.safeParse(parseYaml(text));
	} catch (e) {
		console.log(
			`skipped ${relative(CONTENT_ROOT, path)}: ${(e as Error).message}`,
		);
		failed++;
		return;
	}
	if (!result.success) {
		console.log(
			`skipped ${relative(CONTENT_ROOT, path)}: ${result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
		);
		failed++;
		return;
	}
	const formatted = write(result.data);
	if (formatted !== text) {
		writeFileSync(path, formatted);
		changed++;
	}
}

const yamlIn = (dir: string) =>
	readdirSync(join(CONTENT_ROOT, dir))
		.filter((f) => f.endsWith(".yaml"))
		.map((f) => join(CONTENT_ROOT, dir, f));

format(
	join(CONTENT_ROOT, "cookbook.yaml"),
	CookbookConfigSchema,
	stringifyCookbook,
);
for (const path of yamlIn("essays")) format(path, EssaySchema, stringifyEssay);
for (const path of yamlIn("ingredients"))
	format(path, IngredientSchema, (entry) =>
		stringifyIngredient(
			entry,
			entry.fdcId !== undefined ? foods[entry.fdcId]?.description : undefined,
		),
	);
for (const slug of readdirSync(join(CONTENT_ROOT, "recipes"))) {
	const dir = join(CONTENT_ROOT, "recipes", slug);
	if (statSync(dir).isDirectory())
		format(join(dir, "recipe.yaml"), RecipeSchema, stringifyRecipe);
}

const creditsPath = join(CONTENT_ROOT, CREDITS_FILE);
const credits = renderCredits(readCredits(CONTENT_ROOT));
if (readFileSync(creditsPath, "utf8") !== credits) {
	writeFileSync(creditsPath, credits);
	changed++;
}

console.log(
	`${changed} file(s) reformatted${failed ? `, ${failed} skipped` : ""}`,
);
process.exit(failed > 0 ? 1 : 0);
