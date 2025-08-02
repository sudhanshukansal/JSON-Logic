/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,svelte,ts}"],
  theme: {
    extend: {
      fontFamily: {
        FirstHead: ["PopBlack", "sans-serif"],
        SecHead: ["PopExBold", "sans-serif"],
        ThirdHead: ["PopBold", "sans-serif"],
        FourthHead: ["PopSemiBold", "sans-serif"],
        FifthHead: ["PopMedium", "sans-serif"],
        Paragraph: ["PopRegular", "sans-serif"],
        SubPara: ["PopThin", "sans-serif"],
      },
      colors: {
        btnBg: "#ffcc00",
        underlineBg: "#F0CA30",
        dividerColor: "#E9E9E9",
        borderColor: "#E3E3E3",
        linkColor: "#1175BC",
        deActiveLinkColor: "#ef4444",
        darkColor: "#231F20",
        mainBg: "#F4F4F4",
        iconColor: "#4F4C4D",
        dangerColor: "#ef4444",
        secYello: "#FAEC20",
        grayColor: "#F3F4F6",
      },
      fontSize: {
        subHeadingClamp: "clamp(20px,4vw,40px)",
        paraGraphClamp: "clamp(12px,3vw,40px)",
        subParaClamp: "clamp(12px,2vw,40px)",
        navFont: ["1rem", { lineHeight: "0.625rem" }],
        headFont: ["2.5rem", { lineHeight: "3rem", letterSpacing: "0.02em" }],
        mobHeadFont: [
          "2.2rem",
          { lineHeight: "3rem", letterSpacing: "0.02em" },
        ],
        subHeadFont: [
          "2rem",
          { lineHeight: "2.5rem", letterSpacing: "0.02em" },
        ],
        minHeadFont: [
          "1.75rem",
          { lineHeight: "2.4rem", letterSpacing: "0.02em" },
        ],
        miniHeadFont: [
          "1.5rem",
          { lineHeight: "2rem", letterSpacing: "0.02em" },
        ],
        mobSubHead: [
          "1.4rem",
          { lineHeight: "1.75rem", letterSpacing: "0.02em" },
        ],
        minSubHead: [
          "1.2rem",
          { lineHeight: "1.75rem", letterSpacing: "0.02em" },
        ],
        miniSubHead: [
          "1.1rem",
          { lineHeight: "1.75rem", letterSpacing: "0.02em" },
        ],
        paraFont: ["1rem", { lineHeight: "1.5rem" }],
        subParaFont: [
          "0.9rem",
          { lineHeight: "1.5rem", letterSpacing: "0.02em" },
        ],
        minParaFont: [
          "0.850rem",
          { lineHeight: "1.2rem", letterSpacing: "0.02em" },
        ],
        miniParaFont: [
          "0.750rem",
          { lineHeight: "1.1rem", letterSpacing: "0.02em" },
        ],
        leastMiniFont: [
          "0.720rem",
          { lineHeight: "1rem", letterSpacing: "0.02em" },
        ],
        newLeastMiniFont: [
          "0.620rem",
          { lineHeight: "0.8rem", letterSpacing: "0.02em" },
        ],
      },
      boxShadow: {
        cardShadow:
          "rgba(14, 30, 37, 0.12) 0px 2px 4px 0px, rgba(14, 30, 37, 0.32) 0px 2px 16px 0px",
        secShadow: "rgba(0, 0, 0, 0.35) 0px 5px 15px",
        thirdShadow:
          "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
        fourthShadow:
          "rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px",
        leftBottomShadow: "rgba(0, 0, 0, 0.15) -1.95px 1.95px 2.6px",
        fullShadow:
          "0px 2px 4px 0px rgba(14, 30, 37, 0.12), 0px 2px 16px 0px rgba(14, 30, 37, 0.32)",
      },
      screens: {
        xs: "480px",
        "3xl": "1920px",
      },
      animation: {
        scaleLoop: "scaleLoop 0.9s ease-in-out infinite alternate",
      },
      keyframes: {
        scaleLoop: {
          "0%": { transform: "scale(.99)" },
          "100%": { transform: "scale(1.02)" },
        },
      },
    },
  },
  plugins: [
    // Uncomment if you need typography plugin
    // require('@tailwindcss/typography'),
  ],
  corePlugins: {
    // Disable unused core plugins for smaller CSS output
    container: false,
  },
  future: {
    // Enable future features for better performance
    hoverOnlyWhenSupported: true,
    respectDefaultRingColorOpacity: true,
  },
};
