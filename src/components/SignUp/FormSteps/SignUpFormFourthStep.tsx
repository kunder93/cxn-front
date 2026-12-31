import { useState } from 'react'
import { Field } from 'formik'
import { Button, Col } from 'react-bootstrap'
import styled from 'styled-components'

import { ButtonRow } from '../../SignUpSingInCommonStyles'
import { SignUpFormStepProps, UserAceptanceModalOption } from '../SignUpFormTypes'
import UserAceptanceModal from '../UserAceptanceModal'
import { ResponsiveMainContainer } from './Styles/FormStepsCommonStyles'

const CheckBoxContainer = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
    min-width: 0;

    .checkbox-style {
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        margin: 0;
        cursor: pointer;
    }
    .checkbox-style:focus {
        outline: 0;
        border-color: #86b7fe;
        box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
    }

    .text-label {
        margin: 0;
        line-height: 1.5;
        cursor: pointer;
        overflow-wrap: anywhere;
    }
`

interface CheckBoxWithLabelProps {
    name: string
    label: string
}

const CheckBoxWithLabel = ({ name, label }: CheckBoxWithLabelProps): React.JSX.Element => (
    <CheckBoxContainer>
        <Field type="checkbox" id={name} name={name} className="checkbox-style" />
        <label htmlFor={name} className="text-label">
            {label}
        </label>
    </CheckBoxContainer>
)

interface ModalButtonRowProps {
    label: string
    modalOption: UserAceptanceModalOption
    onClick: (option: UserAceptanceModalOption) => void
}

const ModalButtonRow = ({ label, modalOption, onClick }: ModalButtonRowProps): React.JSX.Element => (
    <div className="mb-4">
        <Button
            type="button"
            variant="link"
            className="p-0 text-start"
            onClick={() => {
                onClick(modalOption)
            }}
        >
            {label}
        </Button>
    </div>
)

const SignUpFormFourthStep = ({ formikProps, previousStepFunction }: SignUpFormStepProps): React.JSX.Element => {
    const [selectedAceptanceOption, setSelectedAceptanceOption] = useState<UserAceptanceModalOption>(UserAceptanceModalOption.CesionDatos)
    const [userAceptanceModalOpen, setUserAceptanceModalOpen] = useState(false)

    const handleUserAceptanceModalClose = (): void => {
        setUserAceptanceModalOpen(false)
    }

    const handleModalOpen = (option: UserAceptanceModalOption): void => {
        setSelectedAceptanceOption(option)
        setUserAceptanceModalOpen(true)
    }

    const { dirty, isValid, isSubmitting } = formikProps

    return (
        <ResponsiveMainContainer>
            <CheckBoxWithLabel name="membersTerms" label="Normas del socio: He leído y acepto las condiciones." />

            <ModalButtonRow
                label="Ver las condiciones sobre normas de los socios."
                modalOption={UserAceptanceModalOption.NormasSocios}
                onClick={handleModalOpen}
            />

            <CheckBoxWithLabel name="privacyTerms" label="Protección de datos: He leído y acepto las condiciones." />

            <ModalButtonRow
                label="Ver las condiciones sobre protección de datos."
                modalOption={UserAceptanceModalOption.CesionDatos}
                onClick={handleModalOpen}
            />

            <CheckBoxWithLabel name="confidencialityTerms" label="Compromiso de confidencialidad: He leído y acepto las condiciones." />

            <ModalButtonRow
                label="Ver las condiciones sobre el compromiso de confidencialidad."
                modalOption={UserAceptanceModalOption.CompromisoConfidencialidad}
                onClick={handleModalOpen}
            />

            <ButtonRow>
                <Col>
                    <Button type="button" variant="primary" onClick={previousStepFunction} size="lg">
                        Atrás
                    </Button>
                </Col>

                <Col>
                    <Button type="submit" variant="success" disabled={!dirty || !isValid || isSubmitting} size="lg">
                        {isSubmitting ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                                Enviando...
                            </>
                        ) : (
                            'Registrarse'
                        )}
                    </Button>
                </Col>
            </ButtonRow>

            <UserAceptanceModal show={userAceptanceModalOpen} onClose={handleUserAceptanceModalClose} userAceptanceOption={selectedAceptanceOption} />
        </ResponsiveMainContainer>
    )
}

export default SignUpFormFourthStep
