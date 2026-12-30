import { SignIn as ClerkSignIn } from '@clerk/react';
import clerkAppearance from '../components/clerkAppearance.js';
import { useTheme } from '../components/ThemeProvider.jsx';

export default function SignIn() {
  const { theme } = useTheme();

  return (
    <ClerkSignIn
      routing="path"
      path="/sign-in"
      signUpUrl="/sign-up"
      forceRedirectUrl="/dashboard"
      signUpForceRedirectUrl="/dashboard"
      appearance={clerkAppearance(theme)}
    />
  );
}
