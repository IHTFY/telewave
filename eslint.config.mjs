import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import { configs as sonarjsConfigs } from 'eslint-plugin-sonarjs';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
	{
		ignores: ['.local/**', 'node_modules/**'],
	},
	js.configs.recommended,
	...tseslint.configs.strictTypeChecked,
	sonarjsConfigs.recommended,
	{
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		rules: {
			'@typescript-eslint/switch-exhaustiveness-check': [
				'error',
				{ allowDefaultCaseForExhaustiveSwitch: false, requireDefaultForNonUnion: true },
			],
			'@typescript-eslint/consistent-type-assertions': [
				'error',
				{ assertionStyle: 'as', objectLiteralTypeAssertions: 'never' },
			],
			complexity: ['error', 6],
			'max-depth': ['error', 2],
			'no-nested-ternary': 'error',
			'sonarjs/cognitive-complexity': ['error', 6],
		},
	},
	{
		files: ['scripts/**/*.js'],
		languageOptions: {
			sourceType: 'script',
			globals: {
				...globals.browser,
			},
		},
	},
	{
		// Classic script defining the global `data` array read by scripts/board.js.
		files: ['scripts/data.js'],
		rules: {
			'@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^data$' }],
		},
	},
	{
		// Classic script defining the global `seededRandom` function called by scripts/board.js.
		files: ['scripts/random.js'],
		rules: {
			'@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^seededRandom$' }],
		},
	},
	{
		// Globals loaded earlier by index.html (<script src="scripts/random.js"> and scripts/data.js).
		files: ['scripts/board.js'],
		languageOptions: {
			globals: {
				data: 'readonly',
				seededRandom: 'readonly',
			},
		},
	},
	{
		files: ['sw.js'],
		languageOptions: {
			sourceType: 'script',
			globals: {
				...globals.serviceworker,
			},
		},
	},
	{
		files: ['eslint.config.mjs', 'tests/**/*.js'],
		languageOptions: {
			globals: {
				...globals.node,
			},
		},
	},
	{
		// CommonJS test files use require() as their module syntax (package type is commonjs).
		files: ['tests/**/*.js'],
		languageOptions: {
			sourceType: 'commonjs',
		},
		rules: {
			'@typescript-eslint/no-require-imports': 'off',
			// A test reads what it just built: `!` on a missing element fails the test on the next line.
			'@typescript-eslint/no-non-null-assertion': 'off',
		},
	},
	{
		files: ['tests/*.test.js'],
		rules: {
			'@typescript-eslint/no-floating-promises': [
				'error',
				{
					allowForKnownSafeCalls: [
						{ from: 'package', package: 'node:test', name: 'test' },
					],
				},
			],
		},
	},
	{
		// Intentionally evaluates the game scripts, service worker, or inline HTML script in an isolated node:vm context.
		files: [
			'tests/ads.test.js',
			'tests/helpers/page.js',
			'tests/random.test.js',
			'tests/register.test.js',
			'tests/sw.test.js',
		],
		rules: {
			'sonarjs/code-eval': 'off',
		},
	},
	// Existing JS files with checkJs type errors, tracked in #ISSUE.
	{
		files: [
			'scripts/board.js',
			'scripts/random.js',
			'sw.js',
			'tests/ads.test.js',
			'tests/board.test.js',
			'tests/helpers/page.js',
			'tests/random.test.js',
			'tests/register.test.js',
			'tests/sw.test.js',
		],
		rules: {
			'@typescript-eslint/ban-ts-comment': [
				'error',
				{ 'ts-nocheck': 'allow-with-description', minimumDescriptionLength: 10 },
			],
		},
	},
	// Existing ESLint violators listed by file with only the rules each file breaks, tracked in #ISSUE.
	{
		files: ['scripts/board.js'],
		rules: {
			'@typescript-eslint/no-confusing-void-expression': 'off',
			'@typescript-eslint/no-deprecated': 'off',
			'@typescript-eslint/no-floating-promises': 'off',
			'@typescript-eslint/no-meaningless-void-operator': 'off',
			'@typescript-eslint/no-unnecessary-condition': 'off',
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/no-unused-vars': 'off',
			'@typescript-eslint/restrict-plus-operands': 'off',
			'@typescript-eslint/restrict-template-expressions': 'off',
			complexity: 'off',
			'max-depth': 'off',
			'no-nested-ternary': 'off',
			'sonarjs/cognitive-complexity': 'off',
			'sonarjs/different-types-comparison': 'off',
			'sonarjs/no-nested-assignment': 'off',
			'sonarjs/no-nested-conditional': 'off',
			'sonarjs/void-use': 'off',
		},
	},
	{
		files: ['scripts/random.js'],
		rules: {
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
		},
	},
	{
		files: ['sw.js'],
		rules: {
			'@typescript-eslint/no-confusing-void-expression': 'off',
			'@typescript-eslint/no-floating-promises': 'off',
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/no-unused-vars': 'off',
			'sonarjs/post-message': 'off',
		},
	},
	{
		files: ['tests/ads.test.js'],
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/require-await': 'off',
			'@typescript-eslint/restrict-template-expressions': 'off',
			'@typescript-eslint/unbound-method': 'off',
			complexity: 'off',
			'no-regex-spaces': 'off',
			'sonarjs/no-regex-spaces': 'off',
		},
	},
	{
		files: ['tests/board.test.js'],
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/restrict-plus-operands': 'off',
			'@typescript-eslint/restrict-template-expressions': 'off',
			'@typescript-eslint/unbound-method': 'off',
			'no-useless-assignment': 'off',
			'sonarjs/no-dead-store': 'off',
			'sonarjs/prefer-regexp-exec': 'off',
		},
	},
	{
		files: ['tests/helpers/page.js'],
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/restrict-plus-operands': 'off',
			'@typescript-eslint/restrict-template-expressions': 'off',
			'@typescript-eslint/unbound-method': 'off',
			'sonarjs/no-nested-assignment': 'off',
			'sonarjs/no-unenclosed-multiline-block': 'off',
		},
	},
	{
		files: ['tests/random.test.js'],
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/unbound-method': 'off',
		},
	},
	{
		files: ['tests/register.test.js'],
		rules: {
			'@typescript-eslint/require-await': 'off',
			'@typescript-eslint/unbound-method': 'off',
		},
	},
	{
		files: ['tests/sw.test.js'],
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/unbound-method': 'off',
		},
	},
);
