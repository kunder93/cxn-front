const JWT_STORAGE_KEY = 'cxn.jwt'

export const getStoredJwt = (): string => {
    if (typeof window === 'undefined') return ''

    try {
        return window.sessionStorage.getItem(JWT_STORAGE_KEY) ?? ''
    } catch {
        return ''
    }
}

export const setStoredJwt = (jwt: string): void => {
    if (typeof window === 'undefined') return

    try {
        window.sessionStorage.setItem(JWT_STORAGE_KEY, jwt)
    } catch {
        // La aplicación seguirá funcionando en memoria si el almacenamiento no está disponible.
    }
}

export const removeStoredJwt = (): void => {
    if (typeof window === 'undefined') return

    try {
        window.sessionStorage.removeItem(JWT_STORAGE_KEY)
    } catch {
        // No impedimos el cierre de sesión si el almacenamiento no está disponible.
    }
}
