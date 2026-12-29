import { FederateState } from 'components/UserProfiles/ChessProfileFederate/Hooks/getFederateState'

export enum UserRole {
    SOCIO = 'ROLE_SOCIO',
    ADMIN = 'ROLE_ADMIN',
    PRESIDENTE = 'ROLE_PRESIDENTE',
    SECRETARIO = 'ROLE_SECRETARIO',
    TESORERO = 'ROLE_TESORERO',
    SOCIO_CANDIDATO = 'ROLE_CANDIDATO_SOCIO',
    VOCAL = 'ROLE_VOCAL'
}

export enum KindMember {
    SOCIO_NUMERO = 'SOCIO_NUMERO',
    SOCIO_ASPIRANTE = 'SOCIO_ASPIRANTE',
    SOCIO_HONORARIO = 'SOCIO_HONORARIO',
    SOCIO_FAMILIAR = 'SOCIO_FAMILIAR'
}

export const kindMemberByValue: Record<string, KindMember> = {
    [KindMember.SOCIO_NUMERO]: KindMember.SOCIO_NUMERO,
    [KindMember.SOCIO_ASPIRANTE]: KindMember.SOCIO_ASPIRANTE,
    [KindMember.SOCIO_HONORARIO]: KindMember.SOCIO_HONORARIO,
    [KindMember.SOCIO_FAMILIAR]: KindMember.SOCIO_FAMILIAR
}

export interface UserData {
    dni: string
    email: string
    name: string
    firstSurname: string
    secondSurname: string
    gender: string
    birthDate: string
    kindMember: KindMember
    userRoles: UserRole[]
    assignedTeamName: string | null
    preferredTeamName: string | null
    federateState: FederateState
    unsubscribeDate: string | null
}
export interface UserProfileImage {
    imageExtension: string // New field for image extension
    stored: boolean // New field for storage status
    url: string // New field for image URL
    file?: string
}
export interface UserProfile extends UserData {
    userAddress: UserAddress
}

export interface UserAddress {
    postalCode: number
    apartmentNumber: number
    building: string
    street: string
    city: string
    countryName: string
    subCountryName: string
}

export interface UserState {
    profileImage: UserProfileImage
    jwt: string
    userProfile: UserProfile
}
