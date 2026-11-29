import { createContext, ReactNode, useContext, useState } from "react";
import {User} from "../types/user";

type AuthContextType = {
    user: User | null;
    signIn: (user: User) => void;
    signOut: () => void;
    updateUser: (user: User) => void;
  };

  const AuthContext = createContext<AuthContextType | undefined>(undefined); // stores the users information

  // children holds a Stack: screens and profile component
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
  
    function signIn(user: User) {
      setUser(user);
    }
    function signOut() {
      setUser(null);
    }
    function updateUser(user: User) {
      setUser(user);
    }
  
    return (
      <AuthContext.Provider value={{ user, signIn, signOut, updateUser }}>
        {children}
      </AuthContext.Provider>
    );
  }
  
  export function useAuth() {
    const context = useContext(AuthContext);
  
    if (!context) {
      throw new Error("useAuth must be used inside AuthProvider");
    }
  
    return context;
  }