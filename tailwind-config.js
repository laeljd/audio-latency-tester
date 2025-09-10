// tailwind-config.js
window.tailwind = window.tailwind || {};
tailwind.config = {
    theme: {
        extend: {
            colors: {
                magenta: {
                    300: '#e040fb',
                    400: '#d500f9',
                    700: '#40003D',
                },
                cyan: {
                    200: '#a7ffeb',
                    300: '#18ffff',
                    400: '#00e5ff',
                },
                green: {
                    300: '#1de9b6',
                    400: '#00bfae',
                    1000: '#004040',
                },
                via_blue: {
                    1000: '#0000AA'
                }
            },
            dropShadow: {
                neon: '0 0 8px #00e5ff, 0 0 16px #d500f9',
            },
            animation: {
                'neon-card': 'neonGlow 2s infinite alternate',
            },
            keyframes: {
                neonGlow: {
                    '0%': { boxShadow: '0 0 4px #00e5ff' },
                    '100%': { boxShadow: '0 0 32px #00e5ff' },
                },
            },
        },
    },
}
