import { configureStore } from '@reduxjs/toolkit'
import users from './slices/user'
import { removeStoredJwt, setStoredJwt } from './jwtStorage'

const store = configureStore({
    reducer: {
        users
    }
})

// Sincronizamos los cambios del JWT con sessionStorage.
let previousJwt = store.getState().users.jwt

store.subscribe(() => {
    const currentJwt = store.getState().users.jwt

    if (currentJwt === previousJwt) return

    previousJwt = currentJwt

    if (currentJwt) {
        setStoredJwt(currentJwt)
    } else {
        removeStoredJwt()
    }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const selectJwt = (state: RootState) => state.users.jwt

export default store
