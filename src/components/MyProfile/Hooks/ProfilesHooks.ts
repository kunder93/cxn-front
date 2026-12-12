import { useState, useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { UserProfileImage } from '../../../store/types/userTypes'
import { setProfileImage } from '../../../store/slices/user'
import { useAppSelector } from '../../../store/hooks'
import { OBTAIN_PROFILE_IMAGE_URL } from '../../../resources/server_urls'

export const useFetchProfileImage = () => {
    const dispatch = useDispatch()
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)
    const userJwt = useAppSelector<string | null>((state) => state.users.jwt)

    useEffect(() => {
        if (!userJwt) {
            return
        }

        const fetchProfileImage = async () => {
            setLoading(true)
            setError(null)
            try {
                const response = await axios.get<UserProfileImage>(OBTAIN_PROFILE_IMAGE_URL, {
                    headers: {
                        Authorization: `Bearer ${userJwt}`
                    }
                })

                const profileImageData: UserProfileImage = {
                    imageExtension: response.data.imageExtension,
                    stored: response.data.stored,
                    url: response.data.url,
                    file: response.data.file
                }

                dispatch(setProfileImage(profileImageData))
            } catch (err: unknown) {
                if (axios.isAxiosError(err)) {
                    setError('Error: ' + err.message)
                } else {
                    setError('Error al obtener la imagen de perfil')
                }
            } finally {
                setLoading(false)
            }
        }

        void fetchProfileImage()
    }, [dispatch, userJwt])

    return { loading, error }
}