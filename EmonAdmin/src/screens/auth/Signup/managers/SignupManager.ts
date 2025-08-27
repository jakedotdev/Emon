type SignupManagerDeps = {
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
};

export default function SignupManager(deps: SignupManagerDeps) {
  const handleSignUp = async (email: string, password: string, fullName?: string) => {
    await deps.signUp(email, password, fullName);
  };

  return { handleSignUp };
}
