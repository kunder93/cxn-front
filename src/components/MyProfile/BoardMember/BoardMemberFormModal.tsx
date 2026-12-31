import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import axios from 'axios'
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap'
import styled from 'styled-components'

import { BOARD_OF_DIRECTORS_URL } from 'resources/server_urls'
import { useAppSelector } from 'store/hooks'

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

interface BoardMemberFormModalProps {
    show: boolean
    onHide: () => void
    userFullName: string
}

const StyledModal = styled(Modal)`
    .modal-dialog {
        max-width: 650px;
        margin-left: auto;
        margin-right: auto;
    }

    .modal-content {
        max-height: calc(100vh - 2rem);
        border: none;
        border-radius: 12px;
        overflow: hidden;
    }

    .modal-header {
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid #e9ecef;
    }

    .modal-title {
        font-size: 1.2rem;
        font-weight: 600;
    }

    .modal-body {
        padding: 1.5rem;
        overflow-y: auto;
    }

    .modal-footer {
        border-top: 1px solid #e9ecef;
    }

    @media (max-width: 576px) {
        .modal-dialog {
            margin: 0.5rem;
        }

        .modal-content {
            max-height: calc(100vh - 1rem);
        }

        .modal-header {
            padding: 1rem;
        }

        .modal-title {
            font-size: 1.05rem;
        }

        .modal-body {
            padding: 1rem;
        }
    }
`

const PreviewContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    max-height: 260px;
    min-height: 120px;
    margin-bottom: 1rem;
    background-color: #f5f5f5;
    border-radius: 8px;
    overflow: hidden;

    img {
        display: block;
        width: 100%;
        max-height: 260px;
        object-fit: contain;
        object-position: center;
    }

    @media (max-width: 576px) {
        max-height: 200px;
        min-height: 100px;

        img {
            max-height: 200px;
        }
    }
`

const FormDescription = styled.p`
    color: #6c757d;
    font-size: 0.95rem;
    line-height: 1.5;
    margin-bottom: 1.25rem;
`

const FormActions = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.5rem;

    @media (max-width: 576px) {
        flex-direction: column-reverse;

        button {
            width: 100%;
            min-height: 42px;
        }
    }
`

const getBoardMembers = (data: IBoardOfDirectors): IBoardMember[] =>
    [data.presidente, data.secretario, data.tesorero, ...data.vocales].filter((item): item is IBoardMember => item !== null)

const BoardMemberFormModal = ({ show, onHide, userFullName }: BoardMemberFormModalProps): React.JSX.Element => {
    const userJwt = useAppSelector((state) => state.users.jwt)

    const [member, setMember] = useState<IBoardMember | null>(null)
    const [description, setDescription] = useState('')
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
    const [imageVersion, setImageVersion] = useState<number>(0)

    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    /**
     * Retrieves the public information of the authenticated board member.
     */
    useEffect(() => {
        if (!show) {
            return
        }

        const controller = new AbortController()

        const loadMember = async (): Promise<void> => {
            try {
                setLoading(true)
                setError(null)
                setSuccess(false)
                setSelectedImage(null)

                const response = await axios.get<IBoardOfDirectors>(BOARD_OF_DIRECTORS_URL, {
                    signal: controller.signal,
                    headers: {
                        Authorization: `Bearer ${userJwt}`
                    }
                })

                if (controller.signal.aborted) {
                    return
                }

                const boardMembers = getBoardMembers(response.data)

                const currentMember = boardMembers.find((item) => item.fullName.trim() === userFullName.trim())

                if (!currentMember) {
                    setMember(null)
                    setError('No se ha encontrado la información pública de tu cargo directivo.')
                    return
                }

                setMember(currentMember)
                setDescription(currentMember.description ?? '')
                setImageVersion(Date.now())
            } catch (exception) {
                if (controller.signal.aborted || axios.isCancel(exception)) {
                    return
                }

                console.error('Error retrieving board member information:', exception)

                setError('No se ha podido recuperar tu información pública.')
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadMember()

        return () => {
            controller.abort()
        }
    }, [show, userJwt, userFullName])

    /**
     * Generates and releases the preview URL of the selected image.
     */
    useEffect(() => {
        if (!selectedImage) {
            setSelectedImageUrl(null)
            return
        }

        const imageUrl = URL.createObjectURL(selectedImage)

        setSelectedImageUrl(imageUrl)

        return () => {
            URL.revokeObjectURL(imageUrl)
        }
    }, [selectedImage])

    /**
     * Handles image selection and validates its MIME type.
     */
    const handleImageChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const image = event.target.files?.[0] ?? null

        setSuccess(false)

        if (!image) {
            setSelectedImage(null)
            return
        }

        if (!image.type.startsWith('image/')) {
            setError('El archivo seleccionado debe ser una imagen.')
            event.target.value = ''
            setSelectedImage(null)
            return
        }

        setError(null)
        setSelectedImage(image)
    }

    /**
     * Retrieves the updated member information from the backend.
     */
    const refreshMember = async (): Promise<void> => {
        const response = await axios.get<IBoardOfDirectors>(BOARD_OF_DIRECTORS_URL, {
            headers: {
                Authorization: `Bearer ${userJwt}`
            }
        })

        const boardMembers = getBoardMembers(response.data)

        const updatedMember = boardMembers.find((item) => item.fullName.trim() === userFullName.trim())

        if (!updatedMember) {
            throw new Error('No se ha encontrado el directivo actualizado.')
        }

        setMember(updatedMember)
        setDescription(updatedMember.description ?? '')

        // Evita que el navegador reutilice la imagen anterior desde caché.
        setImageVersion(Date.now())

        // La nueva imagen ya está disponible desde el backend.
        setSelectedImage(null)
    }

    /**
     * Updates the authenticated board member's public information.
     */
    const handleSave = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()

        if (saving || !member) {
            return
        }

        const formData = new FormData()

        formData.append('description', description)

        if (selectedImage) {
            formData.append('image', selectedImage)
        }

        try {
            setSaving(true)
            setError(null)
            setSuccess(false)

            await axios.put(BOARD_OF_DIRECTORS_URL, formData, {
                headers: {
                    Authorization: `Bearer ${userJwt}`
                }
            })

            setMember((previous) =>
                previous
                    ? {
                          ...previous,
                          description
                      }
                    : null
            )

            // Si se ha cambiado la imagen, recuperamos la URL actualizada.
            if (selectedImage) {
                try {
                    await refreshMember()
                } catch (refreshException) {
                    // El PUT ya ha terminado correctamente.
                    // Conservamos la previsualización local si falla el GET.
                    console.error('Error refreshing updated board member information:', refreshException)
                }
            }

            setSuccess(true)
        } catch (exception) {
            console.error('Error updating board member information:', exception)

            let errorMessage = 'No se ha podido actualizar tu información pública.'

            if (axios.isAxiosError(exception)) {
                const responseData = exception.response?.data as { message?: string; detail?: string } | string | undefined

                if (typeof responseData === 'string') {
                    errorMessage = responseData
                } else if (responseData?.message || responseData?.detail) {
                    errorMessage = responseData.message ?? responseData.detail ?? errorMessage
                }
            }

            setError(errorMessage)
        } finally {
            setSaving(false)
        }
    }

    const handleClose = (): void => {
        if (saving) {
            return
        }

        setSelectedImage(null)
        setError(null)
        setSuccess(false)
        onHide()
    }

    const previewImage = selectedImageUrl ?? (member?.image ? `${member.image}${member.image.includes('?') ? '&' : '?'}v=${String(imageVersion)}` : null)

    return (
        <StyledModal show={show} onHide={handleClose} centered backdrop={saving ? 'static' : true}>
            <Modal.Header closeButton={!saving}>
                <Modal.Title>Información pública de directivo</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {loading ? (
                    <div className="d-flex flex-column align-items-center py-4">
                        <Spinner animation="border" />
                        <p className="mt-3 mb-0">Cargando información pública...</p>
                    </div>
                ) : error && !member ? (
                    <Alert variant="danger">{error}</Alert>
                ) : member ? (
                    <>
                        <FormDescription>
                            Desde aquí puedes consultar y actualizar la descripción y la imagen que se muestran en la sección pública de la junta directiva.
                        </FormDescription>

                        <Form onSubmit={(event) => void handleSave(event)}>
                            <Form.Group className="mb-3">
                                <Form.Label>Nombre</Form.Label>

                                <Form.Control type="text" value={member.fullName} disabled />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Descripción pública</Form.Label>

                                <Form.Control
                                    as="textarea"
                                    rows={5}
                                    placeholder="Escribe una descripción sobre ti y tu labor en la directiva..."
                                    value={description}
                                    onChange={(event) => {
                                        setDescription(event.target.value)
                                        setSuccess(false)
                                    }}
                                    disabled={saving}
                                />

                                <Form.Text className="text-muted">Esta descripción será visible públicamente en la sección de la junta directiva.</Form.Text>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Imagen pública</Form.Label>

                                {previewImage ? (
                                    <PreviewContainer>
                                        <img src={previewImage} alt="Imagen pública del directivo" />
                                    </PreviewContainer>
                                ) : (
                                    <Alert variant="info">Actualmente no tienes ninguna imagen pública configurada.</Alert>
                                )}

                                <Form.Control type="file" accept="image/*" onChange={handleImageChange} disabled={saving} />

                                <Form.Text className="text-muted">Selecciona una imagen para sustituir la imagen pública actual.</Form.Text>
                            </Form.Group>

                            {error && <Alert variant="danger">{error}</Alert>}

                            {success && <Alert variant="success">Tu información pública se ha actualizado correctamente.</Alert>}

                            <FormActions>
                                <Button variant="secondary" onClick={handleClose} disabled={saving}>
                                    Cerrar
                                </Button>

                                <Button type="submit" variant="primary" disabled={saving}>
                                    {saving ? (
                                        <>
                                            <Spinner animation="border" size="sm" className="me-2" />
                                            Guardando...
                                        </>
                                    ) : (
                                        'Guardar cambios'
                                    )}
                                </Button>
                            </FormActions>
                        </Form>
                    </>
                ) : null}
            </Modal.Body>
        </StyledModal>
    )
}

export default BoardMemberFormModal
