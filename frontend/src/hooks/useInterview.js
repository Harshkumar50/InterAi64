import { useContext } from "react";
import { InterviewContext } from "../context/InterviewContext.jsx";

export const useInterview = () => useContext(InterviewContext);

