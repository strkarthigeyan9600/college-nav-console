/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                rmk: {
                    sampled: '#009e7d',
                    green: '#00765d',
                    heading: '#004939',
                    tint: '#f2f8f6',
                    canvas: '#ffffff',
                    white: '#ffffff',
                    sos: '#b71c1c',
                },
            },
            fontFamily: {
                display: ['Space Grotesk', 'system-ui', 'sans-serif'],
                sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
