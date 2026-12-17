/**
 * Reads and writes the content's YAML files in one canonical form: fields
 * in schema order, block style, no line wrapping. Everything that writes
 * content (scripts, the site's /edit page) goes through here, so saving an
 * unchanged recipe produces no diff and a pull request shows only what
 * someone actually changed. `bun run check` flags files that aren't in
 * this form.
 */
import { Document, parse, Scalar } from "yaml";
import {
	type CookbookConfig,
	type Essay,
	type IngredientEntry,
	isSection,
	type RecipeSource,
} from "./content-schema";

const KEY_ORDER = {
	cookbook: [
		"name",
		"description",
		"language",
		"theme",
		"letterFromEditor",
		"essays",
		"categories",
	],
	theme: ["accentColor", "tileImage"],
	essay: ["heading", "body"],
	ingredient: ["name", "fdcId", "noNutrition"],
	recipe: [
		"id",
		"title",
		"description",
		"author",
		"contributor",
		"categories",
		"tags",
		"servings",
		"image",
		"imageCredit",
		"ingredients",
		"directions",
		"notes",
		"components",
	],
	line: [
		"ingredient",
		"quantity",
		"quantityRange",
		"amount",
		"unit",
		"quantityNote",
		"preparation",
		"or",
		"text",
	],
	choice: ["ingredient", "preparation"],
	credit: ["by", "via", "source", "license"],
	range: ["min", "max"],
} as const;

/** Copies `obj` with keys in `order` (unknown keys last), dropping undefined values and empty optional lists. */
function ordered<T extends object>(
	obj: T,
	order: readonly string[],
	dropEmpty: readonly string[] = [],
): Record<string, unknown> {
	const source = obj as Record<string, unknown>;
	const keys = [
		...order.filter((k) => k in source),
		...Object.keys(source).filter((k) => !order.includes(k)),
	];
	const out: Record<string, unknown> = {};
	for (const key of keys) {
		const value = source[key];
		if (value === undefined) continue;
		if (dropEmpty.includes(key) && Array.isArray(value) && value.length === 0)
			continue;
		out[key] = value;
	}
	return out;
}

function stringify(doc: Document): string {
	return doc.toString({ lineWidth: 0, minContentWidth: 0 });
}

export function parseYaml(text: string): unknown {
	return parse(text);
}

export function stringifyCookbook(config: CookbookConfig): string {
	const value = ordered(config, KEY_ORDER.cookbook, ["essays"]);
	value.theme = ordered(config.theme, KEY_ORDER.theme);
	return stringify(new Document(value));
}

export function stringifyEssay(essay: Essay): string {
	return stringify(new Document(ordered(essay, KEY_ORDER.essay)));
}

/** `usdaDescription`, when given, is written as a comment after fdcId so reviewers can see what it points at. */
export function stringifyIngredient(
	entry: IngredientEntry,
	usdaDescription?: string,
): string {
	const doc = new Document(ordered(entry, KEY_ORDER.ingredient));
	if (usdaDescription && entry.fdcId !== undefined) {
		const node = doc.get("fdcId", true);
		if (node instanceof Scalar) node.comment = ` ${usdaDescription}`;
	}
	return stringify(doc);
}

export function stringifyRecipe(recipe: RecipeSource): string {
	const value = ordered(recipe, KEY_ORDER.recipe, ["tags"]);
	if (recipe.imageCredit)
		value.imageCredit = ordered(recipe.imageCredit, KEY_ORDER.credit);
	value.ingredients = recipe.ingredients.map((line) => {
		if (isSection(line)) return { section: line.section };
		const out = ordered(line, KEY_ORDER.line);
		if (line.quantityRange)
			out.quantityRange = ordered(line.quantityRange, KEY_ORDER.range);
		if (line.or)
			out.or = line.or.map((choice) => ordered(choice, KEY_ORDER.choice));
		return out;
	});
	return stringify(new Document(value));
}
