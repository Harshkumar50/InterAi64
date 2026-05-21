import React, { createContext, useState } from "react";

export const InterviewContext = createContext(null);

export function InterviewProvider({ children }) {
  const [currentSession, setCurrentSession] = useState(null); // { id, domain, difficulty, score, ... }

  return (
    <InterviewContext.Provider value={{ currentSession, setCurrentSession }}>
      {children}
    </InterviewContext.Provider>
  );
}

