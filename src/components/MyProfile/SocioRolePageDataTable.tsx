import useModal from '../../components/MyProfile/ChangePassword/hooks/useModal'
import { Button, Container } from 'react-bootstrap'
import styled from 'styled-components'
import SectionRow from './ChangePassword/SectionRow'
import ChangeEmailModal from './ChangeEmail/ChangeEmailModal'
import { UserProfile, UserRole } from 'store/types/userTypes'
import { renderGenderValues, renderKindMember, renderUserRoles } from '../../utility/userUtilities'
import UnsubscribeMemberModal from './UnsubscribeMember/UnsubscribeMemberModal'
import ChangePasswordModal from './ChangePassword/ChangePasswordModal'
import Image from 'react-bootstrap/Image'
import PersonalImageButtonChanger from './PersonalImageButtonChanger'
import { useAppSelector } from '../../store/hooks'
import { BsPersonBoundingBox } from 'react-icons/bs'
import PaymentsManagerModal from './Payments/PaymentsManagerModal'
import BoardMemberFormModal from './BoardMember/BoardMemberFormModal'

const StyledContainer = styled(Container)`
    display: flex;
    justify-content: space-between;
    padding: 1em;
    min-height: 100vh;
    background-color: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 5px;
    font-family: 'Montserrat', sans-serif;
    box-sizing: border-box;

    @media (max-width: 768px) {
        flex-direction: column;
        padding: 0.75em 0.5em;
        margin: 0;
        width: 100%;
        max-width: 100%;
        overflow-x: clip;
    }
`

const LeftColumn = styled.div`
    width: 70%;
    min-width: 0;
    padding-right: 2em;
    order: 1;

    @media (max-width: 768px) {
        width: 100%;
        max-width: 100%;
        margin-top: 1.5em;
        padding: 0 0.25em;
        order: 2;
    }
`

const RightColumn = styled.div`
    width: 30%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    order: 2;

    @media (max-width: 768px) {
        width: 100%;
        max-width: 100%;
        margin-top: 0.5em;
        padding: 0 0.25em;
        order: 1;
    }
`

const ProfileImageContainer = styled.div`
    margin-bottom: 1.5em;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;

    img,
    svg {
        width: 150px;
        height: 150px;
        object-fit: cover;
    }

    @media (max-width: 768px) {
        margin-bottom: 1em;

        img,
        svg {
            width: 100px;
            height: 100px;
        }
    }
`

const ButtonRow = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.75em;
    width: 100%;
    padding: 0 0.5em;
    box-sizing: border-box;

    button {
        width: 100%;
        min-height: 44px;
        padding: 0.65em 0.9em;
        font-size: 1rem;
        font-weight: 600;
        border-radius: 8px;
        white-space: normal;
        overflow-wrap: anywhere;
    }

    @media (max-width: 768px) {
        padding: 0 0.25em;
        gap: 0.65em;

        button {
            font-size: 0.95rem;
            padding: 0.7em 0.85em;
        }
    }

    @media (max-width: 480px) {
        gap: 0.55em;

        button {
            font-size: 0.92rem;
            padding: 0.75em 0.8em;
        }
    }
`

const ProfileDataContainer = styled.div`
    margin-top: 1em;
    padding: 1em 1.25em;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    overflow-wrap: anywhere;
    word-break: break-word;

    @media (max-width: 768px) {
        padding: 0.75em 0.85em;
        margin-top: 0.5em;
        font-size: 0.92rem;
    }

    @media (max-width: 480px) {
        padding: 0.65em 0.75em;
        font-size: 0.88rem;
    }
`

const Title = styled.h1`
    margin-bottom: 0.85em;
    color: #343a40;
    font-size: 2rem;
    font-weight: 700;
    padding: 0 0.5em;
    overflow-wrap: anywhere;

    @media (max-width: 768px) {
        font-size: 1.45rem;
        margin-bottom: 0.5em;
        text-align: center;
        padding: 0 0.25em;
    }

    @media (max-width: 480px) {
        font-size: 1.25rem;
    }
`

const ProfileImage = styled(Image)`
    width: 150px;
    height: 150px;
    border-radius: 50%;
    border: 3px solid #dee2e6;
    object-fit: cover;

    @media (max-width: 768px) {
        width: 100px;
        height: 100px;
    }
`

const ProfileActionButtonsContainer = styled.div`
    width: 100%;
    max-width: 100%;
`

const SocioRolePageDataTable = (): React.JSX.Element => {
    const { modalType, openModal, closeModal } = useModal()
    const userProfile: UserProfile = useAppSelector((state) => state.users.userProfile)
    const profileImage = useAppSelector((state) => state.users.profileImage)
    const isInitialProfileImage = profileImage.url === '' && !profileImage.stored

    let profileImageSrc: string

    if (profileImage.stored && profileImage.file) {
        profileImageSrc = profileImage.file
    } else if (profileImage.url) {
        profileImageSrc = profileImage.url
    } else {
        profileImageSrc = 'User/ProfileImagesExample/NoProfileImage.avif'
    }

    const isBoardMember = userProfile.userRoles.some((role) => [UserRole.VOCAL, UserRole.PRESIDENTE, UserRole.SECRETARIO, UserRole.TESORERO].includes(role))

    return (
        <StyledContainer id="My profile page container">
            <LeftColumn>
                <Title>Información personal:</Title>
                <ProfileDataContainer>
                    <SectionRow label="DNI" value={userProfile.dni} />
                    <SectionRow label="Nombre" value={userProfile.name} />
                    <SectionRow label="Apellidos" value={`${userProfile.firstSurname} ${userProfile.secondSurname}`} />
                    <SectionRow label="Fecha de nacimiento" value={new Date(userProfile.birthDate).toLocaleDateString('es-ES')} />
                    <SectionRow label="Género" value={renderGenderValues(userProfile.gender)} />
                    <SectionRow label="Correo electrónico" value={userProfile.email} />
                    <SectionRow label="Tipo de socio" value={renderKindMember(userProfile.kindMember)} />
                    <SectionRow label="Rol del socio" value={renderUserRoles(userProfile.userRoles)} />
                </ProfileDataContainer>
            </LeftColumn>
            <RightColumn>
                <ProfileImageContainer>
                    {isInitialProfileImage ? (
                        <BsPersonBoundingBox size={150} aria-hidden="true" />
                    ) : (
                        <ProfileImage src={profileImageSrc} alt="Imagen de perfil" rounded />
                    )}
                </ProfileImageContainer>

                <ProfileActionButtonsContainer>
                    <ButtonRow>
                        <PersonalImageButtonChanger />
                        <Button
                            onClick={() => {
                                openModal('email')
                            }}
                            variant="secondary"
                        >
                            Cambiar correo
                        </Button>
                        <Button
                            onClick={() => {
                                openModal('password')
                            }}
                            variant="secondary"
                        >
                            Cambiar contraseña
                        </Button>
                        <Button
                            onClick={() => {
                                openModal('unsubscribe')
                            }}
                            variant="danger"
                        >
                            Darse de baja
                        </Button>

                        <Button
                            onClick={() => {
                                openModal('payments')
                            }}
                            variant="info"
                        >
                            Sección de pagos
                        </Button>
                        {isBoardMember && (
                            <Button
                                onClick={() => {
                                    openModal('boardMember')
                                }}
                                variant="secondary"
                            >
                                Info pública de directivo
                            </Button>
                        )}
                    </ButtonRow>
                </ProfileActionButtonsContainer>
            </RightColumn>
            <ChangeEmailModal
                show={modalType === 'email'}
                onHide={closeModal}
                useremail={userProfile.email}
                name={userProfile.name}
                firstsurname={userProfile.firstSurname}
                secondsurname={userProfile.secondSurname}
            />
            <ChangePasswordModal
                show={modalType === 'password'}
                onHide={closeModal}
                useremail={userProfile.email}
                name={userProfile.name}
                firstsurname={userProfile.firstSurname}
                secondsurname={userProfile.secondSurname}
            />
            <UnsubscribeMemberModal
                show={modalType === 'unsubscribe'}
                onHide={closeModal}
                useremail={userProfile.email}
                name={userProfile.name}
                firstsurname={userProfile.firstSurname}
                secondsurname={userProfile.secondSurname}
            />
            <PaymentsManagerModal
                show={modalType === 'payments'}
                onHide={closeModal}
                userdni={userProfile.dni}
                name={userProfile.name}
                firstsurname={userProfile.firstSurname}
                secondsurname={userProfile.secondSurname}
            />
            <BoardMemberFormModal
                show={modalType === 'boardMember'}
                onHide={closeModal}
                userFullName={`${userProfile.name} ${userProfile.firstSurname} ${userProfile.secondSurname}`.trim()}
            />{' '}
        </StyledContainer>
    )
}

export default SocioRolePageDataTable
