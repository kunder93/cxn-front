import { useEffect } from 'react'
import type { FC } from 'react'
import { Table, Spinner, Alert } from 'react-bootstrap'

import { useGetAllUsers } from './Hooks/useGetAllUsers'
import { FederateState } from 'components/UserProfiles/ChessProfileFederate/Hooks/getFederateState'

interface UserTeamPreferencesTableProps {
    refreshTrigger: number
}

const UserTeamPreferencesTable: FC<UserTeamPreferencesTableProps> = ({ refreshTrigger }) => {
    const { users, loadedUsers, loadingUsers, loadUsersError, refreshUsers } = useGetAllUsers()

    useEffect(() => {
        if (refreshTrigger > 0) {
            void refreshUsers()
        }
    }, [refreshTrigger, refreshUsers])

    if (!loadedUsers || loadingUsers) {
        return (
            <div className="text-center my-3">
                <Spinner animation="border" aria-hidden="true" />
                <output className="d-block mt-2">Cargando usuarios...</output>
            </div>
        )
    }

    if (loadUsersError) {
        return (
            <Alert variant="danger" className="my-3">
                Error al cargar los usuarios.
            </Alert>
        )
    }

    const federatedUsers = users.filter((user) => user.federateState === FederateState.FEDERATE)

    return (
        <div>
            <h2>Socios y equipos preferidos / asignados</h2>

            <Table striped bordered hover responsive>
                <thead>
                    <tr>
                        <th>Nombre completo</th>
                        <th>Email</th>
                        <th>DNI</th>
                        <th>Equipo asignado</th>
                        <th>Equipo preferido</th>
                    </tr>
                </thead>

                <tbody>
                    {federatedUsers.length > 0 ? (
                        federatedUsers.map((user) => (
                            <tr key={user.dni}>
                                <td>{`${user.name} ${user.firstSurname} ${user.secondSurname}`}</td>
                                <td>{user.email}</td>
                                <td>{user.dni}</td>
                                <td>{user.assignedTeamName ?? '-'}</td>
                                <td>{user.preferredTeamName ?? '-'}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={5} className="text-center">
                                No hay usuarios federados disponibles
                            </td>
                        </tr>
                    )}
                </tbody>
            </Table>
        </div>
    )
}

export default UserTeamPreferencesTable
