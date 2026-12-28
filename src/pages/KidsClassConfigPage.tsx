import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import styled from 'styled-components'

import { NotificationType } from 'components/Common/hooks/useNotification'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { CLASS_POSTER_URL } from 'resources/server_urls'
import { useAppSelector } from 'store/hooks'
import { UserRole } from 'store/types/userTypes'

interface IClassSchedulePoster {
    season: number
    fileType: string
}

const MAX_RETRIES = 3
const RETRY_DELAY = 5000

const KidsClassConfigPage = (): React.JSX.Element => {
    const userProfile = useAppSelector((state) => state.users.userProfile)
    const userJwt = useAppSelector<string | null>((state) => state.users.jwt)

    const { showNotification } = useNotificationContext()

    const isAuthorized =
        userProfile.userRoles.includes(UserRole.ADMIN) ||
        userProfile.userRoles.includes(UserRole.PRESIDENTE) ||
        userProfile.userRoles.includes(UserRole.TESORERO)

    // Poster information
    const [poster, setPoster] = useState<IClassSchedulePoster | null>(null)
    const [posterUrl, setPosterUrl] = useState<string | null>(null)

    // Form information
    const [season, setSeason] = useState('')
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null)

    // Operation states
    const [loading, setLoading] = useState(true)
    const [fileLoading, setFileLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)

    // Metadata error and retry states
    const [metadataError, setMetadataError] = useState(false)
    const [metadataRetryable, setMetadataRetryable] = useState(false)
    const [metadataRetryCount, setMetadataRetryCount] = useState(0)
    const [metadataRequestKey, setMetadataRequestKey] = useState(0)

    // File error and retry states
    const [fileError, setFileError] = useState(false)
    const [fileRetryable, setFileRetryable] = useState(false)
    const [fileRetryCount, setFileRetryCount] = useState(0)
    const [fileRequestKey, setFileRequestKey] = useState(0)

    const fileInputRef = useRef<HTMLInputElement>(null)

    const [metadataRetry, setMetadataRetry] = useState(0)
    const [fileRetry, setFileRetry] = useState(0)

    /**
     * Determines whether an error should trigger an automatic retry.
     *
     * Network errors, timeouts, rate limits and server errors
     * are considered temporary.
     *
     * Client errors such as 400, 401, 403 and 404 are not retried.
     */
    const isRetryableError = (error: unknown): boolean => {
        if (!axios.isAxiosError(error)) {
            return false
        }

        const status = error.response?.status

        if (!status) {
            return true
        }

        return status === 408 || status === 429 || status >= 500
    }

    /**
     * Extracts a readable error message from an Axios error.
     */
    const getErrorMessage = (error: unknown, fallback: string): string => {
        if (axios.isAxiosError(error)) {
            const responseData = error.response?.data as { message?: string; detail?: string } | string | undefined

            if (typeof responseData === 'string') {
                return responseData
            }

            return responseData?.message || responseData?.detail || fallback
        }

        return fallback
    }

    /**
     * Loads poster metadata.
     *
     * This request is independent of the file download.
     * A failure here does not cause the entire page to reload.
     */
    useEffect(() => {
        const controller = new AbortController()

        const loadMetadata = async () => {
            try {
                setMetadataError(false)
                setMetadataRetryable(false)

                const response = await axios.get<IClassSchedulePoster>(CLASS_POSTER_URL, {
                    signal: controller.signal,
                    headers: {
                        Authorization: `Bearer ${userJwt ?? ''}`
                    }
                })

                if (controller.signal.aborted) {
                    return
                }

                setPoster(response.data)
                setSeason(String(response.data.season))
                setMetadataRetryCount(0)
            } catch (error) {
                if (controller.signal.aborted || axios.isCancel(error)) {
                    return
                }

                // No poster has been configured.
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    setPoster(null)
                    setPosterUrl(null)
                    setSeason('')
                    setMetadataError(false)
                    setMetadataRetryable(false)
                    setMetadataRetryCount(0)

                    return
                }

                setMetadataError(true)
                setMetadataRetryable(isRetryableError(error))
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadMetadata()

        return () => {
            controller.abort()
        }
    }, [userJwt, metadataRetry, metadataRequestKey])

    /**
     * Automatically retries metadata requests.
     *
     * There is a maximum of 3 retries with a 5-second delay.
     */
    useEffect(() => {
        if (!metadataError || !metadataRetryable || metadataRetryCount >= MAX_RETRIES) {
            return
        }

        const timeout = window.setTimeout(() => {
            setMetadataRetryCount((previous) => previous + 1)
        }, RETRY_DELAY)

        return () => {
            window.clearTimeout(timeout)
        }
    }, [metadataError, metadataRetryable, metadataRetryCount])

    /**
     * Loads the actual poster file.
     *
     * This request only runs when metadata has been successfully loaded.
     */
    useEffect(() => {
        const controller = new AbortController()
        let objectUrl: string | null = null

        if (!poster) {
            setPosterUrl(null)
            setFileLoading(false)
            setFileError(false)
            setFileRetryable(false)
            setFileRetryCount(0)

            return () => {
                controller.abort()
            }
        }

        const loadFile = async () => {
            setFileLoading(true)
            setFileError(false)
            setFileRetryable(false)
            setPosterUrl(null)

            try {
                const response = await axios.get<Blob>(`${CLASS_POSTER_URL}/file`, {
                    responseType: 'blob',
                    signal: controller.signal,
                    headers: {
                        Authorization: `Bearer ${userJwt ?? ''}`
                    }
                })

                if (controller.signal.aborted) {
                    return
                }

                objectUrl = URL.createObjectURL(response.data)

                setPosterUrl(objectUrl)
                setFileRetryCount(0)
            } catch (error) {
                if (controller.signal.aborted || axios.isCancel(error)) {
                    return
                }

                setFileError(true)
                setFileRetryable(isRetryableError(error))
            } finally {
                if (!controller.signal.aborted) {
                    setFileLoading(false)
                }
            }
        }

        void loadFile()

        return () => {
            controller.abort()

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl)
            }
        }
    }, [poster, userJwt, fileRetry, fileRequestKey])

    /**
     * Automatically retries file download.
     *
     * Metadata is not requested again.
     */
    useEffect(() => {
        if (!fileError || !fileRetryable || fileRetryCount >= MAX_RETRIES) {
            return
        }

        const timeout = window.setTimeout(() => {
            setFileRetryCount((previous) => previous + 1)
        }, RETRY_DELAY)

        return () => {
            window.clearTimeout(timeout)
        }
    }, [fileError, fileRetryable, fileRetryCount])

    /**
     * Generates a preview URL for the selected file.
     */
    useEffect(() => {
        if (!selectedFile) {
            setSelectedFileUrl(null)
            return
        }

        const url = URL.createObjectURL(selectedFile)

        setSelectedFileUrl(url)

        return () => {
            URL.revokeObjectURL(url)
        }
    }, [selectedFile])

    /**
     * Manually retries metadata loading.
     */
    const handleMetadataRetry = () => {
        setMetadataError(false)
        setMetadataRetryable(false)
        setMetadataRetryCount(0)
        setMetadataRequestKey((previous) => previous + 1)
    }

    /**
     * Manually retries poster file download.
     */
    const handleFileRetry = () => {
        setFileError(false)
        setFileRetryable(false)
        setFileRetryCount(0)
        setFileRequestKey((previous) => previous + 1)
    }

    /**
     * Handles file selection and validates its MIME type.
     */
    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null

        if (!file) {
            setSelectedFile(null)
            return
        }

        if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
            showNotification('El archivo debe ser un PDF o una imagen.', NotificationType.Error)

            event.target.value = ''
            setSelectedFile(null)

            return
        }

        setSelectedFile(file)
    }

    /**
     * Uploads a new poster.
     */
    const handleSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (saving) {
            return
        }

        const parsedSeason = Number(season)

        if (!Number.isInteger(parsedSeason) || parsedSeason <= 0) {
            showNotification('Introduce un año de temporada válido.', NotificationType.Error)
            return
        }

        if (!selectedFile) {
            showNotification('Selecciona un archivo para subir.', NotificationType.Error)
            return
        }

        const formData = new FormData()

        formData.append('season', String(parsedSeason))
        formData.append('poster', selectedFile)

        try {
            setSaving(true)

            await axios.put(CLASS_POSTER_URL, formData, {
                headers: {
                    Authorization: `Bearer ${userJwt ?? ''}`
                }
            })

            setSelectedFile(null)

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }

            // Reset retry states and request fresh metadata.
            setMetadataRetryCount(0)
            setMetadataError(false)
            setMetadataRequestKey((previous) => previous + 1)

            showNotification('El cartel de las clases se ha actualizado correctamente.', NotificationType.Success)
        } catch (error) {
            showNotification(getErrorMessage(error, 'No se ha podido actualizar el cartel.'), NotificationType.Error)
        } finally {
            setSaving(false)
        }
    }

    /**
     * Deletes the current poster.
     */
    const handleDelete = async () => {
        if (deleting) {
            return
        }

        try {
            setDeleting(true)

            await axios.delete(CLASS_POSTER_URL, {
                headers: {
                    Authorization: `Bearer ${userJwt ?? ''}`
                }
            })

            setPoster(null)
            setPosterUrl(null)
            setSeason('')
            setSelectedFile(null)

            setMetadataError(false)
            setFileError(false)
            setMetadataRetryCount(0)
            setFileRetryCount(0)

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }

            showNotification('El cartel de las clases se ha eliminado correctamente.', NotificationType.Success)
        } catch (error) {
            showNotification(getErrorMessage(error, 'No se ha podido eliminar el cartel.'), NotificationType.Error)
        } finally {
            setDeleting(false)
        }
    }

    // Authorization
    if (!isAuthorized) {
        return <Alert variant="danger">No tienes permisos para administrar la configuración de las clases.</Alert>
    }

    // Initial loading only.
    // Automatic retries do not activate this state again.
    if (loading) {
        return (
            <LoadingContainer>
                <Spinner animation="border" />
                <p>Cargando configuración de las clases...</p>
            </LoadingContainer>
        )
    }

    const previewUrl = selectedFileUrl ?? posterUrl
    const previewType = selectedFile?.type ?? poster?.fileType
    const isPdf = previewType === 'application/pdf'
    const hasPoster = poster !== null

    return (
        <PageContainer>
            <h2>Configuración de las clases</h2>

            <p>Desde esta sección puedes consultar, actualizar o eliminar el cartel informativo de las clases de niños.</p>

            {/* CURRENT POSTER */}
            <Card className="mb-4">
                <Card.Header>
                    <strong>Cartel actual</strong>
                </Card.Header>

                <Card.Body>
                    {/* METADATA ERROR */}
                    {metadataError && (
                        <Alert variant="warning">
                            <Alert.Heading>No se ha podido cargar la información del cartel.</Alert.Heading>

                            {metadataRetryable && metadataRetryCount < MAX_RETRIES ? (
                                <p className="mb-0">
                                    Reintentando automáticamente... ({metadataRetryCount + 1}/{MAX_RETRIES})
                                </p>
                            ) : (
                                <>
                                    <p>No ha sido posible recuperar la información. Puedes volver a intentarlo manualmente.</p>

                                    <Button variant="outline-warning" onClick={handleMetadataRetry}>
                                        Reintentar
                                    </Button>
                                </>
                            )}
                        </Alert>
                    )}

                    {/* CURRENT POSTER INFORMATION */}
                    {hasPoster && (
                        <>
                            <p>
                                <strong>Temporada:</strong> {poster.season}
                            </p>

                            <p>
                                <strong>Tipo de archivo:</strong> {poster.fileType}
                            </p>

                            {/* FILE LOADING */}
                            {fileLoading && (
                                <LoadingFileContainer>
                                    <Spinner animation="border" size="sm" />
                                    <span>Cargando cartel...</span>
                                </LoadingFileContainer>
                            )}

                            {/* FILE ERROR */}
                            {fileError && (
                                <Alert variant="warning">
                                    <Alert.Heading>No se ha podido descargar el cartel.</Alert.Heading>

                                    {fileRetryable && fileRetryCount < MAX_RETRIES ? (
                                        <p className="mb-0">
                                            Reintentando automáticamente... ({fileRetryCount + 1}/{MAX_RETRIES})
                                        </p>
                                    ) : (
                                        <>
                                            <p>No ha sido posible recuperar el archivo. Puedes volver a intentarlo manualmente.</p>

                                            <Button variant="outline-warning" onClick={handleFileRetry}>
                                                Volver a cargar el cartel
                                            </Button>
                                        </>
                                    )}
                                </Alert>
                            )}

                            {/* FILE PREVIEW */}
                            {posterUrl && !fileLoading && (
                                <PreviewContainer>
                                    {poster.fileType === 'application/pdf' ? (
                                        <iframe src={posterUrl} title="Cartel actual de las clases" />
                                    ) : poster.fileType.startsWith('image/') ? (
                                        <img src={posterUrl} alt="Cartel actual de las clases" />
                                    ) : (
                                        <Alert variant="warning">No se puede previsualizar este tipo de archivo.</Alert>
                                    )}
                                </PreviewContainer>
                            )}

                            <div className="d-flex justify-content-end mt-3">
                                <Button variant="outline-danger" onClick={() => void handleDelete()} disabled={deleting}>
                                    {deleting ? (
                                        <>
                                            <Spinner size="sm" className="me-2" />
                                            Eliminando...
                                        </>
                                    ) : (
                                        'Eliminar cartel'
                                    )}
                                </Button>
                            </div>
                        </>
                    )}

                    {/* NO POSTER */}
                    {!hasPoster && !metadataError && (
                        <Alert variant="info" className="mb-0">
                            Actualmente no hay ningún cartel configurado.
                        </Alert>
                    )}
                </Card.Body>
            </Card>

            {/* UPLOAD / UPDATE POSTER */}
            <Card>
                <Card.Header>
                    <strong>{hasPoster ? 'Actualizar cartel' : 'Añadir cartel'}</strong>
                </Card.Header>

                <Card.Body>
                    <Form onSubmit={(event) => void handleSave(event)}>
                        <Row>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Temporada (año inicial)</Form.Label>

                                    <Form.Control
                                        type="number"
                                        min="1"
                                        step="1"
                                        placeholder="Ej. 2026"
                                        value={season}
                                        onChange={(event) => {
                                            setSeason(event.target.value)
                                        }}
                                        required
                                    />

                                    <Form.Text className="text-muted">Año en el que comienza la temporada.</Form.Text>
                                </Form.Group>
                            </Col>

                            <Col md={8}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Cartel (PDF o imagen)</Form.Label>

                                    <Form.Control ref={fileInputRef} type="file" accept="application/pdf,image/*" onChange={handleFileChange} required />

                                    <Form.Text className="text-muted">Selecciona el nuevo cartel que quieres publicar.</Form.Text>
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* SELECTED FILE PREVIEW */}
                        {selectedFile && selectedFileUrl && (
                            <div className="mb-3">
                                <h5>Vista previa del nuevo cartel</h5>

                                <PreviewContainer>
                                    {isPdf ? (
                                        <iframe src={previewUrl ?? undefined} title="Vista previa del nuevo cartel" />
                                    ) : (
                                        <img src={previewUrl ?? undefined} alt="Vista previa del nuevo cartel" />
                                    )}
                                </PreviewContainer>

                                <p className="mt-2 text-muted">Archivo seleccionado: {selectedFile.name}</p>
                            </div>
                        )}

                        <div className="d-flex justify-content-end">
                            <Button type="submit" variant="primary" disabled={saving || !selectedFile}>
                                {saving ? (
                                    <>
                                        <Spinner size="sm" className="me-2" />
                                        Guardando...
                                    </>
                                ) : (
                                    'Guardar cartel'
                                )}
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </PageContainer>
    )
}

const PageContainer = styled.div`
    padding: 1.5rem;

    h2 {
        margin-bottom: 1rem;
    }
`

const LoadingContainer = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
    gap: 1rem;
`

const LoadingFileContainer = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 2rem;
`

const PreviewContainer = styled.div`
    width: 100%;
    min-height: 250px;
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
    background: #f5f5f5;
    border-radius: 8px;

    img {
        max-width: 100%;
        max-height: 650px;
        object-fit: contain;
    }

    iframe {
        width: 100%;
        height: 650px;
        border: none;
    }
`

export default KidsClassConfigPage
