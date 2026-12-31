import { useState } from 'react'
import { Modal } from 'react-bootstrap'

import RecoverPasswordForm from './RecoverPasswordForm'
import SetNewPasswordForm from './SetNewPasswordForm'

interface RecoverPasswordModalProps {
    show: boolean
    handleClose: () => void
}

enum ModalStep {
    GET_TOKEN,
    SET_NEW_PASSWORD
}

const MODAL_TITLES: Record<ModalStep, string> = {
    [ModalStep.GET_TOKEN]: 'Solicitar código',
    [ModalStep.SET_NEW_PASSWORD]: 'Restablecer contraseña'
}

const RecoverPasswordModal = ({ show, handleClose }: RecoverPasswordModalProps): React.JSX.Element => {
    const [step, setStep] = useState<ModalStep>(ModalStep.GET_TOKEN)

    const handleCloseModal = (): void => {
        setStep(ModalStep.GET_TOKEN)
        handleClose()
    }

    const goToSetNewPassword = (): void => {
        setStep(ModalStep.SET_NEW_PASSWORD)
    }

    const goToGetToken = (): void => {
        setStep(ModalStep.GET_TOKEN)
    }

    return (
        <Modal show={show} onHide={handleCloseModal} centered>
            <Modal.Header closeButton>
                <Modal.Title>{MODAL_TITLES[step]}</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {step === ModalStep.GET_TOKEN ? (
                    <RecoverPasswordForm onClose={handleCloseModal} goToSetNewPassword={goToSetNewPassword} />
                ) : (
                    <SetNewPasswordForm onClose={handleCloseModal} goToGetToken={goToGetToken} />
                )}
            </Modal.Body>
        </Modal>
    )
}

export default RecoverPasswordModal
