import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Reusable rules without workspace-specific ignores.
export const sharedTypeScriptConfig = defineConfig(
  tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-namespace': 'off',
    },
  },
);
