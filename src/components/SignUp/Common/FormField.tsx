import React from 'react'
import { ErrorMessage, Field, FormikProps } from 'formik'
import { Col, Row, Form as BootstrapForm } from 'react-bootstrap'
import styled from 'styled-components'

import { SignUpFormValues } from '../SignUpFormTypes'

const FormRow = styled(Row)`
    margin-top: 1em;
    margin-bottom: 1em;
`

interface FormFieldProps {
    id: keyof SignUpFormValues
    name: keyof SignUpFormValues
    type: string
    label: string
    placeholder: string
    formikProps: FormikProps<SignUpFormValues>
    autoComplete?: string
    required?: boolean
}

const FormField: React.FC<FormFieldProps> = React.memo(({ id, name, type, label, placeholder, formikProps, autoComplete, required = true }) => {
    const hasError = Boolean(formikProps.errors[name] && formikProps.touched[name])

    return (
        <FormRow>
            <Col xs={12}>
                <BootstrapForm.Label htmlFor={id}>
                    {label}
                    {required && <span aria-hidden="true"> *</span>}
                </BootstrapForm.Label>

                <Field
                    as={BootstrapForm.Control}
                    id={id}
                    name={name}
                    type={type}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    required={required}
                    aria-required={required}
                    aria-invalid={hasError}
                    aria-describedby={hasError ? `${id}-error` : undefined}
                    className={hasError ? 'is-invalid' : ''}
                />

                <ErrorMessage
                    name={name}
                    render={(message) => (
                        <div id={`${id}-error`} className="invalid-feedback d-block">
                            {message}
                        </div>
                    )}
                />
            </Col>
        </FormRow>
    )
})

FormField.displayName = 'FormField'

export default FormField
