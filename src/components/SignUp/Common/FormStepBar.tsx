import React from 'react'
import { Container, ProgressBar } from 'react-bootstrap'
import { FormSteps } from '../SignUpFormTypes'
import { ProgressBarIconsContainer } from '../SignUpFormStyles'
import { Bs1Circle, Bs1CircleFill, Bs2Circle, Bs2CircleFill, Bs3Circle, Bs3CircleFill, Bs4Circle, Bs4CircleFill } from 'react-icons/bs'

const FormStepBar: React.FC<{ step: FormSteps }> = ({ step }) => {
    const stepProgress = {
        [FormSteps.FirstStep]: 10,
        [FormSteps.SecondStep]: 33,
        [FormSteps.ThirdStep]: 66,
        [FormSteps.FourthStep]: 90
    }

    const iconStyles = { width: '30px', height: '30px' }

    const icons = [
        { step: FormSteps.FirstStep, regular: <Bs1Circle style={iconStyles} />, filled: <Bs1CircleFill style={iconStyles} /> },
        { step: FormSteps.SecondStep, regular: <Bs2Circle style={iconStyles} />, filled: <Bs2CircleFill style={iconStyles} /> },
        { step: FormSteps.ThirdStep, regular: <Bs3Circle style={iconStyles} />, filled: <Bs3CircleFill style={iconStyles} /> },
        { step: FormSteps.FourthStep, regular: <Bs4Circle style={iconStyles} />, filled: <Bs4CircleFill style={iconStyles} /> }
    ]

    return (
        <Container>
            <ProgressBarIconsContainer>
                {icons.map((icon) => (
                    <React.Fragment key={icon.step}>{step === icon.step ? icon.filled : icon.regular}</React.Fragment>
                ))}
            </ProgressBarIconsContainer>
            <ProgressBar
                now={stepProgress[step]}
                min={0}
                max={100}
                role="progress"
                aria-label={`Progreso paso ${step.toString()} de 4`}
                aria-labelledby={`Progreso paso ${step.toString()} de 4`}
                visuallyHidden={false}
                striped
                animated
                tabIndex={0}
            />
        </Container>
    )
}

export default FormStepBar
