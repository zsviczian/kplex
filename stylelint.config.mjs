import obsidian from "stylelint-config-obsidianmd";

// Apply the published source scanner's policy rules to plugin and reader CSS.
// https://github.com/obsidianmd/obsidian-workflows/blob/main/src/lint.ts
export default {
  plugins: obsidian.plugins,
  ignoreDisables: true,
  rules: {
    ...obsidian.rules,
    "plugin/no-unsupported-browser-features": [true, {
      ...obsidian.rules["plugin/no-unsupported-browser-features"][1],
      browsers: ["electron >= 39"],
    }],
  },
};
