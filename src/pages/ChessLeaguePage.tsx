import { useState } from 'react'
import axios from 'axios'
import styled from 'styled-components'
import { Accordion, Button, ListGroup } from 'react-bootstrap'
import { FaPlus, FaTrash, FaUserPlus } from 'react-icons/fa'
import { ImCross } from 'react-icons/im'
import { IoMdHeart, IoMdHeartEmpty } from 'react-icons/io'

import AddMemberTeamModal from 'components/ChessLeague/AddMemberTeamModal'
import CreateTeamModal from 'components/ChessLeague/CreateTeamModal'
import { useTeams } from 'components/ChessLeague/Hooks/useTeams'
import RemoveMemberFromTeamModal from 'components/ChessLeague/RemoveMemberFromTeamModal'
import RemoveTeamModal from 'components/ChessLeague/RemoveTeamModal'
import type { TeamWithMembers, TeamMember } from 'components/ChessLeague/types'
import UserTeamPreferencesTable from 'components/ChessLeague/UserTeamPreferencesTable'

import { useAppDispatch, useAppSelector } from 'store/hooks'
import { UserRole } from 'store/types/userTypes'
import { setPreferredTeamName } from 'store/slices/user'

import { USER_TEAM_PREFERENCES } from 'resources/server_urls'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { NotificationType } from 'components/Common/hooks/useNotification'
import { FederateState } from 'components/UserProfiles/ChessProfileFederate/Hooks/getFederateState'

interface SetPreferredTeamResponse {
    dni: string
    email: string
    name: string
    firstSurname: string
    secondSurname: string
    gender: string
    birthDate: string
    assignedTeam: string | null
    preferredTeam: string | null
}

const PageContainer = styled.div`
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 24px 16px;

    @media (max-width: 576px) {
        padding: 16px 10px;
    }
`

const PageHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;

    h1 {
        font-size: 1.8rem;
        font-weight: 700;
        margin: 0;
    }

    @media (max-width: 576px) {
        align-items: flex-start;
        flex-direction: column;

        h1 {
            font-size: 1.45rem;
        }
    }
`

const TeamAccordion = styled(Accordion)`
    display: flex;
    flex-direction: column;
    gap: 12px;

    .accordion-item {
        border: 1px solid #dee2e6;
        border-radius: 10px;
        overflow: hidden;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.04);
    }

    .accordion-button {
        padding: 18px 20px;
        background-color: #fff;
        box-shadow: none;
        gap: 12px;

        &:not(.collapsed) {
            background-color: #f0f5fb;
            color: #212529;
        }

        &:focus {
            box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.15);
        }

        @media (max-width: 576px) {
            padding: 14px 12px;
        }
    }

    .accordion-body {
        padding: 20px;

        @media (max-width: 576px) {
            padding: 14px 12px;
        }
    }
`

const TeamHeaderContent = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
`

const TeamName = styled.span`
    font-weight: 700;
    font-size: 1rem;
    overflow-wrap: anywhere;
`

const TeamCategory = styled.span`
    color: #6c757d;
    font-size: 0.85rem;
    font-weight: 400;
`

const TeamDescription = styled.div`
    margin-bottom: 18px;

    h3 {
        font-size: 0.95rem;
        font-weight: 700;
        margin-bottom: 6px;
    }

    p {
        color: #495057;
        margin: 0;
        overflow-wrap: anywhere;
    }
`

const TeamActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 20px;

    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
    }

    @media (max-width: 576px) {
        button {
            flex: 1 1 auto;
            font-size: 0.85rem;
            padding: 8px 10px;
        }
    }
`

const MembersSection = styled.div`
    margin-top: 16px;

    h3 {
        font-size: 1rem;
        font-weight: 700;
        margin-bottom: 10px;
    }
`

const MemberItem = styled(ListGroup.Item)`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 10px;

    @media (max-width: 576px) {
        align-items: flex-start;
        padding: 12px 8px;
    }
`

const MemberInformation = styled.div`
    display: flex;
    flex-direction: column;
    min-width: 0;
    gap: 3px;

    strong {
        font-size: 0.9rem;
        overflow-wrap: anywhere;
    }

    span {
        font-size: 0.85rem;
        color: #6c757d;
        overflow-wrap: anywhere;
        word-break: break-word;
    }
`

const RemoveMemberButton = styled(Button)`
    flex-shrink: 0;
`

const EmptyMembers = styled.p`
    color: #6c757d;
    font-size: 0.9rem;
    margin: 0;
`

const SectionDivider = styled.hr`
    margin: 32px 0 24px;
`

const ChessLeaguePage = () => {
    const [createTeamModal, setCreateTeamModal] = useState(false)
    const [addMemberModal, setAddMemberModal] = useState(false)
    const [removeTeamModal, setRemoveTeamModal] = useState(false)
    const [removeMemberFromTeamModal, setRemoveMemberFromTeamModal] = useState(false)

    const [selectedTeam, setSelectedTeam] = useState<TeamWithMembers | null>(null)
    const [selectedMemberForRemove, setSelectedMemberForRemove] = useState<TeamMember | null>(null)

    // Permite solicitar una recarga de la tabla de usuarios.
    const [usersRefreshTrigger, setUsersRefreshTrigger] = useState(0)

    const { teams, addTeam, removeTeam, addMemberToTeam, removeMemberFromTeam } = useTeams()

    const userProfile = useAppSelector((state) => state.users.userProfile)
    const jwt = useAppSelector((state) => state.users.jwt)
    const dispatch = useAppDispatch()

    const { showNotification } = useNotificationContext()

    const isAdmin = [UserRole.PRESIDENTE, UserRole.ADMIN, UserRole.SECRETARIO].some((role) => userProfile.userRoles.includes(role))

    const isAuthorized = userProfile.federateState === FederateState.FEDERATE || isAdmin

    // Añadir integrante y actualizar la tabla únicamente si la operación tiene éxito.
    const handleAddMemberToTeam = async (userEmail: string, teamName: string): Promise<void> => {
        await addMemberToTeam(userEmail, teamName)

        setUsersRefreshTrigger((previous) => previous + 1)
    }

    // Establecer equipo preferido y actualizar la tabla cuando el backend confirme el cambio.
    const handleSetPreferredTeam = (team: TeamWithMembers): void => {
        void axios
            .patch<SetPreferredTeamResponse>(
                `${USER_TEAM_PREFERENCES}/${encodeURIComponent(team.name)}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${jwt}`
                    }
                }
            )
            .then((response) => {
                dispatch(setPreferredTeamName(response.data.preferredTeam))

                setUsersRefreshTrigger((previous) => previous + 1)
            })
            .catch((error: unknown) => {
                if (axios.isAxiosError(error)) {
                    const errorMessage = error.message || 'Error desconocido en la petición'

                    showNotification(`Error al establecer el equipo preferido: ${errorMessage}`, NotificationType.Error)
                } else {
                    showNotification('Error inesperado al establecer el equipo preferido', NotificationType.Error)
                }
            })
    }

    if (!isAuthorized) {
        return (
            <PageContainer>
                <p>Debes estar federado para unirte a equipos de liga.</p>
            </PageContainer>
        )
    }

    return (
        <PageContainer>
            {createTeamModal && (
                <CreateTeamModal
                    show={createTeamModal}
                    onHide={() => {
                        setCreateTeamModal(false)
                    }}
                    addTeam={addTeam}
                />
            )}

            {removeTeamModal && selectedTeam && (
                <RemoveTeamModal
                    show={removeTeamModal}
                    onHide={() => {
                        setRemoveTeamModal(false)
                    }}
                    selectedTeam={selectedTeam}
                    removeTeam={removeTeam}
                />
            )}

            <PageHeader>
                <h1>Equipos liga gallega CXN</h1>

                {isAdmin && (
                    <Button
                        variant="primary"
                        onClick={() => {
                            setCreateTeamModal(true)
                        }}
                    >
                        <FaPlus />
                        Crear equipo
                    </Button>
                )}
            </PageHeader>

            <TeamAccordion>
                {teams.map((team) => {
                    const isPreferred = userProfile.preferredTeamName === team.name

                    return (
                        <Accordion.Item key={team.name} eventKey={team.name}>
                            <Accordion.Header>
                                <TeamHeaderContent>
                                    <TeamName>{team.name}</TeamName>
                                    <TeamCategory>{team.category}</TeamCategory>
                                </TeamHeaderContent>
                            </Accordion.Header>

                            <Accordion.Body>
                                <TeamDescription>
                                    <h3>Descripción</h3>
                                    <p>{team.description || 'Sin descripción disponible.'}</p>
                                </TeamDescription>

                                <TeamActions>
                                    {isAdmin && (
                                        <>
                                            <Button
                                                variant="primary"
                                                onClick={() => {
                                                    setSelectedTeam(team)
                                                    setAddMemberModal(true)
                                                }}
                                            >
                                                <FaUserPlus />
                                                Añadir integrante
                                            </Button>

                                            <Button
                                                variant="outline-danger"
                                                onClick={() => {
                                                    setSelectedTeam(team)
                                                    setRemoveTeamModal(true)
                                                }}
                                            >
                                                <FaTrash />
                                                Eliminar equipo
                                            </Button>
                                        </>
                                    )}

                                    <Button
                                        variant={isPreferred ? 'danger' : 'outline-danger'}
                                        onClick={() => {
                                            handleSetPreferredTeam(team)
                                        }}
                                        aria-pressed={isPreferred}
                                    >
                                        {isPreferred ? <IoMdHeart /> : <IoMdHeartEmpty />}
                                        {isPreferred ? 'Equipo preferido' : 'Elegir preferido'}
                                    </Button>
                                </TeamActions>

                                <MembersSection>
                                    <h3>Integrantes ({team.members.length})</h3>

                                    {team.members.length > 0 ? (
                                        <ListGroup numbered variant="flush">
                                            {team.members.map((member) => (
                                                <MemberItem key={member.dni}>
                                                    <MemberInformation>
                                                        <strong>
                                                            {member.name} {member.firstSurname} {member.secondSurname}
                                                        </strong>

                                                        <span>{member.email}</span>
                                                    </MemberInformation>

                                                    {isAdmin && (
                                                        <RemoveMemberButton
                                                            variant="outline-danger"
                                                            size="sm"
                                                            onClick={() => {
                                                                setSelectedTeam(team)
                                                                setSelectedMemberForRemove(member)
                                                                setRemoveMemberFromTeamModal(true)
                                                            }}
                                                            aria-label={`Eliminar a ${member.name} del equipo`}
                                                            title="Eliminar integrante"
                                                        >
                                                            <ImCross />
                                                        </RemoveMemberButton>
                                                    )}
                                                </MemberItem>
                                            ))}
                                        </ListGroup>
                                    ) : (
                                        <EmptyMembers>Este equipo todavía no tiene integrantes.</EmptyMembers>
                                    )}
                                </MembersSection>
                            </Accordion.Body>
                        </Accordion.Item>
                    )
                })}
            </TeamAccordion>

            <AddMemberTeamModal
                show={addMemberModal}
                onHide={() => {
                    setAddMemberModal(false)
                }}
                team={selectedTeam}
                addMemberToTeam={handleAddMemberToTeam}
            />

            <RemoveMemberFromTeamModal
                show={removeMemberFromTeamModal}
                onHide={() => {
                    setRemoveMemberFromTeamModal(false)
                }}
                team={selectedTeam}
                removeMemberFromTeam={removeMemberFromTeam}
                memberEmail={selectedMemberForRemove?.email ?? ''}
            />

            {isAdmin && (
                <>
                    <SectionDivider />
                    <UserTeamPreferencesTable refreshTrigger={usersRefreshTrigger} />
                </>
            )}
        </PageContainer>
    )
}

export default ChessLeaguePage
