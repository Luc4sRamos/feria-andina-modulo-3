import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";

/** Hook tipado para despachar acciones Redux en la app. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** Hook tipado para leer el estado Redux en la app. */
export const useAppSelector = useSelector.withTypes<RootState>();
