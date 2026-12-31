import React from 'react'
import { ErrorMessage, Field, FormikProps } from 'formik'
import { Button, Col, Row, Form as BootstrapForm } from 'react-bootstrap'
import styled from 'styled-components'

import { ButtonRow } from '../../SignUpSingInCommonStyles'
import { SignUpFormValues, SignUpFormStepProps } from '../SignUpFormTypes'
import FormField from '../Common/FormField'
import { ResponsiveMainContainer } from './Styles/FormStepsCommonStyles'

const FormRowFieldDateGender = styled(Row)`
    margin-bottom: 1.5rem;
    row-gap: 1rem;
`

const DependentFamilyContainer = styled.div`
    margin-bottom: 1.5rem;
    padding: 1rem;
    background-color: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    min-width: 0;

    .form-check {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
    }

    .form-check-input {
        flex-shrink: 0;
        margin-top: 0.25rem;
    }

    .form-check-label {
        line-height: 1.5;
        overflow-wrap: anywhere;
    }
`

const getLocalDate = (): string => {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${String(year)}-${month}-${day}`
}

const isSecondStepNextButtonDisabled = (formikProps: FormikProps<SignUpFormValues>): boolean => {
    const { errors, values } = formikProps

    const requiredFields = [values.dni, values.name, values.firstSurname, values.secondSurname, values.gender, values.birthDate]

    const hasEmptyRequiredFields = requiredFields.some((value) => (typeof value === 'string' ? !value.trim() : !value))

    const hasValidationErrors = Boolean(errors.dni || errors.name || errors.firstSurname || errors.secondSurname || errors.gender || errors.birthDate)

    const hasMissingSponsorName = values.isDependentFamilyMember && (!values.dependentSponsorFullName.trim() || Boolean(errors.dependentSponsorFullName))

    return hasEmptyRequiredFields || hasValidationErrors || hasMissingSponsorName
}

const SignUpFormSecondStep = ({ formikProps, nextStepFunction, previousStepFunction }: SignUpFormStepProps): React.JSX.Element => {
    const { values, setFieldValue, setFieldTouched } = formikProps

    const handleDependentCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
        const checked = event.target.checked

        void setFieldValue('isDependentFamilyMember', checked)

        if (!checked) {
            void setFieldValue('dependentSponsorFullName', '')
            void setFieldTouched('dependentSponsorFullName', false)
        }
    }

    return (
        <ResponsiveMainContainer>
            <FormField id="dni" name="dni" type="text" label="DNI:" placeholder="12345678Z" autoComplete="off" formikProps={formikProps} />

            <FormField id="name" name="name" type="text" label="Nombre:" placeholder="Tu nombre" autoComplete="given-name" formikProps={formikProps} />

            <FormField
                id="firstSurname"
                name="firstSurname"
                type="text"
                label="Primer apellido:"
                placeholder="Tu primer apellido"
                autoComplete="family-name"
                formikProps={formikProps}
            />

            <FormField
                id="secondSurname"
                name="secondSurname"
                type="text"
                label="Segundo apellido:"
                placeholder="Tu segundo apellido"
                autoComplete="additional-name"
                required={false}
                formikProps={formikProps}
            />

            <FormRowFieldDateGender>
                <Col xs={12} md={6}>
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

                    <BootstrapForm.Text className="text-muted">Selecciona tu género.</BootstrapForm.Text>

                    <ErrorMessage component="div" name="gender" className="invalid-feedback" />
                </Col>

                <Col xs={12} md={6}>
                    <BootstrapForm.Label htmlFor="birthDate">Fecha de nacimiento:</BootstrapForm.Label>

                    <Field
                        as={BootstrapForm.Control}
                        id="birthDate"
                        type="date"
                        name="birthDate"
                        max={getLocalDate()}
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
                    label="Tengo un socio familiar y soy dependiente económicamente de él. Quiero hacerme socio familiar."
                />

                {values.isDependentFamilyMember && (
                    <div className="mt-3">
                        <FormField
                            id="dependentSponsorFullName"
                            name="dependentSponsorFullName"
                            type="text"
                            label="Nombre y apellidos del socio familiar:"
                            placeholder="Nombre y apellidos"
                            autoComplete="off"
                            formikProps={formikProps}
                        />
                    </div>
                )}
            </DependentFamilyContainer>

            <ButtonRow>
                <Col>
                    <Button type="button" variant="primary" size="lg" onClick={previousStepFunction}>
                        Atrás
                    </Button>
                </Col>

                <Col>
                    <Button type="button" variant="primary" size="lg" onClick={nextStepFunction} disabled={isSecondStepNextButtonDisabled(formikProps)}>
                        Siguiente
                    </Button>
                </Col>
            </ButtonRow>
        </ResponsiveMainContainer>
    )
}

export default SignUpFormSecondStep
