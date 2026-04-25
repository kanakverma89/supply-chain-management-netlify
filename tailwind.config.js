/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbf5",
          100: "#d7f4e4",
          200: "#b0eacb",
          300: "#7fd8ab",
          400: "#49be83",
          500: "#24a665",
          600: "#18864f",
          700: "#146b42",
          800: "#145537",
          900: "#12462f"
        },
        surface: "#f5f7f3",
        ink: "#10251a",
        accent: "#0f766e",
        warning: "#f59e0b",
        danger: "#dc2626"
      },
      boxShadow: {
        panel: "0 16px 40px rgba(16, 37, 26, 0.08)"
      },
      backgroundImage: {
        "dashboard-grid":
          "radial-gradient(circle at 1px 1px, rgba(16, 37, 26, 0.08) 1px, transparent 0)"
      }
    },
  },
  plugins: [],
};
