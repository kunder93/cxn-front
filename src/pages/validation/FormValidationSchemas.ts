import * as Yup from 'yup'
import { SignUpFormValues } from '../../components/SignUp/SignUpFormTypes'
import { format, subYears } from 'date-fns'

export const EMAIL_MAX_LENGTH = 40
export const PASSWORD_MAX_LENGTH = 30
export const PASSWORD_MIN_LENGTH = 6
export const NAME_MAX_LENGTH = 20
export const FIRSTSURNAME_MAX_LENGTH = 20
export const SECONDSURNAME_MAX_LENGTH = 20
export const POSTALCODE_MAX_LENGTH = 10

export const SignUpFormValidationSchema: Yup.ObjectSchema<SignUpFormValues> = Yup.object({
    //First step fields
    email: Yup.string()
        .email('Se requiere un email válido.')
        .required('Se requiere un email.')
        .max(EMAIL_MAX_LENGTH, 'El email no debe contener más de ' + EMAIL_MAX_LENGTH.toLocaleString() + ' caracteres.'),
    password: Yup.string()
        .required('Se require una contraseña.')
        .max(PASSWORD_MAX_LENGTH, 'La contraseña no debe contener mas de ' + PASSWORD_MAX_LENGTH.toLocaleString() + ' caracteres.')
        .min(PASSWORD_MIN_LENGTH, 'La contraseña debe contener minimo ' + PASSWORD_MIN_LENGTH.toLocaleString() + ' caracteres'),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], 'Debe coincidir con la contraseña.')
        .required('Se requiere volver a escribir la contraseña.'),
    //Second step fields
    dni: Yup.string()
        .transform((value: string | undefined) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
        .required('El DNI es necesario')
        .matches(/^\d{8}[A-Z]$/, 'DNI formato no válido.')
        .test('valid-dni', 'La letra del DNI no es válida para este número.', (value) => {
            if (!value) return false
            const dniNumber = parseInt(value.slice(0, -1), 10)
            const dniLetter = value.slice(-1)
            const calculatedLetter = 'TRWAGMYFPDXBNJZSQVHLCKE'[dniNumber % 23]

            return dniLetter === calculatedLetter
        }),
    name: Yup.string()
        .required('Se requiere un nombre.')
        .max(NAME_MAX_LENGTH, 'El nombre puede contener máximo ' + NAME_MAX_LENGTH.toLocaleString() + ' caracteres.'),
    firstSurname: Yup.string()
        .required('Se requiere el primer apellido.')
        .max(FIRSTSURNAME_MAX_LENGTH, 'El primer apellido puede contener máximo ' + FIRSTSURNAME_MAX_LENGTH.toLocaleString() + ' caracteres.'),
    secondSurname: Yup.string()
        .required('Se requiere el segundo apellido.')
        .max(SECONDSURNAME_MAX_LENGTH, 'El segundo apellido puede contener máximo ' + SECONDSURNAME_MAX_LENGTH.toLocaleString() + ' caracteres'),
    gender: Yup.string().required('Se necesita seleccionar.').oneOf(['male', 'female', 'other']).defined('Se necesita seleccionar.'),
    birthDate: Yup.date()
        .required('Se necesita una fecha de nacimiento.')
        .min(subYears(new Date(), 120), 'La fecha de nacimiento debe ser al menos de 120 años atrás.')
        .max(new Date(), 'No debe exceder el: ' + format(new Date(), 'dd/MM/yyyy')),
    isDependentFamilyMember: Yup.boolean().defined(),
    dependentSponsorFullName: Yup.string()
        .defined()
        .when('isDependentFamilyMember', {
            is: true,
            then: (schema) =>
                schema.trim().required('Se requiere el nombre y apellidos del socio familiar.').max(60, 'El nombre completo no debe exceder 60 caracteres.'),
            otherwise: (schema) => schema.notRequired()
        }),

    //Third step fields
    postalCode: Yup.string()
        .required('Código postal requerido.')
        .max(POSTALCODE_MAX_LENGTH, 'No debe exeder ' + POSTALCODE_MAX_LENGTH.toLocaleString() + ' caracteres.'),
    apartmentNumber: Yup.string().required('Número apartamento requerido.'),
    building: Yup.string().required('Casa o edificio requerido.'),
    street: Yup.string().required('Calle requerida.'),
    city: Yup.string().required('Se requiere una población.'),
    countryNumericCode: Yup.number().required('Se requiere un código de país.').min(0, 'Selecciona un país.'),
    countrySubdivisionName: Yup.string().required('Se requiere').defined('Selecciona una provincia.'),
    //Fourth step fields
    membersTerms: Yup.boolean().required('Para registrarse hay que aceptar los términos.').isTrue('Para registrarse hay que aceptar los términos.'),
    privacyTerms: Yup.boolean().required('Se requiere aceptar los términos de privacidad.').isTrue('Para registrarse hay que aceptar los términos.'),
    confidencialityTerms: Yup.boolean()
        .required('Se requeire aceptar los términos de confidencialidad.')
        .isTrue('Para registrarse hay que aceptar los términos.')
})

export const LogInValidationSchema = Yup.object().shape({
    email: Yup.string()
        .required('Se necesita un email!')
        .email('Email no válido')
        .min(6, 'Demasiado corto, minimo 6 caracteres!')
        .max(40, 'Demasiado largo, maximo 20 caracteres!'),

    password: Yup.string()
        .required('Se necesita una contraseña!')
        .min(6, 'Demasiado corto, minimo 6 caracteres!')
        .max(20, 'Demasiado largo, maximo 20 caracteres!')
})

export const CreateBookValidationSchema = Yup.object().shape({
    isbn: Yup.number().required('Se requiere numero isbn.'),
    title: Yup.string().required('Se requiere un titulo.'),
    gender: Yup.string().required('Se requiere un genero.'),
    language: Yup.string().required('Se requiere un idioma.')
})
