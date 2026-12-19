/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                rmk: {
                    canvas: '#F8F9F5',
                    surface: '#FFFFFF',
                    sage: '#E4EBE2',
                    ink: '#122116',
                    slate: '#4B5A4E',
                    forest: '#005633',
                    accent: '#1E7E52',
                    mint: '#E5F2EA',
                    gold: '#D98C1E',
                    blue: '#245280',
                    sos: '#B71C1C',
                    'sos-hover': '#8E1515',
                    /* Legacy aliases mapped to official RMK palette */
                    white: '#FFFFFF',
                    green: '#1E7E52',
                    heading: '#005633',
                    tint: '#E5F2EA',
                    sampled: '#1E7E52',
                },
            },
            fontFamily: {
                display: ['Space Grotesk', 'system-ui', 'sans-serif'],
                sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                sm: '8px',
                md: '12px',
                lg: '18px',
                kiosk: '12px',
            },
            boxShadow: {
                card: '0 2px 10px rgba(18, 33, 22, 0.06)',
                hover: '0 6px 20px rgba(18, 33, 22, 0.10)',
                focus: '0 0 0 3px rgba(30, 126, 82, 0.25)',
            },
            spacing: {
                'kiosk-header': '84px',
                'kiosk-touch': '52px',
            },
        },
    },
    plugins: [],
};
