import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';

/** Typed dispatch hook — use instead of plain useDispatch */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/** Typed selector hook — use instead of plain useSelector */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
