import type { JSX, ChangeEvent } from 'react'
import { Button, Col, Row, Form as BootstrapForm } from 'react-bootstrap'
import { ErrorMessage, Field, FormikProps } from 'formik'

import { ButtonRow } from '../../SignUpSingInCommonStyles'
import type { SignUpFormStepProps, SignUpFormValues } from '../SignUpFormTypes'
import { useAxiosGetCountriesList } from '../../../utility/CustomAxios'
import useSubCountries from '../CustomHooks/useSubCountries'
import FormField from '../Common/FormField'
import { ResponsiveMainContainer } from './Styles/FormStepsCommonStyles'

const isThirdStepNextButtonDisabled = (formikProps: FormikProps<SignUpFormValues>): boolean => {
    const { errors } = formikProps

    return Boolean(
        errors.postalCode ||
        errors.apartmentNumber ||
        errors.building ||
        errors.street ||
        errors.city ||
        errors.countryNumericCode ||
        errors.countrySubdivisionName
    )
}

const SignUpFormThirdStep = ({ formikProps, previousStepFunction, nextStepFunction }: SignUpFormStepProps): JSX.Element => {
    const { values, setFieldValue } = formikProps

    const selectedCountryNumber = typeof values.countryNumericCode === 'number' && values.countryNumericCode > 0 ? values.countryNumericCode : undefined

    const countriesList = useAxiosGetCountriesList()

    // Evita acceder a data cuando todavía es null.
    const countriesData = countriesList.loaded ? countriesList.data : null

    const { subCountriesList, loading: subCountriesLoading, error: subCountriesError } = useSubCountries(selectedCountryNumber)

    const hasCountrySelected = Boolean(selectedCountryNumber)

    const handleCountryChange = (event: ChangeEvent<HTMLSelectElement>): void => {
        const selectedCountry = Number(event.target.value)

        void setFieldValue('countryNumericCode', selectedCountry)
        void setFieldValue('countrySubdivisionName', '')
    }

    const handleSubCountryChange = (event: ChangeEvent<HTMLSelectElement>): void => {
        void setFieldValue('countrySubdivisionName', event.target.value)
    }

    return (
        <ResponsiveMainContainer>
            <FormField
                label="Código postal:"
                id="postalCode"
                name="postalCode"
                type="text"
                placeholder="Código postal"
                autoComplete="postal-code"
                formikProps={formikProps}
            />

            <FormField
                label="Número:"
                id="apartmentNumber"
                name="apartmentNumber"
                type="text"
                placeholder="El número de tu vivienda"
                autoComplete="address-line2"
                formikProps={formikProps}
            />

            <FormField
                label="Casa | Piso - puerta | otro:"
                id="building"
                name="building"
                type="text"
                placeholder="Casa o edificio"
                autoComplete="off"
                formikProps={formikProps}
            />

            <FormField
                label="Calle:"
                id="street"
                name="street"
                type="text"
                placeholder="Nombre de la calle"
                autoComplete="street-address"
                formikProps={formikProps}
            />

            <FormField
                label="Ciudad/Población:"
                id="city"
                name="city"
                type="text"
                placeholder="Ciudad o población"
                autoComplete="address-level2"
                formikProps={formikProps}
            />

            <Row className="mb-3">
                <Col xs={12}>
                    <BootstrapForm.Label htmlFor="countryNumericCode">País:</BootstrapForm.Label>

                    <Field
                        as={BootstrapForm.Select}
                        id="countryNumericCode"
                        name="countryNumericCode"
                        onChange={handleCountryChange}
                        required
                        aria-required="true"
                        aria-invalid={Boolean(formikProps.touched.countryNumericCode && formikProps.errors.countryNumericCode)}
                        className={formikProps.touched.countryNumericCode && formikProps.errors.countryNumericCode ? 'is-invalid' : ''}
                    >
                        <option value={0}>Selecciona el país</option>

                        {countriesData ? (
                            countriesData.countryList.map((country) => (
                                <option key={country.numericCode} value={country.numericCode}>
                                    {country.fullName}
                                </option>
                            ))
                        ) : (
                            <option value="" disabled>
                                Cargando países...
                            </option>
                        )}
                    </Field>

                    <ErrorMessage component="div" name="countryNumericCode" className="invalid-feedback" />
                </Col>
            </Row>

            <Row className="mb-3">
                <Col xs={12}>
                    <BootstrapForm.Label htmlFor="countrySubdivisionName">Provincia:</BootstrapForm.Label>

                    <Field
                        as={BootstrapForm.Select}
                        id="countrySubdivisionName"
                        name="countrySubdivisionName"
                        onChange={handleSubCountryChange}
                        disabled={!hasCountrySelected || subCountriesLoading || Boolean(subCountriesError)}
                        required
                        aria-required="true"
                        aria-invalid={Boolean(formikProps.touched.countrySubdivisionName && formikProps.errors.countrySubdivisionName)}
                        className={formikProps.touched.countrySubdivisionName && formikProps.errors.countrySubdivisionName ? 'is-invalid' : ''}
                    >
                        {!hasCountrySelected ? (
                            <option value="">Selecciona primero un país</option>
                        ) : subCountriesLoading ? (
                            <option value="">Cargando provincias...</option>
                        ) : subCountriesError ? (
                            <option value="">Error cargando provincias</option>
                        ) : (
                            <>
                                <option value="">Selecciona la provincia</option>

                                {subCountriesList.subCountryList.map((subcountry) => (
                                    <option key={subcountry.code} value={subcountry.name}>
                                        {subcountry.name}
                                    </option>
                                ))}
                            </>
                        )}
                    </Field>

                    <ErrorMessage component="div" name="countrySubdivisionName" className="invalid-feedback" />
                </Col>
            </Row>

            <ButtonRow>
                <Col>
                    <Button type="button" variant="primary" size="lg" onClick={previousStepFunction}>
                        Atrás
                    </Button>
                </Col>

                <Col>
                    <Button type="button" variant="primary" size="lg" onClick={nextStepFunction} disabled={isThirdStepNextButtonDisabled(formikProps)}>
                        Siguiente
                    </Button>
                </Col>
            </ButtonRow>
        </ResponsiveMainContainer>
    )
}

export default SignUpFormThirdStep
