/**
 * IMAGE-CREDITS.md, generated from every recipe's `imageCredit`: one place
 * to see where each photo came from and its license. `bun run format`
 * rewrites it; `bun run check` fails when it's out of date.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
	IMAGE_LICENSES,
	type ImageCredit,
	RecipeSchema,
} from "../schema/content-schema";
import { parseYaml } from "../schema/content-yaml";

export const CREDITS_FILE = "IMAGE-CREDITS.md";

const HEADER = `# Photo credits

Where each recipe's photo came from, and the license it's used under.
**Generated** from the recipes' \`imageCredit\` (see
\`schema/content-schema.ts\`) by \`bun run format\`: edit the recipes, not
this file.

Every photo is the photographer's own gift to the cookbook, in the public
domain (CC0, or a U.S. government work), or under the Pixabay Content
License, which allows free use, including commercial use and
modification, without attribution. Credit is given anyway. Most photos
are stock photos of the same or a similar dish, not the family's own.

A new photo must be your own or under one of the licenses in
\`IMAGE_LICENSES\` (schema/content-schema.ts).

`;

/** "Tjena via Pixabay", as the site shows it. */
export function creditLine(credit: ImageCredit): string {
	return credit.via ? `${credit.by} via ${credit.via}` : credit.by;
}

function cell(text: string): string {
	return text.replace(/\|/g, "\\|");
}

/** The file's text for these credits, by recipe slug. */
export function renderCredits(credits: [slug: string, credit: ImageCredit][]): string {
	const rows = [...credits]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([slug, credit]) => {
			const license = IMAGE_LICENSES[credit.license];
			const source = credit.source
				? `[${cell(credit.via ?? credit.by)}](${credit.source})`
				: "";
			const licenseCell = license.url ? `[${license.name}](${license.url})` : license.name;
			return `| ${slug} | ${cell(creditLine(credit))} | ${source} | ${licenseCell} |`;
		});
	return `${HEADER}| Recipe | Photo by | Source | License |\n| --- | --- | --- | --- |\n${rows.join("\n")}\n`;
}

/** Reads every recipe's credit straight from the files (those that parse). */
export function readCredits(root: string): [string, ImageCredit][] {
	const dir = join(root, "recipes");
	const out: [string, ImageCredit][] = [];
	for (const slug of readdirSync(dir)) {
		const path = join(dir, slug, "recipe.yaml");
		if (!statSync(join(dir, slug)).isDirectory()) continue;
		const parsed = RecipeSchema.safeParse(parseYaml(readFileSync(path, "utf8")));
		if (parsed.success && parsed.data.imageCredit)
			out.push([slug, parsed.data.imageCredit]);
	}
	return out;
}
