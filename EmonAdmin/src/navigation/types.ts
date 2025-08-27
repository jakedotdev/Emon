// Shared navigation types to avoid circular dependencies
export type UsersStackParamList = {
  UsersHome: undefined;
  UserDetails: { userId: string };
};
