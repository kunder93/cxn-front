import { useEffect, useState } from 'react'
import axios from 'axios'
import { HeaderPicture, MainContainerStyled, MainContentContainer, PageHeaderImage } from '../../components/Common/CommonStyles'
import BenefitsAccordion, { BenefitsAccordionProps } from '../../components/SchoolClass/BenefitsAccordion'
import {
    ContentSection,
    IconOptions,
    MainContentHeader,
    PageSubTittle,
    PageTitle,
    ShortSummaryImage,
    ShortSummaryParagraph,
    ShortSummaryPicture,
    SummaryContentSection
} from '../../components/SchoolClass/CommonStyles'
import { PhotoData } from 'components/SchoolClass/ClassPhotoGalleryCarousel'
import { Alert, Button, Spinner } from 'react-bootstrap'
import { BsFiletypePdf, BsImage } from 'react-icons/bs'
import usePageTitle from '../../components/Common/hooks/usePageTitle'
import { CLASS_POSTER_URL } from '../../resources/server_urls'

interface IClassSchedulePoster {
    season: number
    fileType: string
}

const pageTitle = 'Escuela infantil Círculo Xadrez Narón'

const pageSubTitle = 'Compartir nuestra pasión por el ajedrez al mismo tiempo que aprendemos y crecemos como personas.'

const summaryParagraph =
    'Nos apasiona el ajedrez y estamos emocionados de compartir esta pasión con todos vosotros. Aquí no sólo aprenderás movimientos de piezas, descubrirás un universo de estrategia, amistad y diversión.'

const headerImageSrc = '/ChessClass/SchoolHeaderImage.avif'

const summaryImageSrc = '/NinaAmorCaballo.avif'

const carouselBenefits = [
    {
        IconUrl: IconOptions.DESARROLLO_COGNITIVO,
        title: 'Ejercita la cabeza!:',
        IconAlt: 'Desarrollo cognitivo',
        benefit: [
            {
                subtitle: '',
                text: 'Un gimnasio para la mente. Cuando juegas entrenas tu cerebro para pensar en grande y a largo plazo. Planificas tus movimientos y estrategias para ganar. En cada jugada, hay un montón de opciones y tienes que aprender a elegir la mejor decisión.'
            }
        ]
    },
    {
        IconUrl: IconOptions.HABILIDADES_ACADEMICAS,
        title: 'Como ir a la academia',
        IconAlt: 'Habilidades académicas',
        benefit: [
            {
                subtitle: '',
                text: 'Mejora la concentración y memoria. Al jugar hay que recordar cómo mover las piezas y donde ponerlas, asi mejoramos la memoria visual y la concentración. El ajedrez es como un puzle gigante, necesitamos utilizar la lógica para tomar decisiones y sumar movimientos.'
            }
        ]
    },
    {
        IconUrl: IconOptions.HABILIDADES_SOCIALES,
        title: 'Habilidades sociales y emocionales',
        IconAlt: 'Habilidades sociales',
        benefit: [
            {
                subtitle: '',
                text: 'Cuando juegas, estás con otros niños y eso mola. Aprendes a competir sin peleas, a seguir las reglas y hasta a trabajar en equipo si juegas con amigos.'
            },
            {
                subtitle: '',
                text: 'El ajedrez te enseña a esperar tu turno y a no ponerte nervioso cuando estás en plena partida. Un entrenamiento para ser paciente y mantener la calma.'
            },
            {
                subtitle: '',
                text: 'El ajedrez te enseña a esperar tu turno y a no ponerte nervioso cuando estás en plena partida. Un entrenamiento para ser paciente y mantener la calma.'
            },
            {
                subtitle: '',
                text: 'Jugar con otros te hace entender cómo piensan y juegan. Aprendes a respetar cómo juegan tus oponentes y a entender que todos tienen su forma de hacer las cosas.'
            }
        ]
    },
    {
        IconUrl: IconOptions.HABILIDADES_EMOCIONALES,
        title: 'Bienestar emocional',
        IconAlt: 'Habilidades emocionales',
        benefit: [
            {
                subtitle: '',
                text: 'Cuando juegas ajedrez aprendes a lidiar con sentirte mal cuando pierdes y a sentirte genial cuando ganas. Te ayuda a aguantar cuando las cosas no van como quieres.'
            },
            {
                subtitle: '',
                text: 'Si mejoras en el juego, te das cuenta de lo capaz que eres, ¡y eso mola mucho! Te hace sentir más seguro y feliz contigo mismo.'
            },
            {
                subtitle: '',
                text: 'El ajedrez te hace concentrarte mucho, y eso hace que te olvides de las cosas que te estresan. Es como una pausa para la mente.'
            }
        ]
    },
    {
        IconUrl: IconOptions.DIVERSION_CREATIVIDAD,
        title: 'Diversión y creatividad',
        IconAlt: 'Diversión y creatividad',
        benefit: [
            {
                subtitle: 'Creatividad táctica:',
                text: 'A través del juego, los niños desarrollan la capacidad de encontrar soluciones creativas para desafíos tácticos.'
            },
            {
                subtitle: 'Curiosidad y exploración:',
                text: 'El ajedrez motiva a los niños a aprender constantemente nuevas estrategias y tácticas, fomentando su curiosidad.'
            }
        ]
    }
]

const faqKidsSchoolPairsQuestionAnswer = [
    {
        question: '¿Cuándo empiezan las clases?',
        answer: 'Las clases empiezan en Octubre y duran hasta Junio.'
    },
    {
        question: '¿Qué dias y cuántas horas?',
        answer: 'Jueves y viernes, 1 hora cada día, de 16:00 a 19:00.'
    },
    {
        question: '¿Dónde puedo apuntarme?',
        answer: 'En el padroado de deportes en C.P.M A Gándara o en nuestras oficinas.'
    },
    {
        question: '¿Cuánto cuesta?',
        answer: 'El precio para la curso 2023/2024 fue de 13,05 € al mes.'
    },
    {
        question: '¿Necesito comprar algo para las clases o llevar algún material?',
        answer: 'Todo el material necesario lo proporciona el club.'
    }
]

const photosData: PhotoData[] = [
    {
        url: '/ChessClass/KidsClass/CarouselImage1.avif',
        alt: 'Imagen 1'
    },
    {
        url: '/ChessClass/KidsClass/CarouselImage2.avif',
        alt: 'Imagen 2'
    },
    {
        url: '/ChessClass/KidsClass/CarouselImage3.avif',
        alt: 'Imagen 3'
    }
]

const accordionData: BenefitsAccordionProps = {
    carouselBenefits,
    initialQuestionsFormTopic: 'CLASES INFANTILES',
    faqList: faqKidsSchoolPairsQuestionAnswer,
    photosData,
    chessQuestionsFormCategory: 'CLASES NIÑOS'
}

const SchoolKids = (): React.JSX.Element => {
    usePageTitle('CXN Escuela infantil')

    const [poster, setPoster] = useState<IClassSchedulePoster | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [opening, setOpening] = useState(false)

    useEffect(() => {
        const controller = new AbortController()

        const loadPoster = async (): Promise<void> => {
            try {
                setLoading(true)
                setError(false)

                const response = await axios.get<IClassSchedulePoster>(CLASS_POSTER_URL, {
                    signal: controller.signal
                })

                setPoster(response.data)
            } catch (err) {
                if (controller.signal.aborted) return

                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    setPoster(null)
                    return
                }

                console.error('Error loading class poster metadata:', err)
                setError(true)
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadPoster()

        return () => {
            controller.abort()
        }
    }, [])

    const openPoster = async (): Promise<void> => {
        if (!poster || opening) return

        // Abrimos la pestaña antes de realizar la petición para evitar
        // que el navegador bloquee la apertura por ser asíncrona.
        const newWindow = window.open('', '_blank')

        if (!newWindow) {
            window.alert('El navegador ha bloqueado la apertura del cartel. Permite las ventanas emergentes para continuar.')
            return
        }

        setOpening(true)

        try {
            const response = await axios.get<Blob>(`${CLASS_POSTER_URL}/file`, {
                responseType: 'blob'
            })

            // Utilizamos el Content-Type real devuelto por el backend.
            const headerContentType = response.headers['content-type']

            const contentType = typeof headerContentType === 'string' ? headerContentType : response.data.type
            if (!contentType || contentType === 'application/octet-stream') {
                throw new Error('El servidor no ha proporcionado un tipo de archivo válido.')
            }

            const blob = new Blob([response.data], {
                type: contentType
            })

            const fileUrl = URL.createObjectURL(blob)

            newWindow.location.href = fileUrl

            // Liberamos la URL temporal al cerrar la pestaña.
            newWindow.addEventListener(
                'beforeunload',
                () => {
                    URL.revokeObjectURL(fileUrl)
                },
                { once: true }
            )
        } catch (err) {
            newWindow.close()

            console.error('Error loading class poster file:', err)

            window.alert('No se ha podido cargar el cartel de las clases. Inténtalo de nuevo.')
        } finally {
            setOpening(false)
        }
    }

    const getSeasonLabel = (season: number): string => {
        return `${String(season)} / ${String(season + 1).slice(-2)}`
    }

    const isPdf = poster?.fileType.toLowerCase() === 'application/pdf' || poster?.fileType.toLowerCase() === 'pdf'

    return (
        <MainContainerStyled>
            <HeaderPicture>
                <source srcSet={headerImageSrc} type="image/avif" />
                <PageHeaderImage src={headerImageSrc} alt="Clase vacía" title="Clase vacía" />
            </HeaderPicture>

            <MainContentContainer>
                <MainContentHeader>
                    <PageTitle>{pageTitle}</PageTitle>

                    <PageSubTittle>{pageSubTitle}</PageSubTittle>

                    <div className="d-flex align-items-center justify-content-center mt-3">
                        {loading ? (
                            <Button variant="success" disabled>
                                <Spinner animation="border" size="sm" className="me-2" />
                                Cargando cartel...
                            </Button>
                        ) : error ? (
                            <Alert variant="warning" className="mb-0">
                                No se ha podido cargar el cartel de las clases.
                            </Alert>
                        ) : poster ? (
                            <Button
                                variant="success"
                                onClick={() => {
                                    void openPoster()
                                }}
                                disabled={opening}
                            >
                                {opening ? (
                                    <Spinner animation="border" size="sm" className="me-2" />
                                ) : isPdf ? (
                                    <BsFiletypePdf size={40} className="me-2" />
                                ) : (
                                    <BsImage size={40} className="me-2" />
                                )}
                                ¡Cartel de las clases {getSeasonLabel(poster.season)}!
                            </Button>
                        ) : (
                            <Alert variant="info" className="mb-0">
                                Actualmente no hay ningún cartel de clases disponible.
                            </Alert>
                        )}
                    </div>
                </MainContentHeader>

                <SummaryContentSection>
                    <ShortSummaryParagraph>{summaryParagraph}</ShortSummaryParagraph>

                    <ShortSummaryPicture>
                        <source srcSet={summaryImageSrc} type="image/avif" />

                        <ShortSummaryImage src={summaryImageSrc} alt="Amor caballuno" title="Amor caballuno" />
                    </ShortSummaryPicture>
                </SummaryContentSection>

                <ContentSection>
                    <BenefitsAccordion {...accordionData} />
                </ContentSection>
            </MainContentContainer>
        </MainContainerStyled>
    )
}

export default SchoolKids
