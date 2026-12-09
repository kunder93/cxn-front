import { Button, Modal, ModalProps } from 'react-bootstrap'
import { TeamWithMembers } from './types'
import { NotificationType } from 'components/Common/hooks/useNotification'
import { useNotificationContext } from 'components/Common/NotificationContext'
import styled from 'styled-components'
import { useState } from 'react'

interface RemoveMemberFromTeamModalProps extends ModalProps {
    team: TeamWithMembers | null
    removeMemberFromTeam: (userEmail: string, teamName: string) => Promise<void>
    memberEmail: string
}

const ModalBody = styled(Modal.Body)`
    display: flex;
    flex-wrap: nowrap;
    flex-direction: column;
    gap: 0.5em;
    button {
        width: 100%;
    }
`

const RemoveMemberFromTeamModal: React.FC<RemoveMemberFromTeamModalProps> = ({ team, removeMemberFromTeam, memberEmail, ...modalProps }) => {
    const { showNotification } = useNotificationContext()

    const [isLoading, setIsLoading] = useState(false)

    // Si no hay equipo seleccionado, retorna null y no renderiza nada
    if (!team) {
        return null
    }

    return (
        <Modal {...modalProps}>
            <Modal.Header closeButton>
                <Modal.Title>
                    Eliminar miembro con email: {memberEmail} del equipo: {team.name}
                </Modal.Title>
            </Modal.Header>
            <ModalBody>
                <Button
                    variant="danger"
                    onClick={() => {
                        setIsLoading(true)
                        removeMemberFromTeam(memberEmail, team.name)
                            .then(() => {
                                showNotification('Eliminado correctamente.', NotificationType.Success)
                                modalProps.onHide?.()
                            })
                            .catch(() => {
                                showNotification('Error eliminando el integrante del equipo.', NotificationType.Error)
                            })
                            .finally(() => {
                                setIsLoading(false)
                            })
                    }}
                >
                    Eliminar
                </Button>
                <Button variant="secondary" onClick={modalProps.onHide} hidden={isLoading}>
                    Cancelar
                </Button>
            </ModalBody>
        </Modal>
    )
}
export default RemoveMemberFromTeamModal
