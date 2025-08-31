type SignupManagerDeps = {
  signUp: (
    email: string,
    password: string,
    displayName?: string,
    firstName?: string,
    lastName?: string,
    preferredTimezone?: string
  ) => Promise<void>;
};

export default function SignupManager(deps: SignupManagerDeps) {
  const handleSignUp = async (
    email: string,
    password: string,
    displayName?: string,
    firstName?: string,
    lastName?: string,
    preferredTimezone?: string
  ) => {
    await deps.signUp(email, password, displayName, firstName, lastName, preferredTimezone);
  };

  return { handleSignUp };
}
