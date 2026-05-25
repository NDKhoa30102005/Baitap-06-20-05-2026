import { createContext, useState } from 'react';

export const defaultAuthState = {
  isAuthenticated: false,
  user: {
    email: "",
    name: "",
    role: ""
  }
};

export const AuthContext = createContext({
  auth: defaultAuthState,
  setAuth: () => { },
  appLoading: true,
  setAppLoading: () => { },
  logout: () => { }
});

export const AuthWrapper = (props) => {
  const [auth, setAuth] = useState(defaultAuthState);

  const [appLoading, setAppLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem('access_token');
    setAuth(defaultAuthState);
  };

  return (
    <AuthContext.Provider value={{
      auth, setAuth, appLoading, setAppLoading, logout
    }}>
      {props.children}
    </AuthContext.Provider>
  );
};
