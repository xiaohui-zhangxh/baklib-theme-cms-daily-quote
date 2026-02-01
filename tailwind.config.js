/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./layout/**/*.liquid",
    "./snippets/**/*.liquid",
    "./templates/**/*.liquid",
    "./statics/**/*.liquid"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "hsl(var(--theme-color-primary, 38 92% 50%) / <alpha-value>)",
          light: "hsl(38 92% 95%)"
        }
      }
    }
  },
  plugins: []
}
