export default {
  // PostCSS plugins configuration
  plugins: {
    // Enables @import rules in CSS
    "postcss-import": {},
    // Enables nesting rules similar to Sass
    "tailwindcss/nesting": {},
    // Tailwind CSS framework
    tailwindcss: {},
    // Adds vendor prefixes for better browser support
    autoprefixer: {},
    // Minifies CSS with cssnano, configured based on environment
    cssnano: {
      preset: [
        "default",
        {
          discardComments: {
            removeAll: true,
          },
          // Only apply aggressive minification in production-like environments
          normalizeWhitespace: process.env.NODE_ENV !== "development",
          // Disable more aggressive optimizations in development
          reduceIdents: process.env.NODE_ENV !== "development",
          zindex: process.env.NODE_ENV !== "development",
        },
      ],
    },
  },
  // Consider adding caching or other optimizations here if needed
};
