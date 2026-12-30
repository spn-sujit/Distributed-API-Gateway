export default function clerkAppearance(theme) {
  const isDark = theme === 'dark';

  return {
    variables: {
      colorPrimary: isDark ? '#9A95FF' : '#4F46E5',
      colorForeground: isDark ? '#F4F5F7' : '#000000',
      colorMutedForeground: isDark ? '#A7ADB7' : '#777777',
      colorBackground: isDark ? '#181C24' : '#FFFFFF',
      colorInput: isDark ? '#20252E' : '#FFFFFF',
      colorInputForeground: isDark ? '#F4F5F7' : '#000000',
      colorNeutral: isDark ? '#A7ADB7' : '#777777',
      borderRadius: '0.75rem',
    },
    elements: {
      card: 'border border-rx-line shadow-[0_22px_52px_-30px_rgba(0,0,0,0.24)]',
      formButtonPrimary: 'bg-rx-accent shadow-none hover:bg-rx-accent-hover',
      formFieldInput: 'border-rx-line bg-rx-surface-raised focus:border-rx-accent focus:ring-2 focus:ring-rx-accent-soft',
      socialButtonsBlockButton: 'border-rx-line bg-rx-surface hover:bg-rx-canvas',
      footerActionLink: 'font-semibold text-rx-accent hover:text-rx-accent-hover',
    },
  };
}
