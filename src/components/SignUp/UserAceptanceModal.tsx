import { Button, Modal } from 'react-bootstrap'
import styled from 'styled-components'

import { FormConditionsModalProps, UserAceptanceModalOption } from './SignUpFormTypes'
import {
    CesionDatosContainer,
    CompromisoConfidencialidadContainer,
    RelativoSociosTextContainer,
    CesionDatosModalTittle,
    ComrpomisoConfidencialidadModalTittle,
    RelativoSociosModalTittle
} from './UserAceptanceTextStyle'

const ResponsiveModal = styled(Modal)`
    .modal-dialog {
        max-width: 700px;
        margin: 1.75rem auto;
    }

    .modal-content {
        max-height: calc(100vh - 3.5rem);
    }

    .modal-body {
        overflow-y: auto;
        overflow-wrap: anywhere;
        padding: 1.25rem;
    }

    .modal-title {
        overflow-wrap: anywhere;
    }

    @media (max-width: 576px) {
        .modal-dialog {
            margin: 0.5rem;
        }

        .modal-content {
            max-height: calc(100vh - 1rem);
        }

        .modal-body {
            padding: 1rem;
        }
    }
`

const UserAceptanceModal = ({ show, onClose, userAceptanceOption }: FormConditionsModalProps): React.JSX.Element => {
    const renderModalContent = () => {
        switch (userAceptanceOption) {
            case UserAceptanceModalOption.CesionDatos:
                return <CesionDatosContainer />

            case UserAceptanceModalOption.CompromisoConfidencialidad:
                return <CompromisoConfidencialidadContainer />

            case UserAceptanceModalOption.NormasSocios:
                return <RelativoSociosTextContainer />

            default:
                return null
        }
    }

    const renderModalTitle = () => {
        switch (userAceptanceOption) {
            case UserAceptanceModalOption.CesionDatos:
                return <CesionDatosModalTittle />

            case UserAceptanceModalOption.CompromisoConfidencialidad:
                return <ComrpomisoConfidencialidadModalTittle />

            case UserAceptanceModalOption.NormasSocios:
                return <RelativoSociosModalTittle />

            default:
                return null
        }
    }

    return (
        <ResponsiveModal show={show} onHide={onClose} centered scrollable aria-labelledby="user-acceptance-modal-title">
            <Modal.Header closeButton>
                <Modal.Title id="user-acceptance-modal-title">{renderModalTitle()}</Modal.Title>
            </Modal.Header>

            <Modal.Body>{renderModalContent()}</Modal.Body>

            <Modal.Footer>
                <Button type="button" variant="secondary" onClick={onClose}>
                    Cerrar
                </Button>
            </Modal.Footer>
        </ResponsiveModal>
    )
}

export default UserAceptanceModal
