import MembersManagerTable from '../components/MembersManager/MembersManagerTable'
import { useAxiosGetAllUsersData } from '../utility/CustomAxios'
import { Alert } from 'react-bootstrap'
import styled from 'styled-components'
import LoadingTableSpinnerContainer from '../components/Common/LoadingTableSpinnerContainer'

const PageContainer = styled.div`
    padding: 0 12px 24px;

    @media (min-width: 768px) {
        padding: 0 24px 32px;
    }
`

const Title = styled.h1`
    text-align: left;
    margin-top: 20px;
    margin-bottom: 16px;
    font-size: clamp(1.35rem, 4vw, 2rem);
    color: #333;
`

const ErrorMessage = styled(Alert)`
    margin-top: 20px;
`

const NoQuestionsMessage = styled.p`
    text-align: center;
    margin-top: 20px;
`

const MembersManagerPage = (): React.JSX.Element => {
    const { data, error, loaded } = useAxiosGetAllUsersData()

    if (error) {
        return <ErrorMessage variant="danger">Error: {error.message}</ErrorMessage>
    }

    if (!loaded) {
        return <LoadingTableSpinnerContainer />
    }

    return (
        <PageContainer>
            <Title>Gestión de socios del club:</Title>
            {data?.usersList ? <MembersManagerTable usersData={data.usersList} /> : <NoQuestionsMessage>No hay usuarios que mostrar.</NoQuestionsMessage>}
        </PageContainer>
    )
}

export default MembersManagerPage
