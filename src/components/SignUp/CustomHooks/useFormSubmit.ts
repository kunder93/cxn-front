import { useNavigate } from 'react-router'
import { AxiosErrorResponseData, SignUpFormValues, UserFormData } from '../SignUpFormTypes'
import { FormikHelpers } from 'formik'
import { ROUTES } from '../../../resources/routes-constants'
import { SIGN_UP_URL } from '../../../resources/server_urls'
import axios, { AxiosError } from 'axios'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { NotificationType } from 'components/Common/hooks/useNotification'

/**
 * Maps known backend registration messages to clear, user-facing Spanish copy.
 *
 * Falls back to the trimmed original message when no specific conflict pattern matches.
 *
 * @param rawContent - Raw error text returned in `response.data.content`.
 * @returns User-friendly message suitable for display in a notification.
 */
const translateBackendSignUpMessage = (rawContent: string): string => {
    // Normalize case and outer whitespace so backend phrasing variations still match.
    const normalized = rawContent.trim().toLowerCase()

    if (normalized.includes('dni') && (normalized.includes('exist') || normalized.includes('already'))) {
        return 'Ya existe un socio registrado con ese DNI. Revisa el campo DNI en el segundo paso o inicia sesión.'
    }

    if (normalized.includes('email') && (normalized.includes('exist') || normalized.includes('already'))) {
        return 'Ya existe una cuenta registrada con ese correo electrónico. Usa otro correo o inicia sesión.'
    }

    return rawContent.trim()
}

/**
 * Builds a user-friendly error message from an Axios error or unexpected throw value.
 *
 * Prioritizes translated backend messages on validation/conflict responses and provides
 * status-specific or connection fallbacks when needed.
 *
 * @param error - Error thrown during the signup request lifecycle.
 * @returns Human-readable error message for the notification UI.
 */
const getFriendlySignUpError = (error: unknown): string => {
    const fallbackError = 'No se pudo completar el registro. Inténtalo de nuevo en unos minutos.'

    if (!axios.isAxiosError(error)) {
        return fallbackError
    }

    const axiosError = error as AxiosError<AxiosErrorResponseData>
    const status = axiosError.response?.status
    const serverContent = typeof axiosError.response?.data.content === 'string' ? translateBackendSignUpMessage(axiosError.response.data.content) : ''

    if (status === 409) {
        return serverContent || 'Ya existe un socio registrado con ese correo electrónico o DNI.'
    }

    if (status === 400 || status === 422) {
        return serverContent || 'Revisa los datos introducidos en los pasos del formulario: hay campos no válidos.'
    }

    if (status === 401 || status === 403) {
        return 'No tienes permiso para enviar el registro. Recarga la página e inténtalo de nuevo.'
    }

    if (status === 404) {
        return 'No se ha encontrado el servicio de registro. Contacta con soporte si el problema continúa.'
    }

    if (status !== undefined && status >= 500) {
        return 'Error interno del servidor al procesar el alta. Inténtalo más tarde.'
    }

    // Presence of `request` without `response` indicates a network, timeout, or CORS failure.
    if (axiosError.request) {
        return 'No se ha podido conectar con el servidor. Comprueba tu conexión o inténtalo más tarde.'
    }

    return serverContent || fallbackError
}

/**
 * Creates a Formik submission handler that normalizes signup values and posts them to the API.
 *
 * @returns Async `handleSubmit` callback configured for `SignUpFormValues`.
 */
const useFormSubmit = () => {
    const navigate = useNavigate()
    const { showNotification } = useNotificationContext()

    /**
     * Sanitizes user input, submits the signup payload, and triggers navigation or error feedback.
     *
     * @param values - Form values collected across all signup steps.
     * @param actions - Formik helpers used to reset `isSubmitting` when finished.
     */
    const handleSubmit = async (values: SignUpFormValues, actions: FormikHelpers<SignUpFormValues>) => {
        const isDependent = values.isDependentFamilyMember
        const sponsorFullName = isDependent ? values.dependentSponsorFullName.trim() : ''
        // Trim text fields and uppercase the DNI before sending so validation and storage stay consistent.
        const userData: UserFormData = {
            email: values.email.trim(),
            password: values.password,
            dni: values.dni.trim().toUpperCase(),
            name: values.name.trim(),
            firstSurname: values.firstSurname.trim(),
            secondSurname: values.secondSurname.trim(),
            gender: values.gender,
            birthDate: values.birthDate,
            postalCode: values.postalCode.trim(),
            apartmentNumber: values.apartmentNumber.trim(),
            building: values.building.trim(),
            street: values.street.trim(),
            city: values.city.trim(),
            countryNumericCode: values.countryNumericCode,
            countrySubdivisionName: values.countrySubdivisionName,
            isDependentFamilyMember: values.isDependentFamilyMember,
            dependentSponsorFullName: sponsorFullName
        }

        try {
            const response = await axios.post<UserFormData>(SIGN_UP_URL, userData)
            if (response.status >= 200 && response.status < 300) {
                // Navigate before showing the success toast so the banner appears on the landing route.
                await navigate(ROUTES.HOMEPAGE_ROUTE)
                showNotification('¡Registro exitoso!', NotificationType.Success)
            }
        } catch (error) {
            const errorMessage = getFriendlySignUpError(error)
            showNotification(errorMessage, NotificationType.Error)
        } finally {
            actions.setSubmitting(false)
        }
    }

    return handleSubmit
}

export default useFormSubmit
