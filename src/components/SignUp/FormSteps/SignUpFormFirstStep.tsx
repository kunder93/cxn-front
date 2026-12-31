import { FormikProps } from 'formik'
import { Button, Col } from 'react-bootstrap'

import { SignUpFormValues, SignUpFormStepProps } from '../SignUpFormTypes'
import FormField from '../Common/FormField'
import { ButtonRow } from '../../SignUpSingInCommonStyles'
import { ResponsiveMainContainer } from './Styles/FormStepsCommonStyles'

/**
 * Checks if the Next button should be disabled based on the first step fields.
 */
const isFirstStepNextButtonDisabled = (formikProps: FormikProps<SignUpFormValues>): boolean => {
    const { values, errors } = formikProps

    const hasEmptyRequiredFields = !values.email.trim() || !values.password || !values.confirmPassword

    const hasValidationErrors = Boolean(errors.email || errors.password || errors.confirmPassword)

    return hasEmptyRequiredFields || hasValidationErrors
}

/**
 * First step of the sign-up form.
 */
const SignUpFormFirstStep = ({ formikProps, nextStepFunction }: SignUpFormStepProps): React.JSX.Element => {
    return (
        <ResponsiveMainContainer>
            <FormField id="email" name="email" type="email" label="Correo electrónico:" placeholder="Email" autoComplete="email" formikProps={formikProps} />

            <FormField
                id="password"
                name="password"
                type="password"
                label="Contraseña:"
                placeholder="Contraseña"
                autoComplete="new-password"
                formikProps={formikProps}
            />

            <FormField
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                label="Confirma la contraseña:"
                placeholder="Repite la contraseña"
                autoComplete="new-password"
                formikProps={formikProps}
            />

            <ButtonRow>
                <Col xs="auto">
                    <Button type="button" variant="primary" size="lg" onClick={nextStepFunction} disabled={isFirstStepNextButtonDisabled(formikProps)}>
                        Siguiente
                    </Button>
                </Col>
            </ButtonRow>
        </ResponsiveMainContainer>
    )
}

export default SignUpFormFirstStep
