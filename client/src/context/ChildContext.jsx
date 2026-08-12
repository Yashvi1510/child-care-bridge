import { createContext, useContext, useMemo, useState } from 'react';

const ChildContext = createContext();

export function ChildProvider({ children }) {
  const [children, setChildren] = useState([]);
  const value = useMemo(() => ({ children, setChildren }), [children]);
  return <ChildContext.Provider value={value}>{children}</ChildContext.Provider>;
}

export const useChildContext = () => useContext(ChildContext);
