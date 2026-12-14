import { ErrorMessage, Field, FormikProps } from 'formik'
import { Button, Col, Row } from 'react-bootstrap'
import BootstrapForm from 'react-bootstrap/Form'
import styled from 'styled-components'
import { SignUpFormValues } from '../SignUpFormTypes'
import FormField from '../Common/FormField'
import { ButtonRow } from '../../SignUpSingInCommonStyles'
import { ResponsiveMainContainer } from './Styles/FormStepsCommonStyles'

const FormRowFieldDateGender = styled(Row)`
    margin-bottom: 2em;
`

const DependentFamilyContainer = styled.div`
    margin-bottom: 2em;
    padding: 1em;
    background-color: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 8px;
`

/**
 * Checks if the Next button for the second step is disabled.
 * @param {FormikProps<SignUpFormValues>} formikProps - The Formik props containing the form state and errors.
 * @returns {boolean} True if the Next button should be disabled; otherwise, false.
 */
const isSecondStepNextButtonDisabled = (formikProps: FormikProps<SignUpFormValues>): boolean => {
    const { errors, values } = formikProps
    const isMissingSponsorName = values.isDependentFamilyMember && (Boolean(errors.dependentSponsorFullName) || !values.dependentSponsorFullName.trim())

    return Boolean(errors.dni ?? errors.name ?? errors.firstSurname ?? errors.secondSurname ?? errors.gender ?? errors.birthDate ?? isMissingSponsorName)
}
/**
 * Interface representing the props for the SignUpFormSecondStep component.
 * @interface SecondStepFormData
 * @property {() => void} nextStepFunction - Function to call when proceeding to the next step.
 * @property {() => void} previousStepFunction - Function to call when going back to the previous step.
 * @property {FormikProps<SignUpFormValues>} formikProps - Formik props to manage form state and validation.
 */
export interface SecondStepFormData {
    nextStepFunction: () => void
    previousStepFunction: () => void
    formikProps: FormikProps<SignUpFormValues>
}

/**
 * Second step of the sign-up form.
 * This component collects user details such as DNI, name, surnames, gender, and birth date.
 *
 * @param {SecondStepFormData} props - The props for the component.
 * @returns {React.JSX.Element} The rendered component.
 */
const SignUpFormSecondStep = ({ formikProps, nextStepFunction, previousStepFunction }: SecondStepFormData): React.JSX.Element => {
    const { values, setFieldValue, setFieldTouched } = formikProps

    const handleDependentCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        const checked = e.target.checked
        void setFieldValue('isDependentFamilyMember', checked)

        if (!checked) {
            void setFieldValue('dependentSponsorFullName', '')
            void setFieldTouched('dependentSponsorFullName', false)
        }
    }

    return (
        <ResponsiveMainContainer>
            <FormField id="dni" name="dni" type="text" label="DNI:" placeholder="12345678Z" formikProps={formikProps} />
            <FormField id="name" name="name" type="text" label="Nombre:" placeholder="Tu nombre" formikProps={formikProps} />
            <FormField id="firstSurname" name="firstSurname" type="text" label="Primer apellido:" placeholder="Tu primer apellido" formikProps={formikProps} />
            <FormField
                id="secondSurname"
                name="secondSurname"
                type="text"
                label="Segundo apellido:"
                placeholder="Tu segundo apellido"
                formikProps={formikProps}
            />

            <FormRowFieldDateGender>
                <Col>
                    <BootstrapForm.Label htmlFor="gender">Género:</BootstrapForm.Label>
                    <Field
                        as={BootstrapForm.Select}
                        id="gender"
                        name="gender"
                        className={formikProps.touched.gender && formikProps.errors.gender ? 'is-invalid' : ''}
                    >
                        <option value="">Selecciona uno:</option>
                        <option value="male">Hombre</option>
                        <option value="female">Mujer</option>
                        <option value="other">Otro</option>
                    </Field>
                    <BootstrapForm.Text className="text-muted">Selecciona tu género</BootstrapForm.Text>
                    <ErrorMessage component="div" name="gender" className="invalid-feedback" />
                </Col>
            </FormRowFieldDateGender>

            <FormRowFieldDateGender>
                <Col>
                    <BootstrapForm.Label htmlFor="birthDate">Fecha de nacimiento:</BootstrapForm.Label>
                    <Field
                        as={BootstrapForm.Control}
                        id="birthDate"
                        type="date"
                        name="birthDate"
                        max={new Date().toISOString().split('T')[0]}
                        className={formikProps.touched.birthDate && formikProps.errors.birthDate ? 'is-invalid' : ''}
                    />
                    <ErrorMessage component="div" name="birthDate" className="invalid-feedback" />
                </Col>
            </FormRowFieldDateGender>

            <DependentFamilyContainer>
                <BootstrapForm.Check
                    type="checkbox"
                    id="isDependentFamilyMember"
                    name="isDependentFamilyMember"
                    checked={values.isDependentFamilyMember}
                    onChange={handleDependentCheckboxChange}
                    label="Tengo un socio familiar y soy dependiente de él. Quiero hacerme socio familiar"
                />

                {values.isDependentFamilyMember && (
                    <div className="mt-3">
                        <FormField
                            id="dependentSponsorFullName"
                            name="dependentSponsorFullName"
                            type="text"
                            label="Nombre y apellidos del socio familiar:"
                            placeholder="Nombre y apellidos"
                            formikProps={formikProps}
                        />
                    </div>
                )}
            </DependentFamilyContainer>

            <ButtonRow>
                <Col>
                    <Button variant="primary" size="lg" onClick={previousStepFunction}>
                        Atrás
                    </Button>
                </Col>
                <Col>
                    <Button variant="primary" size="lg" onClick={nextStepFunction} disabled={isSecondStepNextButtonDisabled(formikProps)}>
                        Siguiente
                    </Button>
                </Col>
            </ButtonRow>
        </ResponsiveMainContainer>
    )
}

export default SignUpFormSecondStep
