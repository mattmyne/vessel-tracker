import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import { globalIgnores } from 'eslint/config'
import pluginVue from 'eslint-plugin-vue'

// ESLint checks code quality; Prettier handles formatting separately.
export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,vue}'],
  },

  globalIgnores(['**/dist/**', '**/coverage/**']),

  // Vue rules that catch errors (for example a missing key on v-for).
  pluginVue.configs['flat/essential'],

  // typescript-eslint's recommended rules, set up to work inside .vue files.
  vueTsConfigs.recommended,

  // Turns off any rules that would conflict with Prettier's formatting.
  skipFormatting,
)
