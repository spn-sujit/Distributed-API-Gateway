import { SignUp as ClerkSignUp } from '@clerk/react';
import clerkAppearance from '../components/clerkAppearance.js';
import { useTheme } from '../components/ThemeProvider.jsx';

export default function SignUp() {
  const { theme } = useTheme();

  return (
    <ClerkSignUp
      routing="path"
      path="/sign-up"
      signInUrl="/sign-in"
      forceRedirectUrl="/dashboard"
      signInForceRedirectUrl="/dashboard"
      appearance={clerkAppearance(theme)}
    />
  );
}
