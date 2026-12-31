import axios from 'axios'
import type { AppDispatch } from '../store/store'
import { removeJwt, removeProfileImage, removeUserProfile } from '../store/slices/user'

export const setupAxiosInterceptors = (dispatch: AppDispatch, getCurrentJwt: () => string): void => {
    axios.interceptors.response.use(
        (response) => response,
        (error: unknown) => {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                const authorization = error.config?.headers.get('Authorization')
                const currentJwt = getCurrentJwt()

                if (typeof authorization === 'string' && authorization === `Bearer ${currentJwt}` && currentJwt) {
                    dispatch(removeJwt())
                    dispatch(removeUserProfile())
                    dispatch(removeProfileImage())
                }
            }

            return Promise.reject(error instanceof Error ? error : new Error('Error en la petición HTTP'))
        }
    )
}
