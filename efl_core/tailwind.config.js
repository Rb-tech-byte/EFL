import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Outfit', 'sans-serif'],
            },
            colors: {
                primary: {
                    50: '#eefaf2',
                    100: '#d8f8e0', // Official Liberty Soft Mint
                    200: '#b3edc4',
                    300: '#7adba0',
                    400: '#35bd6c',
                    500: '#108c42',
                    600: '#006828', // Official Liberty Forest Green
                    700: '#005020', // Official Liberty Deep Forest
                    800: '#0a3d1f',
                    900: '#072614', // Official Deep Evergreen
                    950: '#04170c',
                },
                secondary: {
                    50: '#fffbeb',
                    100: '#fef3c7',
                    200: '#fde68a',
                    300: '#f9d26b',
                    400: '#f5b82e', // Liberty Light Metallic Gold
                    500: '#e09800', // Official Liberty Metallic Gold
                    600: '#c07f00',
                    700: '#996200',
                    800: '#7a4d04',
                    900: '#643f09',
                    950: '#3a2202',
                },
                accent: {
                    400: '#f5b82e',
                    500: '#e09800',
                    600: '#c07f00',
                },
                navy: {
                    800: '#0d3b21',
                    900: '#072614',
                    950: '#04170c',
                },
            },
            boxShadow: {
                'glass': '0 4px 30px rgba(4, 23, 12, 0.14)',
                'glow': '0 0 24px rgba(0, 104, 40, 0.35)',
                'gold-glow': '0 0 20px rgba(224, 152, 0, 0.35)',
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.6s ease-out',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                }
            }
        },
    },

    plugins: [forms, require('@tailwindcss/typography')],
};
