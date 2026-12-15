/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans JP"', 'sans-serif'],
        mono: ['"Roboto Mono"', 'monospace'],
      },
      colors: {
        m3: {
          primary: '#0B57D0',
          onPrimary: '#FFFFFF',
          primaryContainer: '#D3E3FD',
          onPrimaryContainer: '#041E49',
          secondary: '#00639B',
          secondaryContainer: '#C2E7FF',
          onSecondaryContainer: '#001D35',
          surface: '#F8FAFD',
          surfaceContainerLowest: '#FFFFFF',
          surfaceContainerLow: '#F0F4F9',
          surfaceContainer: '#E9EEF6',
          surfaceContainerHigh: '#E1E7F0',
          surfaceContainerHighest: '#D8DFEA',
          onSurface: '#1F1F1F',
          onSurfaceVariant: '#444746',
          outline: '#747775',
          outlineVariant: '#C4C7C5',
          error: '#B3261E',
          onError: '#FFFFFF',
          errorContainer: '#F9DEDC',
          onErrorContainer: '#410E0B',
          success: '#146C2E',
          successContainer: '#C4EED0',
          onSuccessContainer: '#072711',
        },
      },
    },
  },
  plugins: [],
};
