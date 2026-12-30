import { useEffect, useState } from 'react'
import axios from 'axios'
import { Alert, Button, Container, Spinner, Table } from 'react-bootstrap'
import styled from 'styled-components'

import { GET_ALL_USERS_URL } from 'resources/server_urls'
import { UserProfile, UserRole } from 'store/types/userTypes'
import { useAppSelector } from 'store/hooks'
import BoardMemberFormModal from 'components/MyProfile/BoardMember/BoardMemberFormModal'

const PageContainer = styled(Container)`
    padding-top: 2rem;
    padding-bottom: 2rem;
`

const PageTitle = styled.h2`
    margin-bottom: 1.5rem;
    font-weight: bold;
`

const StyledTable = styled(Table)`
    vertical-align: middle;

    th {
        background-color: #e9e9e9;
    }
`

const BOARD_ROLES: UserRole[] = [UserRole.PRESIDENTE, UserRole.SECRETARIO, UserRole.TESORERO, UserRole.VOCAL]

/**
 * Comprueba que un objeto contiene los campos básicos
 * necesarios para identificar y mostrar un usuario.
 */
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
const getUserFullName = (user: UserProfile): string => `${user.name} ${user.firstSurname} ${user.secondSurname ?? ''}`.trim()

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

    useEffect(() => {
        const controller = new AbortController()

        const getUsers = async (): Promise<void> => {
            if (!userJwt) {
                setError('No se ha podido identificar la sesión del usuario.')
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                setError(null)

                const response = await axios.get<unknown>(GET_ALL_USERS_URL, {
                    signal: controller.signal,
                    headers: {
                        Authorization: `Bearer ${userJwt}`
                    }
                })

                if (controller.signal.aborted) {
                    return
                }

                const retrievedUsers = extractUsers(response.data)

                if (retrievedUsers === null) {
                    console.error('Formato inesperado en GET_ALL_USERS:', response.data)

                    setUsers([])
                    setError('La respuesta del servidor no tiene el formato esperado para el listado de usuarios.')
                    return
                }

                setUsers(retrievedUsers)
            } catch (exception) {
                if (controller.signal.aborted || axios.isCancel(exception)) {
                    return
                }

                console.error('Error retrieving users:', exception)

                setError('No ha sido posible recuperar el listado de usuarios.')
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void getUsers()

        return () => {
            controller.abort()
        }
    }, [userJwt])

    const handleOpenModal = (user: UserProfile): void => {
        setSelectedUser(user)
    }

    const handleCloseModal = (): void => {
        setSelectedUser(null)
    }

    return (
        <PageContainer fluid>
            <PageTitle>Información pública de la junta directiva</PageTitle>

            <p>
                Desde esta sección puedes consultar los usuarios registrados en la aplicación y gestionar la información pública de los miembros de la junta
                directiva.
            </p>

            {loading ? (
                <div className="d-flex justify-content-center py-5">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Cargando usuarios...</span>
                    </Spinner>
                </div>
            ) : error ? (
                <Alert variant="danger">{error}</Alert>
            ) : users.length === 0 ? (
                <Alert variant="info">No se han encontrado usuarios registrados.</Alert>
            ) : (
                <StyledTable responsive bordered hover>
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
                                    <td>{getUserFullName(user)}</td>

                                    <td>{user.email}</td>

                                    <td>{boardRoles.length > 0 ? boardRoles.map(getRoleLabel).join(', ') : 'Sin cargo directivo'}</td>

                                    <td className="text-center">
                                        {boardRoles.length > 0 && (
                                            <Button
                                                variant="outline-primary"
                                                size="sm"
                                                onClick={() => {
                                                    handleOpenModal(user)
                                                }}
                                            >
                                                Gestionar información pública
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </StyledTable>
            )}

            {selectedUser && (
                <BoardMemberFormModal show={true} onHide={handleCloseModal} userFullName={getUserFullName(selectedUser)} userDni={selectedUser.dni} />
            )}
        </PageContainer>
    )
}

export default DirectorsPublicInfoPage
