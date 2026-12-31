import axios, { isAxiosError } from 'axios'
import { ErrorMessage, Field, Form, Formik, FormikHelpers } from 'formik'
import { EMAIL_MAX_LENGTH } from 'pages/validation/FormValidationSchemas'
import { Form as BootstrapForm, Button, Spinner } from 'react-bootstrap'
import styled from 'styled-components'
import * as Yup from 'yup'

import { NotificationType } from 'components/Common/hooks/useNotification'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { FORGOT_PASSWORD_SEND_TOKEM_EMAIL_URL } from 'resources/server_urls'

const LinkButton = styled(Button)`
    color: #0d6efd;
    background-color: transparent;
    border: none;
    padding: 0;
    font-size: 1rem;
    text-decoration: underline;
    cursor: pointer;
`

interface RecoverPasswordFormProps {
    onClose: () => void
    goToSetNewPassword: () => void
}

interface RecoverPasswordFormValues {
    email: string
    dni: string
}

const INITIAL_VALUES: RecoverPasswordFormValues = {
    email: '',
    dni: ''
}

const ERROR_MESSAGE = 'No se pudo enviar el código de recuperación. Inténtalo más tarde.'
const GENERAL_ERROR_MESSAGE = 'Ha ocurrido un error inesperado. Inténtalo más tarde.'

export const RecoverPasswordValidationSchema = Yup.object({
    email: Yup.string()
        .trim()
        .email('Debe ser un correo válido')
        .required('El correo es obligatorio')
        .max(EMAIL_MAX_LENGTH, `El email no debe contener más de ${String(EMAIL_MAX_LENGTH)} caracteres.`),
    dni: Yup.string()
        .trim()
        .required('El DNI/NIE es obligatorio')
        .matches(/^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z])$/, 'Introduce un DNI o NIE válido')
})

const RecoverPasswordForm = ({ onClose, goToSetNewPassword }: RecoverPasswordFormProps): React.JSX.Element => {
    const { showNotification } = useNotificationContext()

    const handleSubmit = async (values: RecoverPasswordFormValues, actions: FormikHelpers<RecoverPasswordFormValues>): Promise<void> => {
        try {
            const normalizedValues: RecoverPasswordFormValues = {
                email: values.email.trim(),
                dni: values.dni.trim().toUpperCase()
            }

            await axios.post(FORGOT_PASSWORD_SEND_TOKEM_EMAIL_URL, normalizedValues)

            showNotification('Código enviado con éxito. Revisa tu email.', NotificationType.Success)
            goToSetNewPassword()
        } catch (error: unknown) {
            const message = isAxiosError<{ content?: string }>(error) ? error.response?.data.content || ERROR_MESSAGE : GENERAL_ERROR_MESSAGE

            showNotification(message, NotificationType.Error)
        } finally {
            actions.setSubmitting(false)
        }
    }

    return (
        <Formik initialValues={INITIAL_VALUES} onSubmit={handleSubmit} validationSchema={RecoverPasswordValidationSchema}>
            {({ errors, touched, isSubmitting, isValid, dirty }) => (
                <Form>
                    <BootstrapForm.Group>
                        <BootstrapForm.Label htmlFor="email">Correo electrónico:</BootstrapForm.Label>

                        <Field
                            as={BootstrapForm.Control}
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Email"
                            isInvalid={!!errors.email && touched.email}
                        />

                        <ErrorMessage component="div" name="email" className="invalid-feedback" />

                        <BootstrapForm.Label htmlFor="dni">DNI:</BootstrapForm.Label>

                        <Field as={BootstrapForm.Control} id="dni" name="dni" type="text" placeholder="DNI" isInvalid={!!errors.dni && touched.dni} />

                        <ErrorMessage component="div" name="dni" className="invalid-feedback" />
                    </BootstrapForm.Group>

                    <div className="mt-3">
                        <LinkButton type="button" variant="link" onClick={goToSetNewPassword}>
                            Tengo un código de recuperación
                        </LinkButton>
                    </div>

                    <div className="d-flex justify-content-end mt-2">
                        <Button type="button" variant="danger" onClick={onClose} className="me-2">
                            Cerrar
                        </Button>

                        <Button type="submit" variant="success" disabled={!dirty || !isValid || isSubmitting}>
                            {isSubmitting ? <Spinner as="span" animation="border" size="sm" aria-hidden="true" /> : 'Recuperar'}
                        </Button>
                    </div>
                </Form>
            )}
        </Formik>
    )
}

export default RecoverPasswordForm
