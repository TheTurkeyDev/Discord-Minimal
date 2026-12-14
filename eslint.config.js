const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const globals = require('globals');

module.exports = [
    { ignores: ['output/', 'test/'] },
    {
        files: ['**/*.ts'],
        languageOptions: {
            parser: tsParser,
            ecmaVersion: 2019,
            sourceType: 'module',
            globals: { ...globals.browser, ...globals.es2021 },
        },
        plugins: { '@typescript-eslint': tsPlugin },
        rules: {
            'indent': ['error', 4, { SwitchCase: 1 }],
            'quotes': ['error', 'single'],
            'semi': ['error', 'always'],
            '@typescript-eslint/no-empty-function': ['error', { allow: ['arrowFunctions', 'methods'] }],
            '@typescript-eslint/no-unused-vars': 'off',
            'max-len': [2, 130, { ignoreTrailingComments: true }],
        },
    },
];