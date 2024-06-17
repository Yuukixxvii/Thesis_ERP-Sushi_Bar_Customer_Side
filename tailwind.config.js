/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/**/*.{html,js}",
    "./js/**/*.{js}",
    "./node_modules/flowbite/**/*.js",
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require('flowbite/plugin'),
    require("kutty"),
    require('daisyui'),
    require('tailwindcss'),
    require('autoprefixer'),
    require('windui'),
  ]
  
}
const defaultTheme = require('tailwindcss/defaultTheme')

module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter var', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  // ...
}
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {}
  }
}
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      // ...
    },
  },
  plugins: [],
}

module.exports = {
  theme: {
    fontFamily: {
      'sans': ['ui-sans-serif', 'system-ui', ...],
      'serif': ['ui-serif', 'Georgia', ...],
      'mono': ['ui-monospace', 'SFMono-Regular', ...],
      'display': ['Oswald', ...],
      'body': ['"Open Sans"', ...],
    }
  }
}
module.exports = {
  theme: {
    extend: {
      animation: {
        typing: 'typing 1s steps(10, end)',
      },
      keyframes: {
        typing: {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
      },
    },
  },
  variants: {
    extend: {
      animation: ['hover'], // Enable animation on hover
    },
  },
  plugins: [],
}