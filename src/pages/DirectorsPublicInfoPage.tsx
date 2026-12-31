import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Alert, Badge, Button, Card, Col, Container, Row, Spinner, Table } from 'react-bootstrap'
import styled from 'styled-components'

import { GET_ALL_USERS_URL } from 'resources/server_urls'
import { UserProfile, UserRole } from 'store/types/userTypes'
import { useAppSelector } from 'store/hooks'
import BoardMemberFormModal from 'components/MyProfile/BoardMember/BoardMemberFormModal'

const PageContainer = styled(Container)`
    padding-top: 2rem;
    padding-bottom: 3rem;

    @media (max-width: 576px) {
        padding-top: 1.25rem;
        padding-bottom: 2rem;
    }
`

const PageHeader = styled.div`
    margin-bottom: 2rem;
`

const PageTitle = styled.h2`
    margin-bottom: 0.75rem;
    font-weight: 700;
    font-size: 1.75rem;

    @media (max-width: 576px) {
        font-size: 1.4rem;
    }
`

const PageDescription = styled.p`
    color: #6c757d;
    margin-bottom: 0;
    line-height: 1.6;
`

const SectionCard = styled(Card)`
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    overflow: hidden;
`

const TableContainer = styled.div`
    overflow-x: auto;

    table {
        margin-bottom: 0;
    }

    th {
        background-color: #f3f4f6;
        color: #374151;
        font-size: 0.85rem;
        font-weight: 600;
        white-space: nowrap;
        padding: 1rem;
    }

    td {
        padding: 1rem;
        vertical-align: middle;
    }

    tbody tr:last-child td {
        border-bottom: 0;
    }
`

const UserName = styled.span`
    font-weight: 600;
    color: #212529;
`

const EmailText = styled.span`
    color: #6c757d;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
`

const RoleContainer = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
`

const RoleBadge = styled(Badge)`
    padding: 0.45rem 0.65rem;
    font-size: 0.75rem;
    font-weight: 500;
`

const ActionButton = styled(Button)`
    white-space: nowrap;

    @media (max-width: 576px) {
        width: 100%;
        white-space: normal;
        padding: 0.65rem 0.75rem;
    }
`

const MobileUserCard = styled(Card)`
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
    height: 100%;
`

const MobileCardBody = styled(Card.Body)`
    padding: 1rem;
`

const MobileUserName = styled.h3`
    font-size: 1.05rem;
    font-weight: 700;
    margin-bottom: 0.4rem;
`

const MobileEmail = styled.p`
    font-size: 0.9rem;
    color: #6c757d;
    overflow-wrap: anywhere;
    margin-bottom: 1rem;
`

const EmptyState = styled.div`
    padding: 2.5rem 1rem;
    text-align: center;
    color: #6c757d;
`

const BOARD_ROLES: UserRole[] = [UserRole.PRESIDENTE, UserRole.SECRETARIO, UserRole.TESORERO, UserRole.VOCAL]

const isUserProfile = (value: unknown): value is UserProfile => {
    if (typeof value !== 'object' || value === null) {
        return false
    }

    const user = value as Record<string, unknown>

    return (
        typeof user.dni === 'string' &&
        typeof user.email === 'string' &&
        typeof user.name === 'string' &&
        typeof user.firstSurname === 'string' &&
        Array.isArray(user.userRoles) &&
        user.userRoles.every((role) => typeof role === 'string')
    )
}

const extractUsers = (responseData: unknown): UserProfile[] | null => {
    if (typeof responseData !== 'object' || responseData === null) {
        return null
    }

    const data = responseData as Record<string, unknown>

    if (!Array.isArray(data.usersList)) {
        return null
    }

    if (!data.usersList.every(isUserProfile)) {
        return null
    }

    return data.usersList
}

const getUserFullName = (user: UserProfile): string => `${user.name} ${user.firstSurname} ${user.secondSurname}`.trim()

const getBoardRoles = (user: UserProfile): UserRole[] => user.userRoles.filter((role): role is UserRole => BOARD_ROLES.includes(role))

const getRoleLabel = (role: UserRole): string => {
    switch (role) {
        case UserRole.PRESIDENTE:
            return 'Presidente'
        case UserRole.SECRETARIO:
            return 'Secretario'
        case UserRole.TESORERO:
            return 'Tesorero'
        case UserRole.VOCAL:
            return 'Vocal'
        default:
            return role
    }
}

const DirectorsPublicInfoPage = (): React.JSX.Element => {
    const userJwt = useAppSelector((state) => state.users.jwt)

    const [users, setUsers] = useState<UserProfile[]>([])
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const [refreshTrigger, setRefreshTrigger] = useState(0)

    const getUsers = useCallback(
        async (signal: AbortSignal): Promise<void> => {
            if (!userJwt) {
                setUsers([])
                setError('No se ha podido identificar la sesión del usuario.')
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                setError(null)

                const response = await axios.get<unknown>(GET_ALL_USERS_URL, {
                    signal,
                    headers: {
                        Authorization: `Bearer ${userJwt}`
                    }
                })

                if (signal.aborted) return

                const retrievedUsers = extractUsers(response.data)

                if (retrievedUsers === null) {
                    console.error('Formato inesperado en GET_ALL_USERS:', response.data)
                    setUsers([])
                    setError('La respuesta del servidor no tiene el formato esperado.')
                    return
                }

                setUsers(retrievedUsers)
            } catch (exception) {
                if (signal.aborted || axios.isCancel(exception)) return

                console.error('Error retrieving users:', exception)
                setError('No ha sido posible recuperar el listado de usuarios.')
            } finally {
                if (!signal.aborted) {
                    setLoading(false)
                }
            }
        },
        [userJwt]
    )

    useEffect(() => {
        const controller = new AbortController()

        void getUsers(controller.signal)

        return () => {
            controller.abort()
        }
    }, [getUsers, refreshTrigger])

    const handleOpenModal = (user: UserProfile): void => {
        setSelectedUser(user)
    }

    const handleCloseModal = (): void => {
        setSelectedUser(null)
    }

    const handleRetry = (): void => {
        setRefreshTrigger((previous) => previous + 1)
    }

    const renderRoles = (roles: UserRole[]): React.JSX.Element => (
        <RoleContainer>
            {roles.length > 0 ? (
                roles.map((role) => (
                    <RoleBadge key={role} bg="primary">
                        {getRoleLabel(role)}
                    </RoleBadge>
                ))
            ) : (
                <span className="text-muted">Sin cargo directivo</span>
            )}
        </RoleContainer>
    )

    return (
        <PageContainer fluid>
            <PageHeader>
                <PageTitle>Junta directiva</PageTitle>

                <PageDescription>Consulta los usuarios registrados y gestiona la información pública de los miembros de la junta directiva.</PageDescription>
            </PageHeader>

            {loading ? (
                <EmptyState>
                    <Spinner animation="border" role="status" />
                    <p className="mt-3 mb-0">Cargando información de usuarios...</p>
                </EmptyState>
            ) : error ? (
                <Alert variant="danger">
                    <Alert.Heading>No se pudo cargar la información</Alert.Heading>
                    <p>{error}</p>
                    <Button variant="outline-danger" size="sm" onClick={handleRetry}>
                        Volver a intentar
                    </Button>
                </Alert>
            ) : users.length === 0 ? (
                <SectionCard>
                    <EmptyState>
                        <h5>No hay usuarios registrados</h5>
                        <p className="mb-0">No se han encontrado usuarios para mostrar.</p>
                    </EmptyState>
                </SectionCard>
            ) : (
                <SectionCard>
                    <Card.Header className="bg-white py-3">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <strong>Usuarios registrados</strong>
                            <Badge bg="secondary">
                                {users.length} {users.length === 1 ? 'usuario' : 'usuarios'}
                            </Badge>
                        </div>
                    </Card.Header>

                    {/* Vista para escritorio y tablet */}
                    <div className="d-none d-md-block">
                        <TableContainer>
                            <Table hover responsive>
                                <thead>
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Correo electrónico</th>
                                        <th>Roles</th>
                                        <th className="text-center">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map((user) => {
                                        const boardRoles = getBoardRoles(user)

                                        return (
                                            <tr key={user.dni}>
                                                <td>
                                                    <UserName>{getUserFullName(user)}</UserName>
                                                </td>

                                                <td>
                                                    <EmailText>{user.email}</EmailText>
                                                </td>

                                                <td>{renderRoles(boardRoles)}</td>

                                                <td className="text-center">
                                                    {boardRoles.length > 0 && (
                                                        <ActionButton
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => {
                                                                handleOpenModal(user)
                                                            }}
                                                        >
                                                            Gestionar información
                                                        </ActionButton>
                                                    )}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </Table>
                        </TableContainer>
                    </div>

                    {/* Vista específica para móviles */}
                    <div className="d-md-none p-3">
                        <Row className="g-3">
                            {users.map((user) => {
                                const boardRoles = getBoardRoles(user)

                                return (
                                    <Col xs={12} key={user.dni}>
                                        <MobileUserCard>
                                            <MobileCardBody>
                                                <MobileUserName>{getUserFullName(user)}</MobileUserName>

                                                <MobileEmail>{user.email}</MobileEmail>

                                                <div className="mb-3">
                                                    <small className="text-muted d-block mb-2">Cargos directivos</small>
                                                    {renderRoles(boardRoles)}
                                                </div>

                                                {boardRoles.length > 0 && (
                                                    <ActionButton
                                                        variant="outline-primary"
                                                        size="sm"
                                                        onClick={() => {
                                                            handleOpenModal(user)
                                                        }}
                                                    >
                                                        Gestionar información pública
                                                    </ActionButton>
                                                )}
                                            </MobileCardBody>
                                        </MobileUserCard>
                                    </Col>
                                )
                            })}
                        </Row>
                    </div>
                </SectionCard>
            )}

            {selectedUser && <BoardMemberFormModal show={true} onHide={handleCloseModal} userFullName={getUserFullName(selectedUser)} />}
        </PageContainer>
    )
}

export default DirectorsPublicInfoPage
