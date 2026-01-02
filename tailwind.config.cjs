import tailwindAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
        './pages/**/*.{ts,tsx}',
        './components/**/*.{ts,tsx}',
        './app/**/*.{ts,tsx}',
        './src/**/*.{ts,tsx}',
    ],
    prefix: "",
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            colors: {
                // Layout.md Tokens (Refined for High Contrast Premium Dark)
                bg: '#0B0B0C',
                surface: '#141416',
                surface2: '#1B1B1E',
                borderSubtle: 'rgba(255,255,255,0.06)',
                textPrimary: '#F4F4F5',
                muted: '#D4D4D8', // Zinc 300 - Brighter for secondary text
                muted2: '#A1A1AA', // Zinc 400 - For labels and tertiary info
                accent: '#2EE59D',
                accentBg: 'rgba(46,229,157,0.12)',
                danger: '#EF4444',
                warning: '#F59E0B',

                // Shadcn UI Mapping
                border: "rgba(255,255,255,0.06)",
                input: "#1B1B1E",
                ring: "#2EE59D",
                background: "#0B0B0C",
                foreground: "#F4F4F5",
                primary: {
                    DEFAULT: "#2EE59D",
                    foreground: "#0B0B0C",
                },
                secondary: {
                    DEFAULT: "#1B1B1E",
                    foreground: "#F4F4F5",
                },
                destructive: {
                    DEFAULT: "#EF4444",
                    foreground: "#F4F4F5",
                },
                popover: {
                    DEFAULT: "#141416",
                    foreground: "#F4F4F5",
                },
                card: {
                    DEFAULT: "#141416",
                    foreground: "#F4F4F5",
                }
            },
            borderRadius: {
                lg: "1rem",
                md: "0.75rem",
                sm: "0.5rem",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
        },
    },
    plugins: [tailwindAnimate],
}
