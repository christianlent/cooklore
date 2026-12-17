/**
 * Amounts a recipe line can give without a number, and how much a line
 * with no amount at all could matter.
 *
 * A line's `amount` ("a pinch of salt", "Parmesan, to taste") stands for a
 * small, fixed quantity: the site counts it in nutrition as the number of
 * teaspoons below, weighed with the food's own USDA density. Lines like
 * that never hold up a recipe's nutrition.
 *
 * A line with no quantity and no `amount` is a gap. Whether it matters
 * depends on the food: a typical amount of flour is hundreds of calories,
 * of lettuce a handful. `typicalCalories` guesses that from the food's own
 * USDA portions; `bun run check` reports gaps worth IMPORTANT_CALORIES or
 * more, and the site withholds a recipe's nutrition while such a gap is a
 * real share of it.
 */

export const SMALL_AMOUNTS = {
	/** "salt, to taste" */
	"to taste": { teaspoons: 1 / 8, before: null, after: "to taste" },
	/** "a pinch of nutmeg" */
	pinch: { teaspoons: 1 / 16, before: "a pinch of", after: null },
	/** "a dash of hot sauce" */
	dash: { teaspoons: 1 / 8, before: "a dash of", after: null },
	/** "a sprinkle of Parmesan" */
	sprinkle: { teaspoons: 1, before: "a sprinkle of", after: null },
	/** "a little oil" */
	"a little": { teaspoons: 3, before: "a little", after: null },
	/** "a handful of Romano cheese" */
	handful: { teaspoons: 12, before: "a handful of", after: null },
	/**
	 * "flour, as needed", and for lines whose preparation says what for:
	 * "flour, for dredging", "oil, for the pan" (shown without "as needed").
	 */
	"as needed": { teaspoons: 3, before: null, after: "as needed" },
} as const;

export type SmallAmount = keyof typeof SMALL_AMOUNTS;
export const SMALL_AMOUNT_NAMES = Object.keys(SMALL_AMOUNTS) as [
	SmallAmount,
	...SmallAmount[],
];

/** A gap in a line's amount is reported when a typical amount of the food is worth this many calories or more. */
export const IMPORTANT_CALORIES = 100;

/** Lines that say they're optional don't need an amount: nutrition leaves them out. */
export function isOptional(preparation: string | undefined): boolean {
	return /\b(optional|if desired)\b/i.test(preparation ?? "");
}

interface FoodLike {
	nutrients: { calories?: number };
	portions?: { amount: number; gramWeight: number }[];
}

/**
 * Calories in a typical amount of this food: the middle of its USDA
 * portions' weights (a teaspoon of pepper, a cup of flour, a whole
 * chicken capped at 250 g), or 100 g when USDA lists none.
 */
export function typicalCalories(food: FoodLike): number {
	const grams = (food.portions ?? [])
		.filter((p) => p.amount > 0 && p.gramWeight > 0)
		.map((p) => p.gramWeight / p.amount)
		.sort((a, b) => a - b);
	const typical =
		grams.length > 0 ? Math.min(grams[Math.floor(grams.length / 2)] ?? 100, 250) : 100;
	return ((food.nutrients.calories ?? 0) * typical) / 100;
}
