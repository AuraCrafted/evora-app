import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

// Focused check: unrelated legacy lint warnings cannot hide hook-order failures.
export default [
  {
    files: ["**/*.{ts,tsx}"],
    linterOptions: { reportUnusedDisableDirectives: "off" },
    languageOptions: { parser: tseslint.parser },
    plugins: { "react-hooks": reactHooks, "@typescript-eslint": tseslint.plugin },
    rules: { "react-hooks/rules-of-hooks": "error" },
  },
];