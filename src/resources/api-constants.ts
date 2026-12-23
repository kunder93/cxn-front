const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const getData = (userId: number): string => {
    return `${baseUrl}/data/${userId.toLocaleString()}`
}
