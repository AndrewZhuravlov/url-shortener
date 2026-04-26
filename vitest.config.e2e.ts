import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		globals: true,
		include: ['test/**/*.e2e-spec.ts'],
		fileParallelism: false,
		globalSetup: ['./test/setup.e2e.ts'],
		testTimeout: 60_000,
		hookTimeout: 60_000,
		coverage: {
			provider: 'v8',
			reportsDirectory: './coverage-e2e',
		},
		setupFiles: ['./test/setup.ts'],
	},
	esbuild: false,
	oxc: false,
	plugins: [
		swc.vite({
			jsc: {
				parser: {
					syntax: 'typescript',
					decorators: true,
				},
				transform: {
					legacyDecorator: true,
					decoratorMetadata: true,
				},
			},
			module: { type: 'es6' },
		}),
	],
});
