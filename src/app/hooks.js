// import { useDispatch, useSelector } from 'react-redux'
import { useContext } from "react";
import { AuthContext } from "@/auth/AuthContext";

// export const useAppDispatch = () => useDispatch()
// export const useAppSelector = useSelector

export const useAuth = () => useContext(AuthContext);
