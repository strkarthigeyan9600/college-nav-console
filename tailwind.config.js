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
            fontSize: {
                'kiosk-body': '18px',
                'kiosk-heading': '40px',
                'kiosk-header': '22px',
                'kiosk-small': '14px',
                'kiosk-control': '16px',
            },
            borderRadius: {
                kiosk: '12px',
            },
            spacing: {
                'kiosk-header': '88px',
                'kiosk-touch': '56px',
                'kiosk-access-button': '88px',
            },
        },
    },
    plugins: [],
}
