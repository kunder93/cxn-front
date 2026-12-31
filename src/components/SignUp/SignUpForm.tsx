import { Formik, Form, FormikProps } from 'formik'
import { Accordion, Alert, Spinner } from 'react-bootstrap'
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
import useOrganizationFees from './CustomHooks/useOrganizationFees'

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

const INITIAL_VALUES: SignUpFormValues = {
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

const currencyFormatter = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
})

const SignUpForm = (): React.JSX.Element => {
    const { step, nextStep, previousStep } = useFormSteps(FormSteps.FirstStep)
    const handleSubmit = useFormSubmit()
    const { fees, isLoading, error } = useOrganizationFees()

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
                        {isLoading && (
                            <div className="d-flex align-items-center gap-2">
                                <Spinner animation="border" size="sm" />
                                <span>Cargando información de cuotas...</span>
                            </div>
                        )}

                        {!isLoading && error && (
                            <Alert variant="danger" className="mb-0">
                                {error}
                            </Alert>
                        )}

                        {!isLoading && fees && (
                            <>
                                <p>Cuota anual de socio: {currencyFormatter.format(fees.membershipFee)}.</p>

                                <p>Cuota anual de socio candidato (menores de 18 años): {currencyFormatter.format(fees.candidateMembershipFee)}.</p>
                                <p>Los familiares que dependan económicamente de un socio de número podrán hacerse socios sin coste de cuota anual (0 €).</p>

                                <p>
                                    La ficha federativa es gratuita para menores de 14 años. Para el resto, el coste es de{' '}
                                    {currencyFormatter.format(fees.federationFee)}.
                                </p>
                            </>
                        )}
                    </Accordion.Body>
                </Accordion.Item>
            </StyledAccordion>
            <Formik
                initialValues={INITIAL_VALUES}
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
