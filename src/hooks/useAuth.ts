import { useState } from "react";

export interface LocalUser {
  uid: string;
  displayName: string;
  email: string;
}

const LOCAL_USER: LocalUser = {
  uid: "local-user",
  displayName: "User",
  email: "user@localhost",
};

export function useAuth() {
  const [user, setUser] = useState<LocalUser | null>(() => {
    return localStorage.getItem("fs_logged_in") ? LOCAL_USER : null;
  });
  const [loading] = useState(false);

  const login = async () => {
    localStorage.setItem("fs_logged_in", "true");
    setUser(LOCAL_USER);
    return LOCAL_USER;
  };

  const logout = async () => {
    localStorage.removeItem("fs_logged_in");
    setUser(null);
  };

  return { user, loading, login, logout };
}
