import ESBUILD from "esbuild";
import PROCESS from "process";
import BUILTINS from "builtin-modules";

// Determine whether running production build or watch mode
let IS_PRODUCTION = false;
if (PROCESS.argv[2] === "production") {
	IS_PRODUCTION = true;
}

const BUILD_CONTEXT = await ESBUILD.context({
	entryPoints: ["src/main.js"],
	bundle: true,
	platform: "node",
	format: "cjs",
	target: "es2020",
	logLevel: "info",
	sourcemap: IS_PRODUCTION ? false : "inline",
	treeShaking: true,
	outfile: "main.js",
	external: [
		"obsidian",
		"electron",
		"@codemirror/autocomplete",
		"@codemirror/collab",
		"@codemirror/commands",
		"@codemirror/language",
		"@codemirror/lint",
		"@codemirror/search",
		"@codemirror/state",
		"@codemirror/view",
		"@lezer/common",
		"@lezer/highlight",
		"@lezer/lr",
		...BUILTINS
	]
});

if (IS_PRODUCTION) {
	await BUILD_CONTEXT.rebuild();
	PROCESS.exit(0);
} else {
	await BUILD_CONTEXT.watch();
}