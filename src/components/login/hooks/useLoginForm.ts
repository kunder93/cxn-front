import { useState } from 'react'
import axios from 'axios'
import { FormikHelpers } from 'formik'
import { useNavigate } from 'react-router-dom'

import { LOGIN_URL } from '../../../resources/server_urls'
import { ROUTES } from '../../../resources/routes-constants'
import { useAppDispatch } from '../../../store/hooks'
import { setJwt } from '../../../store/slices/user'

import { LoginFormValues } from '../LoginForm'

interface LoginAxiosResponse {
    jwt: string
}

const LOGIN_ERROR_MESSAGE = 'No se pudo iniciar sesión. Revisa tus datos o inténtalo más tarde.'
const GENERAL_ERROR_MESSAGE = 'No se pudo iniciar sesión. Inténtalo más tarde.'

const useLoginForm = () => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const [alertMessage, setAlertMessage] = useState('')
    const [showRecoverPasswordModal, setShowRecoverPasswordModal] = useState(false)

    const closeAlert = (): void => {
        setAlertMessage('')
    }

    const openRecoverModal = (): void => {
        setShowRecoverPasswordModal(true)
    }

    const closeRecoverModal = (): void => {
        setShowRecoverPasswordModal(false)
    }

    const handleSubmit = async (values: LoginFormValues, actions: FormikHelpers<LoginFormValues>): Promise<void> => {
        setAlertMessage('')

        try {
            const normalizedValues: LoginFormValues = {
                ...values,
                email: values.email.trim()
            }

            const response = await axios.post<LoginAxiosResponse>(LOGIN_URL, normalizedValues)

            dispatch(setJwt(response.data.jwt))
            actions.resetForm()

            void navigate(ROUTES.MYPROFILE_ROUTE)
        } catch (error) {
            const message = axios.isAxiosError<{ content?: string }>(error) ? error.response?.data.content || LOGIN_ERROR_MESSAGE : GENERAL_ERROR_MESSAGE

            setAlertMessage(message)
        } finally {
            actions.setSubmitting(false)
        }
    }

    return {
        alertMessage,
        showRecoverPasswordModal,
        handleSubmit,
        closeAlert,
        openRecoverModal,
        closeRecoverModal
    }
}

export default useLoginForm
