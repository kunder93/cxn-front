import { useEffect, useState, FormEvent } from 'react'
import axios from 'axios'
import { Alert, Button, Card, Form, ListGroup, Spinner } from 'react-bootstrap'
import styled from 'styled-components'
import { NotificationType } from 'components/Common/hooks/useNotification'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { ORGANIZATION_NOTIFICATION_EMAILS_URL } from 'resources/server_urls'
import { useAppSelector } from 'store/hooks'
import { UserRole } from 'store/types/userTypes'
import { useAxiosGetOrganizationNotificationEmails, IOrganizationNotificationEmail } from 'utility/CustomAxios'

const MAX_EMAILS = 5

const PageContainer = styled.div`
    width: 100%;
    max-width: 800px;
    margin: 0 auto;
    padding: 20px;
`

const PageTitle = styled.h2`
    margin-bottom: 8px;
`

const PageDescription = styled.p`
    color: #777;
    margin-bottom: 25px;
`

const EmailCard = styled(Card)`
    margin-bottom: 20px;
`

const EmailForm = styled(Form)`
    display: flex;
    gap: 10px;
    align-items: flex-start;

    @media (max-width: 576px) {
        flex-direction: column;

        button {
            width: 100%;
        }
    }
`

const EmailInputContainer = styled.div`
    flex: 1;
    width: 100%;
`

const EmailItem = styled(ListGroup.Item)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;

    @media (max-width: 576px) {
        align-items: flex-start;
    }
`

const EmailAddress = styled.span`
    overflow-wrap: anywhere;
`

const EmailSenderPage = () => {
    const userProfile = useAppSelector((state) => state.users.userProfile)

    const userJwt = useAppSelector<string | null>((state) => state.users.jwt)

    const isAuthorized =
        userProfile.userRoles.includes(UserRole.ADMIN) ||
        userProfile.userRoles.includes(UserRole.PRESIDENTE) ||
        userProfile.userRoles.includes(UserRole.TESORERO)

    const { data, error, loaded } = useAxiosGetOrganizationNotificationEmails()

    const { showNotification } = useNotificationContext()

    const [emails, setEmails] = useState<IOrganizationNotificationEmail[]>([])
    const [newEmail, setNewEmail] = useState('')
    const [adding, setAdding] = useState(false)
    const [deletingId, setDeletingId] = useState<number | null>(null)

    useEffect(() => {
        if (data) {
            setEmails(data)
        }
    }, [data])

    const getErrorMessage = (err: unknown, fallback: string): string => {
        if (axios.isAxiosError(err)) {
            const responseData = err.response?.data as { message?: string; detail?: string } | string | undefined

            if (typeof responseData === 'string') {
                return responseData
            }

            return responseData?.message || responseData?.detail || fallback
        }

        return fallback
    }

    const handleAddEmail = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const email = newEmail.trim()

        if (!email || adding) {
            return
        }

        if (emails.length >= MAX_EMAILS) {
            showNotification(`No puedes configurar más de ${String(MAX_EMAILS)} correos.`, NotificationType.Error)
            return
        }

        try {
            setAdding(true)

            const response = await axios.post<IOrganizationNotificationEmail>(
                ORGANIZATION_NOTIFICATION_EMAILS_URL,
                { email },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${userJwt ?? ''}`
                    }
                }
            )

            setEmails((previous) => [...previous, response.data])
            setNewEmail('')

            showNotification('La dirección de correo se ha añadido correctamente.', NotificationType.Success)
        } catch (err) {
            showNotification(getErrorMessage(err, 'No se ha podido añadir la dirección de correo.'), NotificationType.Error)
        } finally {
            setAdding(false)
        }
    }

    const handleRemoveEmail = async (emailId: number) => {
        if (deletingId !== null) {
            return
        }

        try {
            setDeletingId(emailId)

            await axios.delete(`${ORGANIZATION_NOTIFICATION_EMAILS_URL}/${String(emailId)}`, {
                headers: {
                    Authorization: `Bearer ${userJwt ?? ''}`
                }
            })

            setEmails((previous) => previous.filter((email) => email.id !== emailId))

            showNotification('La dirección de correo se ha eliminado correctamente.', NotificationType.Success)
        } catch (err) {
            showNotification(getErrorMessage(err, 'No se ha podido eliminar la dirección de correo.'), NotificationType.Error)
        } finally {
            setDeletingId(null)
        }
    }

    if (!isAuthorized) {
        return (
            <PageContainer>
                <Alert variant="danger">No tienes permiso para acceder a esta sección.</Alert>
            </PageContainer>
        )
    }

    if (!loaded) {
        return (
            <PageContainer className="text-center">
                <Spinner animation="border" role="status" />
                <p className="mt-3">Cargando direcciones de correo...</p>
            </PageContainer>
        )
    }

    if (error) {
        return (
            <PageContainer>
                <Alert variant="danger">No se han podido cargar las direcciones de correo configuradas.</Alert>
            </PageContainer>
        )
    }

    return (
        <PageContainer>
            <PageTitle>Correos de notificación</PageTitle>

            <PageDescription>Administra las direcciones de correo electrónico que recibirán las notificaciones de la organización.</PageDescription>

            <EmailCard>
                <Card.Body>
                    <Card.Title>Direcciones configuradas</Card.Title>

                    <Card.Text className="text-muted">Puedes configurar hasta {MAX_EMAILS} direcciones de correo electrónico.</Card.Text>

                    <div className="d-flex justify-content-between mb-3">
                        <span>Correos registrados</span>
                        <strong>
                            {emails.length} / {MAX_EMAILS}
                        </strong>
                    </div>

                    <ListGroup variant="flush">
                        {emails.length === 0 ? (
                            <ListGroup.Item className="text-muted text-center">No hay direcciones de correo configuradas.</ListGroup.Item>
                        ) : (
                            emails.map((email) => (
                                <EmailItem key={email.id}>
                                    <EmailAddress>{email.email}</EmailAddress>

                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        disabled={deletingId !== null || adding}
                                        onClick={() => {
                                            void handleRemoveEmail(email.id)
                                        }}
                                    >
                                        {deletingId === email.id ? <Spinner animation="border" size="sm" /> : 'Eliminar'}
                                    </Button>
                                </EmailItem>
                            ))
                        )}
                    </ListGroup>
                </Card.Body>
            </EmailCard>

            <EmailCard>
                <Card.Body>
                    <Card.Title>Añadir dirección de correo</Card.Title>

                    {emails.length >= MAX_EMAILS ? (
                        <Alert variant="warning" className="mb-0">
                            Has alcanzado el límite de {MAX_EMAILS} direcciones. Elimina alguna dirección para poder añadir otra.
                        </Alert>
                    ) : (
                        <EmailForm
                            onSubmit={(event) => {
                                void handleAddEmail(event)
                            }}
                        >
                            <EmailInputContainer>
                                <Form.Control
                                    type="email"
                                    placeholder="ejemplo@dominio.com"
                                    value={newEmail}
                                    onChange={(event) => {
                                        setNewEmail(event.target.value)
                                    }}
                                    maxLength={254}
                                    required
                                    disabled={adding}
                                />
                            </EmailInputContainer>

                            <Button type="submit" variant="primary" disabled={adding || !newEmail.trim()}>
                                {adding ? (
                                    <>
                                        <Spinner animation="border" size="sm" className="me-2" />
                                        Añadiendo...
                                    </>
                                ) : (
                                    'Añadir correo'
                                )}
                            </Button>
                        </EmailForm>
                    )}
                </Card.Body>
            </EmailCard>
        </PageContainer>
    )
}

export default EmailSenderPage
