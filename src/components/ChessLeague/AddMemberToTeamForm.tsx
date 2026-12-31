import { useState } from 'react'
import type { FC } from 'react'
import { Formik, Form } from 'formik'
import { Form as BootstrapForm, Button, Col, ListGroup, Spinner } from 'react-bootstrap'
import * as Yup from 'yup'

import { useGetAllUsers } from './Hooks/useGetAllUsers'
import { useNotificationContext } from 'components/Common/NotificationContext'
import type { TeamMember } from './types'
import { NotificationType } from 'components/Common/hooks/useNotification'
import { FederateState } from 'components/UserProfiles/ChessProfileFederate/Hooks/getFederateState'

interface MemberToTeamRequest {
    teamName: string
    userEmail: string
}

interface AddMemberToTeamFormProps {
    teamName: string
    members: TeamMember[]
    addMemberToTeam: (userEmail: string, teamName: string) => Promise<void>
}

const AddMemberToTeamValidationSchema = Yup.object().shape({
    teamName: Yup.string().required('El nombre del equipo es obligatorio'),
    userEmail: Yup.string().email('El email debe ser válido').required('Debes seleccionar un usuario')
})

const AddMemberToTeamForm: FC<AddMemberToTeamFormProps> = (props) => {
    const { showNotification } = useNotificationContext()
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>(props.members)

    const { users, loadedUsers, loadUsersError } = useGetAllUsers()

    const initialValues: MemberToTeamRequest = {
        teamName: props.teamName,
        userEmail: ''
    }

    const availableUsers = loadedUsers
        ? users.filter(
              (user) =>
                  user.assignedTeamName == null && user.federateState === FederateState.FEDERATE && !teamMembers.some((member) => member.email === user.email)
          )
        : []

    const handleSubmit = async (
        values: MemberToTeamRequest,
        actions: {
            setSubmitting: (isSubmitting: boolean) => void
            resetForm: () => void
        }
    ): Promise<void> => {
        try {
            await props.addMemberToTeam(values.userEmail, values.teamName)

            const addedUser = users.find((user) => user.email === values.userEmail)

            if (addedUser) {
                setTeamMembers((previousMembers) => [...previousMembers, addedUser])
            }

            showNotification('Miembro añadido al equipo.', NotificationType.Success)

            actions.resetForm()
        } catch {
            showNotification('Error al añadir miembro al equipo.', NotificationType.Error)
        } finally {
            actions.setSubmitting(false)
        }
    }

    return (
        <Formik validationSchema={AddMemberToTeamValidationSchema} initialValues={initialValues} onSubmit={handleSubmit}>
            {(formik) => (
                <Form>
                    <BootstrapForm.Group as={Col} md="6" className="mb-3" controlId="userEmail">
                        <BootstrapForm.Label>Seleccione usuario a añadir:</BootstrapForm.Label>

                        <BootstrapForm.Select
                            name="userEmail"
                            value={formik.values.userEmail}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            isInvalid={formik.touched.userEmail && !!formik.errors.userEmail}
                            disabled={!loadedUsers || loadUsersError || formik.isSubmitting}
                        >
                            {loadUsersError ? (
                                <option value="" disabled>
                                    Error al cargar usuarios
                                </option>
                            ) : !loadedUsers ? (
                                <option value="" disabled>
                                    Cargando usuarios...
                                </option>
                            ) : (
                                <option value="">Seleccionar usuario</option>
                            )}

                            {availableUsers.map((user) => (
                                <option key={user.email} value={user.email}>
                                    {`${user.name} ${user.firstSurname} ${user.secondSurname}`}
                                </option>
                            ))}
                        </BootstrapForm.Select>

                        <BootstrapForm.Control.Feedback type="invalid">{formik.errors.userEmail}</BootstrapForm.Control.Feedback>
                    </BootstrapForm.Group>

                    <Button type="submit" variant="primary" disabled={!formik.dirty || !formik.isValid || formik.isSubmitting}>
                        {formik.isSubmitting ? (
                            <>
                                <Spinner as="span" animation="border" size="sm" aria-hidden="true" />
                                <output className="ms-2">Añadiendo...</output>
                            </>
                        ) : (
                            'Añadir'
                        )}
                    </Button>

                    {teamMembers.length > 0 && <h5 className="mt-3">Participantes del equipo:</h5>}

                    <ListGroup numbered className="mt-3">
                        {teamMembers.length > 0 ? (
                            teamMembers.map((member) => (
                                <ListGroup.Item key={member.email}>{`${member.name} ${member.firstSurname} ${member.secondSurname}`}</ListGroup.Item>
                            ))
                        ) : (
                            <ListGroup.Item>No hay miembros en el equipo</ListGroup.Item>
                        )}
                    </ListGroup>
                </Form>
            )}
        </Formik>
    )
}

export default AddMemberToTeamForm
