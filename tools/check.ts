#!/usr/bin/env bun
/**
 * Checks the cookbook content against schema/content-schema.ts and the
 * cross-file rules in tools/load.ts.
 *
 *   bun run check             errors fail; LEGACY uses are summarized
 *   bun run check --strict    LEGACY uses fail too (what new recipes are held to)
 *   bun run check --list      print every LEGACY use, not just counts
 *   ... [paths]               only report issues under these paths
 *                             (e.g. a pull request's changed files)
 */
import { ContentError, formatIssues, loadContent } from "./load";

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const list = args.includes("--list");
const paths = args
	.filter((a) => !a.startsWith("--"))
	.map((p) => p.replace(/^(\.\/)?(sites\/cooklore\/)?content\//, ""));

let issues: ContentError["issues"];
try {
	issues = loadContent().issues;
} catch (e) {
	if (!(e instanceof ContentError)) throw e;
	issues = e.issues;
}
if (paths.length > 0)
	issues = issues.filter((i) =>
		paths.some((p) => i.file.startsWith(p) || p.startsWith(`${i.file}/`)),
	);

const errors = issues.filter((i) => i.level === "error");
const legacy = issues.filter((i) => i.level === "legacy");

if (errors.length) console.log(formatIssues(errors));
if (list || strict) {
	if (legacy.length) console.log(formatIssues(legacy));
} else if (legacy.length) {
	// Summarize by kind: the message with quoted text and indexes stripped.
	const kinds = new Map<string, number>();
	for (const issue of legacy) {
		const kind = issue.message
			.replace(/^(ingredients|directions)\.\d+: /, "")
			.replace(/".*"/, "…")
			.replace(/USDA food \d+ \(.*\)/, "USDA food …");
		kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
	}
	console.log("LEGACY allowances in use (see schema/content-schema.ts; --list for each):");
	for (const [kind, count] of [...kinds].sort((a, b) => b[1] - a[1]))
		console.log(`  ${String(count).padStart(5)}  ${kind}`);
}

console.log(
	`\n${errors.length} error(s), ${legacy.length} LEGACY use(s)${strict ? " (strict)" : ""}`,
);
process.exit(errors.length > 0 || (strict && legacy.length > 0) ? 1 : 0);
