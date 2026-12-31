import axios from 'axios'
import { ErrorMessage, Field, Form, Formik, FormikHelpers } from 'formik'
import { Button, Spinner } from 'react-bootstrap'
import * as Yup from 'yup'

import { NotificationType } from 'components/Common/hooks/useNotification'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from 'pages/validation/FormValidationSchemas'
import { SET_NEW_PASSWORD_URL } from 'resources/server_urls'

interface SetNewPasswordFormProps {
    onClose: () => void
    goToGetToken: () => void
}

interface SetNewPasswordFormValues {
    token: string
    dni: string
    newPassword: string
    confirmPassword: string
}

interface SetNewPasswordRequest {
    token: string
    dni: string
    newPassword: string
}

const INITIAL_VALUES: SetNewPasswordFormValues = {
    token: '',
    dni: '',
    newPassword: '',
    confirmPassword: ''
}

const ERROR_MESSAGE = 'No se pudo restablecer la contraseña. Inténtalo más tarde.'
const GENERAL_ERROR_MESSAGE = 'Ha ocurrido un error inesperado. Inténtalo más tarde.'

const VALIDATION_SCHEMA = Yup.object({
    token: Yup.string().trim().required('El código de recuperación es obligatorio').max(255, 'El código no puede exceder 255 caracteres.'),

    dni: Yup.string()
        .trim()
        .required('El DNI/NIE es obligatorio')
        .matches(/^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z])$/, 'Introduce un DNI o NIE válido'),

    newPassword: Yup.string()
        .required('La nueva contraseña es obligatoria')
        .max(PASSWORD_MAX_LENGTH, `La contraseña no debe contener más de ${String(PASSWORD_MAX_LENGTH)} caracteres.`)
        .min(PASSWORD_MIN_LENGTH, `La contraseña debe contener al menos ${String(PASSWORD_MIN_LENGTH)} caracteres.`),

    confirmPassword: Yup.string()
        .required('Confirmar la contraseña es obligatorio')
        .oneOf([Yup.ref('newPassword')], 'Las contraseñas deben coincidir')
})

const SetNewPasswordForm = ({ onClose, goToGetToken }: SetNewPasswordFormProps): React.JSX.Element => {
    const { showNotification } = useNotificationContext()

    const handleSubmit = async (values: SetNewPasswordFormValues, actions: FormikHelpers<SetNewPasswordFormValues>): Promise<void> => {
        const requestData: SetNewPasswordRequest = {
            token: values.token.trim(),
            dni: values.dni.trim().toUpperCase(),
            newPassword: values.newPassword
        }

        try {
            await axios.post(SET_NEW_PASSWORD_URL, requestData)

            showNotification('Contraseña restablecida con éxito.', NotificationType.Success)
            onClose()
        } catch (error: unknown) {
            const message = axios.isAxiosError<{ content?: string }>(error) ? error.response?.data.content || ERROR_MESSAGE : GENERAL_ERROR_MESSAGE

            showNotification(message, NotificationType.Error)
        } finally {
            actions.setSubmitting(false)
        }
    }

    return (
        <Formik initialValues={INITIAL_VALUES} validationSchema={VALIDATION_SCHEMA} onSubmit={handleSubmit}>
            {({ isSubmitting, dirty, isValid, errors, touched }) => (
                <Form>
                    <div className="mb-3">
                        <label htmlFor="token">Código de recuperación:</label>

                        <Field
                            id="token"
                            name="token"
                            type="text"
                            className={`form-control${errors.token && touched.token ? ' is-invalid' : ''}`}
                            placeholder="El código enviado al email"
                            autoComplete="off"
                        />

                        <ErrorMessage name="token" component="div" className="invalid-feedback" />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="dni">DNI/NIE:</label>

                        <Field
                            id="dni"
                            name="dni"
                            type="text"
                            className={`form-control${errors.dni && touched.dni ? ' is-invalid' : ''}`}
                            placeholder="Introduce tu DNI o NIE"
                            autoComplete="off"
                        />

                        <ErrorMessage name="dni" component="div" className="invalid-feedback" />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="newPassword">Nueva contraseña:</label>

                        <Field
                            id="newPassword"
                            name="newPassword"
                            type="password"
                            className={`form-control${errors.newPassword && touched.newPassword ? ' is-invalid' : ''}`}
                            placeholder="Nueva contraseña"
                            autoComplete="new-password"
                        />

                        <ErrorMessage name="newPassword" component="div" className="invalid-feedback" />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="confirmPassword">Confirmar nueva contraseña:</label>

                        <Field
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            className={`form-control${errors.confirmPassword && touched.confirmPassword ? ' is-invalid' : ''}`}
                            placeholder="Confirma la nueva contraseña"
                            autoComplete="new-password"
                        />

                        <ErrorMessage name="confirmPassword" component="div" className="invalid-feedback" />
                    </div>

                    <div className="d-flex justify-content-end mt-3">
                        <Button type="button" variant="secondary" onClick={goToGetToken} className="me-2">
                            Volver
                        </Button>

                        <Button type="submit" variant="success" disabled={!dirty || !isValid || isSubmitting}>
                            {isSubmitting ? <Spinner as="span" animation="border" size="sm" aria-hidden="true" /> : 'Restablecer contraseña'}
                        </Button>
                    </div>
                </Form>
            )}
        </Formik>
    )
}

export default SetNewPasswordForm
