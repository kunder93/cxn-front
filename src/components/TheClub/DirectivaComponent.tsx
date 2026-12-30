import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Alert, Card, Container, Spinner } from 'react-bootstrap'
import styled from 'styled-components'

import { BOARD_OF_DIRECTORS_URL } from 'resources/server_urls'

interface IBoardMember {
    fullName: string
    description: string | null
    image: string | null
}

interface IBoardOfDirectors {
    presidente: IBoardMember | null
    secretario: IBoardMember | null
    tesorero: IBoardMember | null
    vocales: IBoardMember[]
}

const DEFAULT_IMAGE = '/TheClub/maleGenericProfile.avif'

const CardStyled = styled(Card)`
    width: 250px;
    justify-self: center;
    border-radius: 0 !important;
    border: 1px solid #695839 !important;
    overflow: hidden;
`

const ContainerStyled = styled(Container)`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;

    @media only screen and (max-width: 1250px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media only screen and (max-width: 850px) {
        grid-template-columns: 1fr;
    }
`

const PersonImage = styled(Card.Img)`
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    object-position: center;
    border-radius: 0 !important;
`

const CardTitle = styled.h3`
    font-size: 130%;
    font-weight: bold;
    margin-bottom: 0;
`

const PersonDescription = styled(Card.Text)`
    margin-top: 10px;
    margin-bottom: 0;
    white-space: pre-wrap;
`

interface DirectivaCardProps {
    title: string
    member: IBoardMember | null
}

const DirectivaCard: React.FC<DirectivaCardProps> = ({ title, member }) => (
    <CardStyled>
        <Card.Header style={{ backgroundColor: '#9e9e9e' }}>
            <CardTitle>{title}</CardTitle>
        </Card.Header>

        <PersonImage src={member?.image ?? DEFAULT_IMAGE} alt={member ? `${title}: ${member.fullName}` : `${title} sin asignar`} />
        <Card.Body style={{ backgroundColor: 'grey' }}>
            <Card.Title style={{ fontWeight: 'bold' }}>{member?.fullName ?? 'Información no disponible'}</Card.Title>
            {member?.description && <PersonDescription>{member.description}</PersonDescription>}
        </Card.Body>
    </CardStyled>
)

const DirectivaComponent: React.FC = () => {
    const [directiva, setDirectiva] = useState<IBoardOfDirectors | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<boolean>(false)

    useEffect(() => {
        const getBoardOfDirectors = async (): Promise<void> => {
            try {
                setLoading(true)
                setError(false)

                const response = await axios.get<IBoardOfDirectors>(BOARD_OF_DIRECTORS_URL)

                setDirectiva(response.data)
            } catch (exception) {
                console.error('Error retrieving board of directors:', exception)
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        void getBoardOfDirectors()
    }, [])

    if (loading) {
        return (
            <Container className="text-center py-4">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Cargando directiva...</span>
                </Spinner>
            </Container>
        )
    }

    if (error || !directiva) {
        return (
            <Container className="py-4">
                <Alert variant="danger">No ha sido posible recuperar la información de la junta directiva.</Alert>
            </Container>
        )
    }

    const directivaData: { title: string; member: IBoardMember | null }[] = [
        { title: 'Presidente', member: directiva.presidente },
        { title: 'Secretario', member: directiva.secretario },
        { title: 'Tesorero', member: directiva.tesorero },
        ...directiva.vocales.map((member) => ({
            title: 'Vocal',
            member
        }))
    ]

    return (
        <ContainerStyled>
            {directivaData.map(({ title, member }, index) => (
                <DirectivaCard key={`${title}-${String(index)}`} title={title} member={member} />
            ))}
        </ContainerStyled>
    )
}

export default DirectivaComponent
