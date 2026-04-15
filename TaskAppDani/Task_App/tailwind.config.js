/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}" // <-- Agrega esta línea si vas a crear componentes aquí
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}