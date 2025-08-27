type AuthManagerDeps = {
  signIn: (email: string, password: string) => Promise<void>;
};

export default function AuthManager(deps: AuthManagerDeps) {
  const handleSignIn = async (email: string, password: string) => {
    await deps.signIn(email, password);
  };

  return { handleSignIn };
}
