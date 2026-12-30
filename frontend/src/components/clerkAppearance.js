export default function clerkAppearance(theme) {
  const isDark = theme === 'dark';

  return {
    variables: {
      colorPrimary: isDark ? '#B9DF4E' : '#354528',
      colorForeground: isDark ? '#F1F4EC' : '#151812',
      colorMutedForeground: isDark ? '#A1A89D' : '#656A60',
      colorBackground: isDark ? '#121512' : '#FBFCF9',
      colorInput: isDark ? '#1A1E19' : '#FFFFFF',
      colorInputForeground: isDark ? '#F1F4EC' : '#151812',
      colorNeutral: isDark ? '#A1A89D' : '#656A60',
      borderRadius: '0.8rem',
    },
    elements: {
      card: 'border border-rx-line shadow-[0_26px_70px_-42px_rgba(17,22,12,0.28)]',
      formButtonPrimary: 'bg-rx-accent shadow-none transition hover:bg-rx-accent-hover',
      formFieldInput: 'border-rx-line bg-rx-surface-raised focus:border-rx-accent focus:ring-2 focus:ring-rx-accent-soft',
      socialButtonsBlockButton: 'border-rx-line bg-rx-surface hover:bg-rx-canvas',
      footerActionLink: 'font-semibold text-rx-accent hover:text-rx-accent-hover',
    },
  };
}
