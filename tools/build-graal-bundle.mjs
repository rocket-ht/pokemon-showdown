/**
 * Builds a single self-contained in-memory GraalJS bundle from this fork's EngineBattle
 * (including bag items, capture, escape, trapping state, and Gen 9 data tables).
 *
 * Usage:
 *   npm run build:graal-bundle
 */

import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const require = createRequire(path.join(repoRoot, 'package.json'));
const esbuild = require('esbuild');

const outFile = path.join(repoRoot, 'out', 'showdown.bundle.js');

const stubNodeBuiltinsPlugin = {
	name: 'stub-node-builtins',
	setup(build) {
		// Replace lib/index.ts barrel so server-only Node modules are never bundled.
		build.onLoad({ filter: /[\\/]lib[\\/]index\.[tj]s$/ }, () => {
			const libDir = path.join(repoRoot, 'lib');
			return {
				contents: `
					export * as Dashycode from ${JSON.stringify(path.join(libDir, 'dashycode.ts'))};
					export * as Streams from ${JSON.stringify(path.join(libDir, 'streams.ts'))};
					export * as Utils from ${JSON.stringify(path.join(libDir, 'utils.ts'))};
					export function FS() {
						return {
							existsSync: () => false,
							readIfExistsSync: () => '',
							readdirSync: () => [],
						};
					}
				`,
				loader: 'ts',
			};
		});

		const stubbed = new Set([
			'fs', 'node:fs',
			'path', 'node:path',
			'os', 'node:os',
			'crypto', 'node:crypto',
			'child_process', 'node:child_process',
			'worker_threads', 'node:worker_threads',
			'net', 'node:net',
			'http', 'node:http',
			'https', 'node:https',
			'url', 'node:url',
			'util', 'node:util',
			'stream', 'node:stream',
			'events', 'node:events',
			'zlib', 'node:zlib',
			'readline', 'node:readline',
			'repl', 'node:repl',
			'v8', 'node:v8',
			'perf_hooks', 'node:perf_hooks',
			'buffer', 'node:buffer',
		]);

		build.onResolve({ filter: /.*/ }, args => {
			if (stubbed.has(args.path)) {
				return { path: args.path, namespace: 'node-stub' };
			}
			return null;
		});

		build.onLoad({ filter: /.*/, namespace: 'node-stub' }, args => {
			if (args.path === 'path' || args.path === 'node:path') {
				return {
					contents: `
						export const sep = '/';
						export function resolve(...parts) { return parts.filter(Boolean).join('/'); }
						export function join(...parts) { return parts.filter(Boolean).join('/'); }
						export function dirname(p) { return String(p).split('/').slice(0, -1).join('/') || '.'; }
						export function basename(p) { return String(p).split('/').pop() || ''; }
						export default { sep, resolve, join, dirname, basename };
					`,
					loader: 'js',
				};
			}
			if (args.path === 'fs' || args.path === 'node:fs') {
				return {
					contents: `
						export function existsSync() { return false; }
						export function readdirSync() { return []; }
						export function readFileSync() { return ''; }
						export function statSync() { return { isDirectory: () => false, isFile: () => false }; }
						export default { existsSync, readdirSync, readFileSync, statSync };
					`,
					loader: 'js',
				};
			}
			if (args.path === 'crypto' || args.path === 'node:crypto') {
				return {
					contents: `
						export function getRandomValues(arr) {
							for (let i = 0; i < arr.length; i++) {
								arr[i] = Math.floor(Math.random() * 0x100000000);
							}
							return arr;
						}
						export const webcrypto = { getRandomValues };
						export function randomBytes(size) {
							const out = new Uint8Array(size);
							for (let i = 0; i < size; i++) out[i] = Math.floor(Math.random() * 256);
							return out;
						}
						export default { getRandomValues, webcrypto, randomBytes };
					`,
					loader: 'js',
				};
			}
			if (args.path === 'util' || args.path === 'node:util') {
				return {
					contents: `
						export function isDeepStrictEqual(left, right) {
							if (Object.is(left, right)) return true;
							if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
							if (Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)) return false;
							const keys = Object.keys(left);
							return keys.length === Object.keys(right).length &&
								keys.every(key => Object.hasOwn(right, key) && isDeepStrictEqual(left[key], right[key]));
						}
						export default { isDeepStrictEqual };
					`,
					loader: 'js',
				};
			}
			return {
				contents: `export default {};`,
				loader: 'js',
			};
		});
	},
};

const result = await esbuild.build({
	entryPoints: [path.join(__dirname, 'graal-bundle-entry.ts')],
	bundle: true,
	format: 'iife',
	target: ['es2022'],
	outfile: outFile,
	minify: true,
	define: {
		'process.env.NODE_ENV': '"production"',
	},
	banner: {
		js: 'var __dirname = ""; var __filename = ""; if (typeof globalThis.process === "undefined") { globalThis.process = { env: {}, cwd: () => "", platform: "graaljs", versions: {} }; }',
	},
	plugins: [stubNodeBuiltinsPlugin],
	logLevel: 'info',
});

console.log(`Built ${outFile} (${result.errors.length} errors, ${result.warnings.length} warnings)`);
