import { useState } from 'react'
import axios, { AxiosError, AxiosResponse } from 'axios'
import { Formik, Form, Field, FormikHelpers, ErrorMessage } from 'formik'
import { Button, Col, Row, Spinner } from 'react-bootstrap'
import BootstrapForm from 'react-bootstrap/Form'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { LOGIN_URL } from '../../resources/server_urls'
import { useAppDispatch } from '../../store/hooks'
import { setJwt } from '../../store/slices/user'
import { LogInValidationSchema } from '../../pages/validation/FormValidationSchemas'
import { ButtonRow, ErrorAlert, ErrorTriangle, FormStyledContainer, StyledRow } from '../SignUpSingInCommonStyles'
import { ROUTES } from '../../resources/routes-constants'
import RecoverPasswordModal from './RecoverPasswordModal'

export interface LoginFormValues {
    email: string
    password: string
}

interface LoginAxiosResponse {
    jwt: string
}

const ResponsiveLoginContainer = styled(FormStyledContainer)`
    width: 100%;
    max-width: 480px;
    margin: 0 auto;
    padding: 1.5rem 1.25rem;
    box-sizing: border-box;

    h1 {
        font-size: clamp(1.45rem, 4.5vw, 2rem);
        margin-bottom: 1.25rem;
        word-break: break-word;
    }

    form,
    .row,
    [class*='col'] {
        max-width: 100%;
        min-width: 0;
    }

    @media (max-width: 576px) {
        padding: 1rem 0.85rem;
        border-radius: 0;
    }
`

const ForgotPasswordRow = styled(Row)`
    margin-top: 0.25rem;
    margin-bottom: 0.75rem;

    .forgot-password-btn {
        padding: 0.25rem 0;
        font-size: 0.92rem;
        text-align: left;
        white-space: normal;
    }
`

const SubmitButtonRow = styled(ButtonRow)`
    margin-top: 0.5rem;

    .login-submit-btn {
        @media (max-width: 576px) {
            width: 100%;
        }
    }
`

const INITIAL_LOGIN_VALUES: LoginFormValues = {
    email: '',
    password: ''
}

const LoginForm = (): React.JSX.Element => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const [alertMessage, setAlertMessage] = useState('')
    const [showRecoverPasswordModal, setShowRecoverPasswordModal] = useState(false)

    const closeAlert = () => { setAlertMessage(''); }
    const openRecoverModal = () => { setShowRecoverPasswordModal(true); }
    const closeRecoverModal = () => { setShowRecoverPasswordModal(false); }

    const handleSubmit = async (values: LoginFormValues, actions: FormikHelpers<LoginFormValues>) => {
        try {
            const response: AxiosResponse<LoginAxiosResponse> = await axios.post(LOGIN_URL, values)
            dispatch(setJwt(response.data.jwt))
            actions.resetForm()
            await navigate(ROUTES.MYPROFILE_ROUTE)
        } catch (error) {
            const axiosError = error as AxiosError<{ content?: string }>
            const serverMessage = axiosError.response?.data?.content
            setAlertMessage(serverMessage || 'No se pudo iniciar sesión. Revisa tus datos o inténtalo más tarde.')
        } finally {
            actions.setSubmitting(false)
        }
    }

    return (
        <>
            <ResponsiveLoginContainer>
                <h1>Zona de socios</h1>
                <Formik
                    initialValues={INITIAL_LOGIN_VALUES}
                    onSubmit={handleSubmit}
                    validationSchema={LogInValidationSchema}
                    validateOnChange
                >
                    {({ errors, touched, isSubmitting, isValid, dirty }) => (
                        <Form noValidate>
                            <StyledRow>
                                <Col xs={12}>
                                    <BootstrapForm.Label htmlFor="email">Correo electrónico</BootstrapForm.Label>
                                    <Field
                                        as={BootstrapForm.Control}
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="tu-correo@ejemplo.com"
                                        autoComplete="email"
                                        isInvalid={Boolean(errors.email && touched.email)}
                                    />
                                    <ErrorMessage component="div" name="email" className="invalid-feedback" />
                                </Col>
                            </StyledRow>

                            <StyledRow>
                                <Col xs={12}>
                                    <BootstrapForm.Label htmlFor="password">Contraseña</BootstrapForm.Label>
                                    <Field
                                        as={BootstrapForm.Control}
                                        id="password"
                                        name="password"
                                        type="password"
                                        placeholder="Contraseña"
                                        autoComplete="current-password"
                                        isInvalid={Boolean(errors.password && touched.password)}
                                    />
                                    <ErrorMessage component="div" name="password" className="invalid-feedback" />
                                </Col>
                            </StyledRow>

                            <ForgotPasswordRow>
                                <Col xs={12}>
                                    <Button
                                        type="button"
                                        variant="link"
                                        className="forgot-password-btn"
                                        onClick={openRecoverModal}
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </Button>
                                </Col>
                            </ForgotPasswordRow>

                            <SubmitButtonRow>
                                <Col xs={12} sm="auto">
                                    <Button
                                        type="submit"
                                        variant="success"
                                        size="lg"
                                        className="login-submit-btn"
                                        disabled={!dirty || !isValid || isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Spinner as="span" animation="border" size="sm" aria-hidden="true" />{' '}
                                                <output>Accediendo...</output>
                                            </>
                                        ) : (
                                            'Acceder'
                                        )}
                                    </Button>
                                </Col>
                            </SubmitButtonRow>

                            {alertMessage && (
                                <StyledRow>
                                    <Col xs={12}>
                                        <ErrorAlert variant="danger" onClose={closeAlert} dismissible>
                                            <ErrorTriangle /> {alertMessage}
                                        </ErrorAlert>
                                    </Col>
                                </StyledRow>
                            )}
                        </Form>
                    )}
                </Formik>
            </ResponsiveLoginContainer>
            <RecoverPasswordModal show={showRecoverPasswordModal} handleClose={closeRecoverModal} />
        </>
    )
}

export default LoginForm