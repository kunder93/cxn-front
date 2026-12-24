import { useEffect, useMemo, useState } from 'react'
import axios, { AxiosError } from 'axios'
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import styled from 'styled-components'
import { shallowEqual } from 'react-redux'
import { IOrganizationFees, useAxiosGetOrganizationFees } from 'utility/CustomAxios'
import { useAppSelector } from 'store/hooks'
import { UserRole } from 'store/types/userTypes'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { ORGANIZATION_FEES_URL } from 'resources/server_urls'
import { NotificationType } from 'components/Common/hooks/useNotification'

interface FeeField {
    key: keyof IOrganizationFees
    label: string
    description: string
}

const FEE_FIELDS: FeeField[] = [
    {
        key: 'membershipFee',
        label: 'Cuota de socio',
        description: 'Cuota anual de socio.'
    },
    {
        key: 'candidateMembershipFee',
        label: 'Cuota de socio candidato',
        description: 'Cuota anual de socio candidato.'
    },
    {
        key: 'federationFee',
        label: 'Cuota federativa',
        description: 'Importe de la cuota de federación.'
    }
]

const DEFAULT_FEES: IOrganizationFees = {
    membershipFee: 0,
    candidateMembershipFee: 0,
    federationFee: 0
}

const PageContainer = styled.div`
    width: 100%;
    max-width: 900px;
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

const FeeCard = styled(Card)`
    margin-bottom: 15px;
`

const FeeInputContainer = styled.div`
    max-width: 250px;
`

const ActionsContainer = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;

    @media (max-width: 576px) {
        flex-direction: column-reverse;

        button {
            width: 100%;
        }
    }
`

const ClubFeesPage = () => {
    const userProfile = useAppSelector((state) => state.users.userProfile, shallowEqual)

    const userJwt = useAppSelector<string | null>((state) => state.users.jwt)

    const isAuthorized = userProfile.userRoles.includes(UserRole.ADMIN) || userProfile.userRoles.includes(UserRole.PRESIDENTE)

    const { data, error, loaded } = useAxiosGetOrganizationFees()

    const { showNotification } = useNotificationContext()

    const [fees, setFees] = useState<IOrganizationFees>(DEFAULT_FEES)
    const [originalFees, setOriginalFees] = useState<IOrganizationFees>(DEFAULT_FEES)

    const [saving, setSaving] = useState(false)
    const [initialized, setInitialized] = useState(false)

    useEffect(() => {
        if (data && !initialized) {
            setFees({ ...data })
            setOriginalFees({ ...data })
            setInitialized(true)
        }
    }, [data, initialized])

    const hasChanges = useMemo(() => {
        return FEE_FIELDS.some(({ key }) => fees[key] !== originalFees[key])
    }, [fees, originalFees])

    const validationErrors = useMemo(() => {
        const errors: Partial<Record<keyof IOrganizationFees, string>> = {}

        FEE_FIELDS.forEach(({ key, label }) => {
            const value = fees[key]

            if (!Number.isFinite(value)) {
                errors[key] = `${label}: introduce un importe válido.`
            } else if (!Number.isInteger(value)) {
                errors[key] = `${label}: debe ser un número entero.`
            } else if (value < 0) {
                errors[key] = `${label}: no puede ser negativo.`
            } else if (value > 99999999) {
                errors[key] = `${label}: supera el importe máximo permitido.`
            }
        })

        return errors
    }, [fees])

    const updateFee = (key: keyof IOrganizationFees, value: string) => {
        setFees((previous) => ({
            ...previous,
            [key]: value === '' ? NaN : Number(value)
        }))
    }

    const handleReset = () => {
        setFees({ ...originalFees })
    }

    const handleSave = async () => {
        if (!hasChanges || Object.keys(validationErrors).length > 0) {
            return
        }

        try {
            setSaving(true)

            await axios.put(
                ORGANIZATION_FEES_URL,
                {
                    membershipFee: fees.membershipFee,
                    candidateMembershipFee: fees.candidateMembershipFee,
                    federationFee: fees.federationFee
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${userJwt ?? ''}`
                    }
                }
            )

            setOriginalFees({ ...fees })

            showNotification('Las cuotas de la organización se han actualizado correctamente.', NotificationType.Success)
        } catch (err) {
            const axiosError = err as AxiosError

            const responseMessage = (axiosError.response?.data as { message?: string } | undefined)?.message

            showNotification(responseMessage || 'No se han podido actualizar las cuotas de la organización.', NotificationType.Error)
        } finally {
            setSaving(false)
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
                <p className="mt-3">Cargando cuotas...</p>
            </PageContainer>
        )
    }

    if (error) {
        return (
            <PageContainer>
                <Alert variant="danger">No se han podido cargar las cuotas de la organización.</Alert>
            </PageContainer>
        )
    }

    if (!initialized) {
        return (
            <PageContainer className="text-center">
                <Spinner animation="border" role="status" />
            </PageContainer>
        )
    }

    return (
        <PageContainer>
            <PageTitle>Configuración de cuotas</PageTitle>

            <PageDescription>Desde esta sección puedes consultar y modificar las cuotas económicas de la organización.</PageDescription>

            {FEE_FIELDS.map(({ key, label, description }) => (
                <FeeCard key={key}>
                    <Card.Body>
                        <Row className="align-items-center">
                            <Col xs={12} md={7}>
                                <Card.Title>{label}</Card.Title>
                                <Card.Text className="text-muted">{description}</Card.Text>
                            </Col>

                            <Col xs={12} md={5}>
                                <FeeInputContainer>
                                    <Form.Group controlId={key}>
                                        <Form.Label>Importe (€)</Form.Label>

                                        <Form.Control
                                            type="number"
                                            min="0"
                                            max="99999999"
                                            step="1"
                                            value={Number.isNaN(fees[key]) ? '' : fees[key]}
                                            onChange={(event) => {
                                                updateFee(key, event.target.value)
                                            }}
                                            isInvalid={!!validationErrors[key]}
                                        />

                                        <Form.Control.Feedback type="invalid">{validationErrors[key]}</Form.Control.Feedback>
                                    </Form.Group>
                                </FeeInputContainer>
                            </Col>
                        </Row>
                    </Card.Body>
                </FeeCard>
            ))}

            <ActionsContainer>
                <Button variant="outline-secondary" onClick={handleReset} disabled={!hasChanges || saving}>
                    Descartar cambios
                </Button>

                <Button
                    variant="primary"
                    onClick={() => {
                        void handleSave()
                    }}
                    disabled={!hasChanges || saving || Object.keys(validationErrors).length > 0}
                >
                    {saving ? 'Guardando...' : 'Guardar cambios'}
                </Button>
            </ActionsContainer>
        </PageContainer>
    )
}

export default ClubFeesPage
