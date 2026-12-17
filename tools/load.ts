/**
 * Loads the cookbook content (see README.md) and checks it: each file against
 * schema/content-schema.ts, then everything the schema can't see on its own -
 * references between files, duplicate ids, images that exist, files in
 * canonical form. Problems come back as issues rather than throwing, so
 * tools/check.ts can list them all at once.
 *
 * Issues have a level:
 * - "error": the content is broken; the build refuses it.
 * - "legacy": a LEGACY allowance in use (see schema/content-schema.ts).
 *   Fine for now; `check --strict` fails on these, which is what new
 *   recipes are held to.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { z } from "zod";
import {
	type CookbookConfig,
	CookbookConfigSchema,
	type Essay,
	EssaySchema,
	type IngredientEntry,
	IngredientSchema,
	isSection,
	RecipeSchema,
	type RecipeSource,
	SLUG_PATTERN,
} from "../schema/content-schema";
import {
	IMPORTANT_CALORIES,
	isOptional,
	typicalCalories,
} from "../schema/amounts";
import { CREDITS_FILE, renderCredits } from "./credits";
import {
	parseYaml,
	stringifyCookbook,
	stringifyEssay,
	stringifyIngredient,
	stringifyRecipe,
} from "../schema/content-yaml";

/** The content repo's root: this file is in tools/. */
export const CONTENT_ROOT = join(import.meta.dir, "..");
const USDA_FOODS_PATH = join(CONTENT_ROOT, "reference", "usda-foods.json");

export interface ContentIssue {
	level: "error" | "legacy";
	/** Path relative to the content root. */
	file: string;
	message: string;
}

export interface LoadedRecipe {
	slug: string;
	/** Absolute path of the recipe's folder. */
	dir: string;
	recipe: RecipeSource;
}

export interface LoadedContent {
	root: string;
	config: CookbookConfig;
	essays: Map<string, Essay>;
	ingredients: Map<string, IngredientEntry>;
	recipes: LoadedRecipe[];
	issues: ContentIssue[];
}

export interface UsdaFood {
	fdcId: number;
	source: "sr-legacy" | "foundation";
	description: string;
	nutrients: Record<string, number | undefined>;
	portions?: { unitName: string; amount: number; gramWeight: number }[];
}

let usdaFoods: Record<string, UsdaFood> | undefined;
export function getUsdaFoods(): Record<string, UsdaFood> {
	usdaFoods ??= JSON.parse(readFileSync(USDA_FOODS_PATH, "utf8"));
	return usdaFoods as Record<string, UsdaFood>;
}

function yamlFiles(dir: string): string[] {
	if (!existsSync(dir)) return [];
	return readdirSync(dir)
		.filter((f) => f.endsWith(".yaml"))
		.sort();
}

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)$/i;

export function loadContent(root = CONTENT_ROOT): LoadedContent {
	const issues: ContentIssue[] = [];
	const rel = (path: string) => relative(root, path);
	const error = (path: string, message: string) =>
		issues.push({ level: "error", file: rel(path), message });
	const legacy = (path: string, message: string) =>
		issues.push({ level: "legacy", file: rel(path), message });

	/** Reads, parses and validates one file; null if it couldn't. Also flags non-canonical formatting. */
	function read<S extends z.ZodTypeAny>(
		path: string,
		schema: S,
		canonical: (value: z.output<S>) => string,
	): z.output<S> | null {
		if (!existsSync(path)) {
			error(path, "file is missing");
			return null;
		}
		const text = readFileSync(path, "utf8");
		let raw: unknown;
		try {
			raw = parseYaml(text);
		} catch (e) {
			error(path, `not valid YAML: ${(e as Error).message}`);
			return null;
		}
		const result = schema.safeParse(raw);
		if (!result.success) {
			for (const problem of result.error.issues) {
				const where = problem.path.length ? `${problem.path.join(".")}: ` : "";
				error(path, `${where}${problem.message}`);
			}
			return null;
		}
		if (canonical(result.data) !== text) {
			error(
				path,
				"not in canonical form (field order, quoting or spacing differ) - run `bun run format`",
			);
		}
		return result.data;
	}

	const foods = getUsdaFoods();

	// cookbook.yaml
	const configPath = join(root, "cookbook.yaml");
	const config = read(configPath, CookbookConfigSchema, stringifyCookbook);

	// essays/
	const essays = new Map<string, Essay>();
	for (const file of yamlFiles(join(root, "essays"))) {
		const slug = basename(file, ".yaml");
		const path = join(root, "essays", file);
		if (!SLUG_PATTERN.test(slug))
			error(path, "file name must be a lowercase-hyphenated slug");
		const essay = read(path, EssaySchema, stringifyEssay);
		if (essay) essays.set(slug, essay);
	}

	// ingredients/
	const ingredients = new Map<string, IngredientEntry>();
	for (const file of yamlFiles(join(root, "ingredients"))) {
		const id = basename(file, ".yaml");
		const path = join(root, "ingredients", file);
		if (!SLUG_PATTERN.test(id))
			error(path, "file name must be a lowercase-hyphenated slug");
		const entry = read(path, IngredientSchema, (value) =>
			stringifyIngredient(
				value,
				value.fdcId !== undefined ? foods[value.fdcId]?.description : undefined,
			),
		);
		if (!entry) continue;
		ingredients.set(id, entry);
		if (entry.noNutrition) {
			// Deliberately without nutrition: nothing to check.
		} else if (entry.fdcId === undefined) {
			legacy(path, "no fdcId: this ingredient has no nutrition data");
		} else {
			const food = foods[entry.fdcId];
			if (!food) {
				error(path, `fdcId ${entry.fdcId} is not in reference/usda-foods.json`);
			} else if (food.nutrients.calories === undefined) {
				legacy(
					path,
					`USDA food ${entry.fdcId} (${food.description}) has no calorie value - its nutrition would count as 0 kcal; pick another`,
				);
			}
		}
	}

	// recipes/<slug>/recipe.yaml
	const recipes: LoadedRecipe[] = [];
	const recipesDir = join(root, "recipes");
	const recipeFolders = existsSync(recipesDir)
		? readdirSync(recipesDir)
				.filter((name) => statSync(join(recipesDir, name)).isDirectory())
				.sort()
		: [];
	const idOwner = new Map<string, string>();
	const usedIngredients = new Set<string>();
	for (const slug of recipeFolders) {
		const dir = join(recipesDir, slug);
		const path = join(dir, "recipe.yaml");
		if (!SLUG_PATTERN.test(slug))
			error(dir, "folder name must be a lowercase-hyphenated slug");
		const recipe = read(path, RecipeSchema, stringifyRecipe);
		if (!recipe) continue;
		recipes.push({ slug, dir, recipe });

		const firstWithId = idOwner.get(recipe.id);
		if (firstWithId)
			error(path, `id ${recipe.id} is also used by recipes/${firstWithId}`);
		else idOwner.set(recipe.id, slug);

		for (const category of recipe.categories) {
			if (config && !config.categories.includes(category))
				error(path, `category "${category}" is not in cookbook.yaml`);
		}

		const files = readdirSync(dir);
		if (recipe.image && !files.includes(recipe.image))
			error(path, `image ${recipe.image} is not in the recipe's folder`);
		for (const file of files) {
			if (file === "recipe.yaml" || file === recipe.image) continue;
			if (IMAGE_EXTENSIONS.test(file) || !file.includes("."))
				legacy(
					join(dir, file),
					"unused file in the recipe folder (an old photo?): use it or delete it",
				);
			else error(join(dir, file), "unexpected file in the recipe folder");
		}

		if (recipe.directions.length === 0)
			legacy(path, "no directions (the recipe is all in notes?)");
		const raw = readFileSync(path, "utf8");
		if (raw.includes("\uFFFD"))
			error(path, "contains �, a character lost in an earlier migration (often °)");
		if (raw.includes("\\r") || raw.includes("\r"))
			error(path, "contains \\r: use plain \\n line breaks");
		if (recipe.servings === 1)
			legacy(path, 'servings is 1, which for migrated recipes means "unknown"');

		for (const [list, items] of [
			["ingredients", recipe.ingredients],
			["directions", recipe.directions],
		] as const) {
			items.forEach((item, index) => {
				if (
					isSection(item) &&
					(index === items.length - 1 || isSection(items[index + 1]))
				)
					error(
						path,
						`${list}.${index}: section "${item.section}" has nothing in it`,
					);
			});
		}

		recipe.ingredients.forEach((line, index) => {
			if (isSection(line)) return;
			const where = `ingredients.${index}`;
			for (const ref of [
				line.ingredient,
				...(line.or ?? []).map((c) => c.ingredient),
			]) {
				usedIngredients.add(ref);
				if (!ingredients.has(ref))
					error(path, `${where}: no ingredient "${ref}" in ingredients/`);
			}
			if (line.text !== undefined)
				legacy(path, `${where}: verbatim text override "${line.text}"`);
			const entry = ingredients.get(line.ingredient);
			const food = entry?.fdcId !== undefined ? foods[entry.fdcId] : undefined;
			if (
				food &&
				line.quantity === undefined &&
				line.quantityRange === undefined &&
				line.amount === undefined &&
				!isOptional(line.preparation)
			) {
				const calories = typicalCalories(food);
				if (calories >= IMPORTANT_CALORIES)
					legacy(
						path,
						`${where}: no amount for "${entry?.name}, about ${Math.round(calories / 10) * 10} calories in a typical amount": give a quantity, or an amount (to taste, a little...) if it's only a little`,
					);
			}
		});

		recipe.directions.forEach((step, index) => {
			if (typeof step === "string" && step.trim().endsWith(":"))
				legacy(
					path,
					`directions.${index}: "${step}" looks like a heading - make it a section`,
				);
		});
	}

	// Cross-file references.
	if (config) {
		if (config.letterFromEditor && !essays.has(config.letterFromEditor))
			error(
				configPath,
				`letterFromEditor: no essays/${config.letterFromEditor}.yaml`,
			);
		for (const slug of config.essays) {
			if (!essays.has(slug))
				error(configPath, `essays: no essays/${slug}.yaml`);
		}
		if (
			config.theme.tileImage &&
			!existsSync(join(root, "assets", config.theme.tileImage))
		)
			error(configPath, `theme.tileImage: no assets/${config.theme.tileImage}`);
	}
	const recipeIds = new Set(recipes.map((r) => r.recipe.id));
	for (const { dir, recipe } of recipes) {
		for (const id of recipe.components ?? []) {
			if (!recipeIds.has(id))
				error(join(dir, "recipe.yaml"), `components: no recipe with id ${id}`);
		}
	}
	for (const id of ingredients.keys()) {
		if (!usedIngredients.has(id))
			legacy(
				join(root, "ingredients", `${id}.yaml`),
				"no recipe uses this ingredient",
			);
	}

	const creditsPath = join(root, CREDITS_FILE);
	const credits = renderCredits(
		recipes.flatMap(({ slug, recipe }) =>
			recipe.imageCredit ? [[slug, recipe.imageCredit] as const] : [],
		),
	);
	if (!existsSync(creditsPath) || readFileSync(creditsPath, "utf8") !== credits)
		error(
			creditsPath,
			"out of date with the recipes' imageCredit: run `bun run format`",
		);

	if (!config) {
		throw new ContentError(issues);
	}
	return { root, config, essays, ingredients, recipes, issues };
}

/** Thrown when content/ is too broken to load at all (e.g. no cookbook.yaml). */
export class ContentError extends Error {
	constructor(readonly issues: ContentIssue[]) {
		super(formatIssues(issues));
	}
}

export function formatIssues(issues: ContentIssue[]): string {
	return issues
		.map(
			(i) =>
				`${i.level === "error" ? "error " : "legacy"}  ${i.file}: ${i.message}`,
		)
		.join("\n");
}
