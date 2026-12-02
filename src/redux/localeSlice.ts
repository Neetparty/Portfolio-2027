import { defaultLocale, type Locale } from "@/lib/locale";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";

const initialState: { language: Locale } = { language: defaultLocale };

const localeSlice = createSlice({
    name: "locale",
    initialState,
    reducers: {
        setLocale(state, action: PayloadAction<Locale>) {
            state.language = action.payload;
        },
    },
});

export const { setLocale } = localeSlice.actions;
export default localeSlice.reducer;
export const selectLocale = (state: RootState) => state.locale.language;
