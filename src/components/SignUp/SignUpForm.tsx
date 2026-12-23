import { Formik, Form, FormikProps } from 'formik'
import { Accordion } from 'react-bootstrap'
import styled from 'styled-components'
import { SignUpFormValidationSchema } from '../../pages/validation/FormValidationSchemas'
import SignUpFormFirstStep from './FormSteps/SignUpFormFirstStep'
import SignUpFormSecondStep from './FormSteps/SignUpFormSecondStep'
import SignUpFormThirdStep from './FormSteps/SignUpFormThirdStep'
import SignUpFormFourthStep from './FormSteps/SignUpFormFourthStep'
import FormStepBar from './Common/FormStepBar'
import { FormSteps, SignUpFormValues } from './SignUpFormTypes'
import useFormSubmit from './CustomHooks/useFormSubmit'
import useFormSteps from './CustomHooks/useFormSteps'
import { FormStyledContainer } from '../../components/SignUpSingInCommonStyles'

const StyledFormWrapper = styled(FormStyledContainer)`
    width: 100%;
    max-width: 820px;
    margin: 0 auto;
    padding: 1rem;
    box-sizing: border-box;

    h1 {
        font-size: clamp(1.5rem, 4vw, 2.1rem);
        text-align: center;
        margin-bottom: 1rem;
    }

    form {
        width: 100%;
        min-width: 0;
    }

    @media (max-width: 576px) {
        padding: 0.75rem;
    }
`

const StyledAccordion = styled(Accordion)`
    margin-bottom: 1.25rem;
    width: 100%;

    .accordion-button {
        padding: 0.75rem 1rem;
        font-size: 1rem;
        font-weight: 600;
        gap: 0.5rem;
    }

    .accordion-body {
        padding: 0.85rem 1rem;
        font-size: 0.95rem;
        line-height: 1.5;

        p:last-child {
            margin-bottom: 0;
        }
    }
`

const MEMBERSHIP_NOTES: readonly string[] = [
    // Ajusta aquí las cuotas y condiciones vigentes de la temporada actual
    'Cuota general de socio: 40 €/año (mayores de 18 años).',
    'Cuota juvenil: 20 €/año (menores de 18 años).',
    'Dependientes económicamente de un socio de número: 0 €.',
    'Puedes fraccionar el pago de forma mensual.',
    'Ficha federativa (para jugar competiciones oficiales y sumar ELO autonómico/nacional): 15 € a partir de 14 años y 0 € para menores de 14.'
]

const initialValues: SignUpFormValues = {
    email: '',
    name: '',
    dni: '',
    password: '',
    confirmPassword: '',
    firstSurname: '',
    secondSurname: '',
    gender: '',
    birthDate: new Date(),
    isDependentFamilyMember: false,
    dependentSponsorFullName: '',
    postalCode: '',
    apartmentNumber: '',
    building: '',
    street: '',
    city: '',
    countryNumericCode: 0,
    countrySubdivisionName: '',
    membersTerms: false,
    privacyTerms: false,
    confidencialityTerms: false
}

const SignUpForm = (): React.JSX.Element => {
    const { step, nextStep, previousStep } = useFormSteps(FormSteps.FirstStep)
    const handleSubmit = useFormSubmit()

    const renderStepComponent = (formikProps: FormikProps<SignUpFormValues>): React.JSX.Element | null => {
        switch (step) {
            case FormSteps.FirstStep:
                return <SignUpFormFirstStep formikProps={formikProps} nextStepFunction={nextStep} previousStepFunction={() => undefined} />
            case FormSteps.SecondStep:
                return <SignUpFormSecondStep formikProps={formikProps} previousStepFunction={previousStep} nextStepFunction={nextStep} />
            case FormSteps.ThirdStep:
                return <SignUpFormThirdStep formikProps={formikProps} previousStepFunction={previousStep} nextStepFunction={nextStep} />
            case FormSteps.FourthStep:
                return <SignUpFormFourthStep formikProps={formikProps} previousStepFunction={previousStep} nextStepFunction={nextStep} />
            default:
                return null
        }
    }

    return (
        <StyledFormWrapper>
            <h1>¡Solicita ser socio!</h1>
            <StyledAccordion>
                <Accordion.Item eventKey="0">
                    <Accordion.Header>Información de cuotas y ficha federativa</Accordion.Header>
                    <Accordion.Body>
                        {MEMBERSHIP_NOTES.map((note) => (
                            <p key={note}>{note}</p>
                        ))}
                    </Accordion.Body>
                </Accordion.Item>
            </StyledAccordion>
            <Formik
                initialValues={initialValues}
                onSubmit={handleSubmit}
                validationSchema={SignUpFormValidationSchema}
                validateOnChange
                validateOnMount
                validateOnBlur
            >
                {(formikProps) => (
                    <Form>
                        <FormStepBar step={step} />
                        {renderStepComponent(formikProps)}
                    </Form>
                )}
            </Formik>
        </StyledFormWrapper>
    )
}

export default SignUpForm
