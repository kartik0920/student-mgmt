/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3f7ff",
          100: "#e7efff",
          500: "#3a6ee8",
          600: "#2f5fd2",
        },
      },
    },
  },
  plugins: [],
};
