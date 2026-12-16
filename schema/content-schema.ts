/**
 * The schema of Cooklore's content: the human-authored YAML in this repo
 * (see README.md for the layout). Everything derivable - display text,
 * nutrient contributions, nutrition tables - is NOT stored here; the
 * cooklore.net site computes it when it builds.
 *
 * Shared by `bun run check`, pull-request checks, and the site (its build
 * and its /edit page), so it must stay free of Node-only imports.
 *
 * LEGACY allowances: the recipes migrated from the old Jekyll site don't yet
 * meet the standards new content will be held to. Every field or looseness
 * that exists only for them is tagged `LEGACY` below.
 * `bun run check --strict` reports each use of one; the plan is to clean
 * them up and then delete the allowance from this file.
 */
import { z } from "zod";

/** Lowercase words joined by hyphens: "olive-oil", "anise-biscuits". */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const Slug = z
	.string()
	.regex(SLUG_PATTERN, "must be a lowercase-hyphenated slug");

const Uuid = z
	.string()
	.regex(
		/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
		"must be a lowercase UUID",
	);

const NonEmpty = z.string().trim().min(1);

/** A prose section: the letter from the editor, or an essay. content/essays/<slug>.yaml */
export const EssaySchema = z
	.object({
		heading: NonEmpty,
		/** Paragraphs separated by blank lines. Plain text, not Markdown (yet). */
		body: NonEmpty,
	})
	.strict();

/** content/cookbook.yaml: the site-wide settings and front matter. */
export const CookbookConfigSchema = z
	.object({
		name: NonEmpty,
		description: NonEmpty,
		/** BCP 47 language tag of the content, e.g. "en". */
		language: NonEmpty,
		theme: z
			.object({
				/** CSS color for links, buttons, highlights. */
				accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
				/** Background tile behind the letter, a file in assets/. */
				tileImage: z.string().optional(),
			})
			.strict(),
		/** Slug of the essay (content/essays/<slug>.yaml) shown as the letter from the editor on the home page. */
		letterFromEditor: Slug.optional(),
		/** Slugs of further essays on the home page, in order. */
		essays: z.array(Slug).default([]),
		/**
		 * Every category a recipe may use, in display order. A recipe's
		 * categories must come from this list.
		 */
		categories: z.array(NonEmpty).min(1),
	})
	.strict();

/**
 * The licenses a recipe photo may be used under, by the id `imageCredit`
 * gives. The site shows each one's name, linked to its terms. Add one here
 * only after checking it allows free use, including commercial use, with
 * no conditions the site can't meet (CC BY-SA's share-alike, for one).
 */
export const IMAGE_LICENSES = {
	/** Taken by a family member or friend, who gave it to the cookbook. */
	own: {
		name: "Shared with the cookbook by the photographer",
		url: undefined,
	},
	/** A Creative Commons public domain dedication. */
	"cc0-1.0": {
		name: "CC0 1.0",
		url: "https://creativecommons.org/publicdomain/zero/1.0/",
	},
	/** Work of the U.S. federal government (USDA photos, say): no copyright. */
	"public-domain-us-government": {
		name: "Public domain (U.S. government work)",
		url: "https://www.usa.gov/government-copyright",
	},
	/** Free use, including commercial, attribution not required. */
	pixabay: {
		name: "Pixabay Content License",
		url: "https://pixabay.com/service/license-summary/",
	},
} as const satisfies Record<string, { name: string; url: string | undefined }>;

export type ImageLicense = keyof typeof IMAGE_LICENSES;

/**
 * Where a recipe's photo came from. Every photo has one, even where the
 * license doesn't ask for credit. IMAGE-CREDITS.md lists them all; it's
 * generated from these (`bun run format`).
 */
export const ImageCreditSchema = z
	.object({
		/** Who took the photo: a person, or the organization that published it ("U.S. Department of Agriculture"). */
		by: NonEmpty,
		/** The site it was published on, when that isn't `by` itself: "Pixabay", "Flickr". */
		via: NonEmpty.optional(),
		/** The page the photo came from. Required unless it's the photographer's own (license `own`). */
		source: z.string().url().optional(),
		/** One of IMAGE_LICENSES. */
		license: z.enum(
			Object.keys(IMAGE_LICENSES) as [ImageLicense, ...ImageLicense[]],
		),
	})
	.strict()
	.refine((credit) => credit.license === "own" || credit.source, {
		message: "source is required: link the page the photo came from",
		path: ["source"],
	});

export type ImageCredit = z.infer<typeof ImageCreditSchema>;

/**
 * One food in Cooklore's ingredient list: ingredients/<id>.yaml,
 * where the file name is the ingredient's id. Recipes refer to ingredients
 * by that id, so a fix here (a better USDA match, say) reaches every recipe
 * that uses it.
 */
export const IngredientSchema = z
	.object({
		/**
		 * The casual name used in recipe text, singular where that makes sense:
		 * "olive oil", "egg". Display text pluralizes it as needed.
		 *
		 * LEGACY: names came over verbatim from parsed recipe lines, so the list
		 * has near-duplicates ("egg"/"eggs", "onion"/"onions"), entries that
		 * aren't single foods ("salt and pepper"), and odd fragments. Merge and
		 * rename them (updating the recipes that refer to them).
		 */
		name: NonEmpty,
		/**
		 * The USDA FoodData Central food supplying this ingredient's nutrition:
		 * a key of reference/usda-foods.json. The comment after it in the YAML file
		 * names the food, for reviewers; it's informational only.
		 *
		 * LEGACY: optional only because some migrated names have no confident
		 * match. New ingredients must have one, or `noNutrition`. Some existing matches are also simply wrong ("red food
		 * coloring" -> sour cherries, "tomato soup" -> grape tomatoes); no check
		 * can catch those, they need a human or a careful agent.
		 */
		fdcId: z.number().int().positive().optional(),
		/**
		 * True for things that are in a recipe but add no nutrition worth
		 * counting (water, food coloring, anise oil by the drop) or aren't food
		 * at all: an explicit "no nutrition" instead of an fdcId, so they don't
		 * count as missing matches.
		 */
		noNutrition: z.literal(true).optional(),
	})
	.strict()
	.refine((entry) => !(entry.fdcId !== undefined && entry.noNutrition), {
		message: "give fdcId or noNutrition, not both",
		path: ["noNutrition"],
	});

const QuantityRangeSchema = z
	.object({ min: z.number().positive(), max: z.number().positive() })
	.strict()
	.refine((r) => r.min < r.max, "min must be less than max");

/** An "or" choice on an ingredient line. It shares the line's quantity and unit. */
export const IngredientChoiceSchema = z
	.object({
		/** Id of an ingredient in ingredients/. */
		ingredient: Slug,
		preparation: NonEmpty.optional(),
	})
	.strict();

/**
 * One line of a recipe's ingredient list, by reference: which ingredient,
 * how much, and how it's prepared. The display text ("2 cups flour,
 * sifted") is generated from these fields (lib/format-ingredient.ts).
 */
export const RecipeIngredientSchema = z
	.object({
		/** Id of an ingredient in ingredients/. */
		ingredient: Slug,
		/** The amount. Leave it out for a range (see quantityRange) or for "to taste" lines. */
		quantity: z.number().positive().optional(),
		/** "3 1/2 to 4 cups": both bounds. Nutrition uses the upper one. Use instead of quantity. */
		quantityRange: QuantityRangeSchema.optional(),
		/**
		 * The measuring word ("cup", "tablespoon", "pound"), or, for things
		 * counted whole, the thing itself ("egg", "large onion").
		 *
		 * LEGACY: free text. The migrated recipes use ~110 distinct values,
		 * some of them parser debris ("and", "leave", "small oil", "thick",
		 * "to taste"). This should become a fixed list of units the nutrition
		 * math can convert to grams.
		 */
		unit: NonEmpty.optional(),
		/** Container info kept alongside a total, e.g. "1 can" for "10 3/4 ounces (1 can)". */
		quantityNote: NonEmpty.optional(),
		/** "finely chopped", "softened". */
		preparation: NonEmpty.optional(),
		/** Other ingredients that can stand in for this one ("penne or ziti"), at the same amount. */
		or: z.array(IngredientChoiceSchema).min(1).optional(),
		/**
		 * LEGACY: the line exactly as the old cookbook printed it, shown instead
		 * of the generated text. Present on ~500 migrated lines whose structured
		 * fields don't fully capture the original wording (unparsed amounts,
		 * "plus 1 teaspoon", "if desired", "or more to taste", ...). Fix the
		 * structured fields until the generated text says what this does, then
		 * delete it. New lines may not have it.
		 */
		text: NonEmpty.optional(),
	})
	.strict()
	.refine(
		(line) => line.quantity === undefined || line.quantityRange === undefined,
		"give quantity or quantityRange, not both",
	);

/**
 * A heading inside a recipe's ingredients or directions ("For the
 * meatballs", "To brown the sausages"). It titles the items after it, up to
 * the next section. Lists without sections are fine.
 */
export const SectionSchema = z
	.object({
		section: NonEmpty,
	})
	.strict();

/**
 * A recipe: recipes/<slug>/recipe.yaml. The folder name is the
 * recipe's slug (its URL: /recipes/<slug>), and the folder also holds its
 * photo.
 *
 * Text fields: LEGACY: four characters in three recipes' text were lost in an
 * earlier migration and show as "\uFFFD" (�), mostly degree signs ("500�
 * oven"). Line breaks are "\n" only; "\r" is an error.
 */
export const RecipeSchema = z
	.object({
		/** Permanent id, a UUID. Never changes, even if the recipe is renamed. */
		id: Uuid,
		title: NonEmpty,
		/** One or two sentences introducing the dish. Optional: most migrated recipes have none yet. */
		description: NonEmpty.optional(),
		/**
		 * Whose recipe it is, as the family knows them: "Nanny", "Aunt Gerry",
		 * "Ann Landers". Searchable. Write a person's name the same way in
		 * every recipe, so a search for them finds all of theirs.
		 */
		author: NonEmpty.optional(),
		/** Who added it to the cookbook, if not the author: "Christine". Searchable. */
		contributor: NonEmpty.optional(),
		/** From cookbook.yaml's categories list. */
		categories: z.array(NonEmpty).min(1),
		tags: z.array(NonEmpty).default([]),
		/**
		 * How many people it serves.
		 *
		 * LEGACY: the old site defaulted every recipe to 1, so for migrated
		 * recipes "1" means "unknown", and the build publishes it that way (no
		 * serving count, nutrition as a whole-recipe total only). Set real
		 * counts, then trust 1 like any other number.
		 */
		servings: z.number().int().positive(),
		/** The photo's file name, in this recipe's folder. Needs `imageCredit`. */
		image: z.string().optional(),
		/** Where the photo came from and its license: see ImageCreditSchema. Required with `image`. */
		imageCredit: ImageCreditSchema.optional(),
		/**
		 * LEGACY: may be empty. Four migrated recipes ("Perfect Roast Beef",
		 * "Turkey in a Bag", ...) keep everything in `notes` as prose, and one
		 * has ingredients but no directions. Split their notes into proper
		 * lists, then require at least one of each.
		 */
		ingredients: z.array(z.union([RecipeIngredientSchema, SectionSchema])),
		/**
		 * The steps, in order, one per entry, optionally split into sections.
		 * LEGACY: may be empty, see ingredients. Some migrated recipes also have
		 * section headings written as steps ("To brown Sausages:"); make those
		 * sections.
		 */
		directions: z.array(z.union([NonEmpty, SectionSchema])),
		/** Tips, variations, history. Paragraphs separated by blank lines. */
		notes: NonEmpty.optional(),
		/** Ids of other recipes this one uses (a sauce, a dough). */
		components: z.array(Uuid).optional(),
	})
	.strict()
	.refine((recipe) => !recipe.image || recipe.imageCredit, {
		message: "a photo needs an imageCredit: who took it, where it came from, its license",
		path: ["imageCredit"],
	})
	.refine((recipe) => recipe.image || !recipe.imageCredit, {
		message: "imageCredit without an image",
		path: ["imageCredit"],
	});

export type Essay = z.infer<typeof EssaySchema>;
export type CookbookConfig = z.infer<typeof CookbookConfigSchema>;
export type IngredientEntry = z.infer<typeof IngredientSchema>;
export type IngredientChoice = z.infer<typeof IngredientChoiceSchema>;
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
export type Section = z.infer<typeof SectionSchema>;
export type RecipeSource = z.infer<typeof RecipeSchema>;

export function isSection(item: unknown): item is Section {
	return typeof item === "object" && item !== null && "section" in item;
}
