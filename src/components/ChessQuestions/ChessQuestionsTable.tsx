import { useEffect, useMemo, useState, useCallback } from 'react'
import type { Dispatch, SetStateAction } from 'react'

import { useTable, useSortBy, useGlobalFilter, usePagination } from 'react-table'

import type { Column, CellProps } from 'react-table'

import { Button, Table, Spinner, OverlayTrigger, Tooltip } from 'react-bootstrap'

import { BsTrash3, BsEye, BsEyeSlash, BsQuestionCircle, BsArchive, BsArchiveFill, BsChevronDown, BsChevronUp, BsEnvelope } from 'react-icons/bs'
import axios from 'axios'
import { format, isValid } from 'date-fns'
import styled from 'styled-components'

import { IChessQuestion, IChessQuestionsList } from '../../utility/CustomAxios'

import { CHESS_QUESTION_CHANGE_SEEN_STATE, CHESS_QUESTION_CHANGE_ARCHIVED_STATE, CHESS_QUESTION_DELETE } from '../../resources/server_urls'

import { useAppSelector } from '../../store/hooks'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { NotificationType } from 'components/Common/hooks/useNotification'

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const updateLoadingRows = (setter: Dispatch<SetStateAction<Set<number>>>, id: number, loading: boolean): void => {
    setter((previous) => {
        const next = new Set(previous)

        if (loading) {
            next.add(id)
        } else {
            next.delete(id)
        }

        return next
    })
}

// -----------------------------------------------------------------------------
// Styled components
// -----------------------------------------------------------------------------

const TableControls = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding-bottom: 1rem;

    @media (max-width: 576px) {
        align-items: stretch;
        flex-direction: column;
        gap: 0.85rem;
    }
`

const ArchivedFilterLabel = styled.label`
    display: flex;
    align-items: center;
    gap: 0.6rem;
    cursor: pointer;
    margin-bottom: 0;
    min-height: 42px;

    input {
        width: 18px;
        height: 18px;
        cursor: pointer;
    }
`

const SearchContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex: 1;
    min-width: 220px;

    input {
        width: 100%;
        min-width: 0;
        padding: 0.6rem 0.75rem;
        border: 1px solid #ced4da;
        border-radius: 6px;
        font-size: 0.95rem;

        &:focus {
            outline: none;
            border-color: #80bdff;
            box-shadow: 0 0 0 0.15rem rgba(0, 123, 255, 0.15);
        }
    }

    @media (max-width: 576px) {
        align-items: stretch;
        flex-direction: column;
        min-width: 0;
    }
`

const FilterInputLabel = styled.label`
    white-space: nowrap;
    margin-bottom: 0;

    @media (max-width: 576px) {
        white-space: normal;
    }
`

const AmountRegistersBox = styled.div`
    color: #6c757d;
    font-size: 0.9rem;
    white-space: nowrap;

    @media (max-width: 576px) {
        padding-left: 0;
    }
`

const DesktopTableWrapper = styled.div`
    width: 100%;
    overflow-x: auto;

    table {
        min-width: 950px;
        margin-bottom: 0;
    }

    th,
    td {
        vertical-align: middle;
    }

    td {
        overflow-wrap: anywhere;
    }

    th {
        white-space: nowrap;
    }

    @media (max-width: 767px) {
        display: none;
    }
`

const MobileQuestionsList = styled.div`
    display: none;

    @media (max-width: 767px) {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
`

const QuestionCard = styled.article`
    min-width: 0;
    padding: 1rem;
    background: #fff;
    border: 1px solid #dee2e6;
    border-radius: 10px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
`

const QuestionCardHeader = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid #e9ecef;
    min-width: 0;
`

const QuestionCardEmail = styled.div`
    font-size: 0.95rem;
    font-weight: 600;
    color: #343a40;
    overflow-wrap: anywhere;
`

const QuestionCardTopic = styled.div`
    font-size: 1.05rem;
    font-weight: 700;
    color: #212529;
    overflow-wrap: anywhere;
`

const QuestionCardMeta = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
    color: #6c757d;
    font-size: 0.83rem;
`

const MobileCardLabel = styled.div`
    color: #6c757d;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 0.3rem;
`

const QuestionCardMessage = styled.div`
    margin: 0.9rem 0;
    color: #343a40;
    font-size: 0.93rem;
    line-height: 1.55;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
`

const MessageText = styled.div<{ $expanded: boolean }>`
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: ${({ $expanded }) => ($expanded ? 'unset' : '4')};
    overflow: hidden;
    overflow-wrap: anywhere;
`

const ExpandMessageButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.35rem 0;
    margin-top: 0.35rem;
    border: none;
    background: transparent;
    color: #0d6efd;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }

    &:focus-visible {
        outline: 2px solid #0d6efd;
        outline-offset: 3px;
    }
`

const QuestionCardActions = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.6rem;
    padding-top: 0.85rem;
    border-top: 1px solid #e9ecef;

    button {
        min-width: 0;
        min-height: 46px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        padding: 0.4rem;
    }

    @media (max-width: 360px) {
        gap: 0.35rem;

        button {
            padding: 0.25rem;
        }
    }
`
const EmptyState = styled.div`
    padding: 2rem 1rem;
    text-align: center;
    color: #6c757d;
    background: #f8f9fa;
    border: 1px dashed #ced4da;
    border-radius: 8px;
`

const PaginationContainer = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 1rem;

    @media (max-width: 576px) {
        align-items: stretch;
        flex-direction: column;
    }
`

const PaginationButtons = styled.div`
    display: flex;
    gap: 0.5rem;

    button {
        min-height: 42px;
        min-width: 100px;
    }

    @media (max-width: 400px) {
        button {
            flex: 1;
            min-width: 0;
        }
    }
`

const PageSizeControl = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;

    select {
        min-height: 40px;
        padding: 0.35rem 0.6rem;
        border: 1px solid #ced4da;
        border-radius: 6px;
        background: white;
    }

    @media (max-width: 576px) {
        justify-content: space-between;

        select {
            flex: 1;
            max-width: 120px;
        }
    }
`

// -----------------------------------------------------------------------------
// Table cells
// -----------------------------------------------------------------------------

const FormattedDateCell = ({ value }: CellProps<IChessQuestion>): React.JSX.Element => {
    if (!value) {
        return <span>-</span>
    }

    const date = new Date(value as string | number)

    if (!isValid(date)) {
        return <span>-</span>
    }

    return <span>{format(date, 'dd-MM-yyyy - HH:mm')}</span>
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

interface ChessQuestionsTableProps {
    data: IChessQuestionsList
}

type QuestionStateAction = 'seen' | 'archived'

const ChessQuestionsTable = ({ data: initialData }: ChessQuestionsTableProps): React.JSX.Element => {
    const [data, setData] = useState<IChessQuestion[]>([])

    const [loadingSeenRows, setLoadingSeenRows] = useState<Set<number>>(() => new Set())

    const [loadingArchivedRows, setLoadingArchivedRows] = useState<Set<number>>(() => new Set())

    const [deletingRows, setDeletingRows] = useState<Set<number>>(() => new Set())

    const [expandedMessages, setExpandedMessages] = useState<Set<number>>(() => new Set())

    const [showArchived, setShowArchived] = useState<boolean>(false)
    const [searchInput, setSearchInput] = useState<string>('')
    const [globalFilter, setGlobalFilter] = useState<string | undefined>()

    const { showNotification } = useNotificationContext()
    const userJwt = useAppSelector<string | null>((state) => state.users.jwt)

    const handleReplyByEmail = useCallback((question: IChessQuestion): void => {
        const subject = `Re: ${question.topic || 'Consulta recibida a través de la web'}`

        const body = ['Hola,', '', 'En respuesta a tu consulta:', '', `"${question.message}"`, '', 'Un saludo.'].join('\n')

        const mailtoUrl = `mailto:${encodeURIComponent(question.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

        window.location.href = mailtoUrl
    }, [])

    // -------------------------------------------------------------------------
    // Sincronizar los datos recibidos del componente padre
    // -------------------------------------------------------------------------

    useEffect(() => {
        setData(initialData.chessQuestionList)
    }, [initialData])

    // -------------------------------------------------------------------------
    // Filtrar mensajes archivados
    // -------------------------------------------------------------------------

    const visibleData = useMemo(() => (showArchived ? data : data.filter((question) => !question.archived)), [data, showArchived])

    // -------------------------------------------------------------------------
    // Búsqueda con debounce
    // -------------------------------------------------------------------------

    useEffect(() => {
        const timeout = setTimeout(() => {
            setGlobalFilter(searchInput.trim() || undefined)
        }, 300)

        return () => {
            clearTimeout(timeout)
        }
    }, [searchInput])

    // -------------------------------------------------------------------------
    // Cambiar estado visto / archivado
    // -------------------------------------------------------------------------

    const changeQuestionState = useCallback(
        async (id: number, action: QuestionStateAction): Promise<void> => {
            const isSeenAction = action === 'seen'

            const loadingSetter = isSeenAction ? setLoadingSeenRows : setLoadingArchivedRows

            updateLoadingRows(loadingSetter, id, true)

            try {
                const response = await axios.post<IChessQuestion>(
                    isSeenAction ? CHESS_QUESTION_CHANGE_SEEN_STATE : CHESS_QUESTION_CHANGE_ARCHIVED_STATE,
                    { id },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${userJwt ?? ''}`
                        }
                    }
                )

                setData((previousData) => previousData.map((question) => (question.id === id ? response.data : question)))

                showNotification(
                    isSeenAction ? 'Se ha cambiado correctamente.' : 'Se ha cambiado correctamente el estado de archivado.',
                    NotificationType.Success
                )
            } catch (error: unknown) {
                const message = axios.isAxiosError(error) ? error.message : 'Error inesperado'

                showNotification(isSeenAction ? `Ha habido un error: ${message}` : `Ha habido un error al archivar: ${message}`, NotificationType.Error)
            } finally {
                updateLoadingRows(loadingSetter, id, false)
            }
        },
        [showNotification, userJwt]
    )

    const changeSeenState = useCallback((id: number) => changeQuestionState(id, 'seen'), [changeQuestionState])

    const changeArchivedState = useCallback((id: number) => changeQuestionState(id, 'archived'), [changeQuestionState])

    // -------------------------------------------------------------------------
    // Eliminar pregunta
    // -------------------------------------------------------------------------

    const handleDeleteButton = useCallback(
        async (id: number): Promise<void> => {
            updateLoadingRows(setDeletingRows, id, true)

            try {
                await axios.delete(`${CHESS_QUESTION_DELETE}/${String(id)}`, {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${userJwt ?? ''}`
                    }
                })

                setData((previousData) => previousData.filter((question) => question.id !== id))

                showNotification('Pregunta eliminada correctamente', NotificationType.Success)
            } catch (error: unknown) {
                const message = axios.isAxiosError(error) ? error.message : 'Error inesperado'

                showNotification(`Hubo un error al eliminar la pregunta: ${message}`, NotificationType.Error)
            } finally {
                updateLoadingRows(setDeletingRows, id, false)
            }
        },
        [showNotification, userJwt]
    )

    // -------------------------------------------------------------------------
    // Expandir / contraer mensajes en móvil
    // -------------------------------------------------------------------------

    const toggleMessage = useCallback((id: number): void => {
        setExpandedMessages((previous) => {
            const next = new Set(previous)

            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }

            return next
        })
    }, [])

    // -------------------------------------------------------------------------
    // Columnas de React Table
    // -------------------------------------------------------------------------

    const columns: Column<IChessQuestion>[] = useMemo(
        () => [
            {
                Header: 'Correo',
                accessor: 'email'
            },
            {
                Header: 'Fecha',
                accessor: 'date',
                Cell: FormattedDateCell
            },
            {
                Header: 'Categoría',
                accessor: 'category'
            },
            {
                Header: 'Título',
                accessor: 'topic'
            },
            {
                Header: 'Mensaje',
                accessor: 'message'
            },
            {
                Header: (
                    <>
                        Visto
                        <OverlayTrigger overlay={<Tooltip id="tooltip-seen">Verde = visto | Rojo = no visto</Tooltip>} placement="top">
                            <BsQuestionCircle
                                size={18}
                                color="gray"
                                style={{
                                    marginLeft: '5px',
                                    cursor: 'pointer'
                                }}
                            />
                        </OverlayTrigger>
                    </>
                ),
                accessor: 'seen',
                Cell: ({ row }: CellProps<IChessQuestion>) => {
                    const id = row.original.id
                    const isLoading = loadingSeenRows.has(id)
                    const isDeleting = deletingRows.has(id)

                    let buttonContent

                    if (isLoading) {
                        buttonContent = <Spinner animation="border" size="sm" />
                    } else if (row.original.seen) {
                        buttonContent = <BsEye color="green" size={25} title="Visto" />
                    } else {
                        buttonContent = <BsEyeSlash color="red" size={25} title="No visto" />
                    }

                    return (
                        <div className="d-flex w-100">
                            <Button
                                className="w-100"
                                variant="info"
                                onClick={() => {
                                    void changeSeenState(id)
                                }}
                                disabled={isLoading || isDeleting}
                                aria-label={row.original.seen ? 'Marcar como no visto' : 'Marcar como visto'}
                                title={row.original.seen ? 'Marcar como no visto' : 'Marcar como visto'}
                            >
                                {buttonContent}
                            </Button>
                        </div>
                    )
                }
            },
            {
                Header: 'Archivado',
                accessor: 'archived',
                Cell: ({ row }: CellProps<IChessQuestion>) => {
                    const id = row.original.id
                    const isLoading = loadingArchivedRows.has(id)
                    const isDeleting = deletingRows.has(id)

                    let buttonContent

                    if (isLoading) {
                        buttonContent = <Spinner animation="border" size="sm" />
                    } else if (row.original.archived) {
                        buttonContent = <BsArchiveFill color="white" size={23} title="Desarchivar mensaje" />
                    } else {
                        buttonContent = <BsArchive color="white" size={23} title="Archivar mensaje" />
                    }

                    return (
                        <div className="d-flex w-100">
                            <Button
                                className="w-100"
                                variant="secondary"
                                onClick={() => {
                                    void changeArchivedState(id)
                                }}
                                disabled={isLoading || isDeleting}
                                aria-label={row.original.archived ? 'Desarchivar mensaje' : 'Archivar mensaje'}
                                title={row.original.archived ? 'Desarchivar mensaje' : 'Archivar mensaje'}
                            >
                                {buttonContent}
                            </Button>
                        </div>
                    )
                }
            },
            {
                id: 'deleteButton',
                Header: 'Borrar',
                accessor: 'id',
                Cell: ({ row }: CellProps<IChessQuestion>) => {
                    const id = row.original.id
                    const isLoading = deletingRows.has(id)

                    const isChangingState = loadingSeenRows.has(id) || loadingArchivedRows.has(id)

                    return (
                        <div className="d-flex w-100">
                            <Button
                                className="w-100"
                                variant="danger"
                                onClick={() => {
                                    void handleDeleteButton(id)
                                }}
                                disabled={isLoading || isChangingState}
                                aria-label="Borrar pregunta"
                                title="Borrar pregunta"
                            >
                                {isLoading ? <Spinner animation="border" size="sm" /> : <BsTrash3 size={23} />}
                            </Button>
                        </div>
                    )
                }
            },
            {
                id: 'replyButton',
                Header: 'Contestar',
                accessor: 'email',
                Cell: ({ row }: CellProps<IChessQuestion>) => {
                    const question = row.original

                    return (
                        <div className="d-flex w-100">
                            <Button
                                className="w-100"
                                variant="primary"
                                onClick={() => {
                                    handleReplyByEmail(question)
                                }}
                                title={`Contestar a ${question.email}`}
                                aria-label={`Contestar por email a ${question.email}`}
                            >
                                <BsEnvelope size={20} />
                            </Button>
                        </div>
                    )
                }
            }
        ],
        [changeSeenState, changeArchivedState, handleDeleteButton, handleReplyByEmail, loadingSeenRows, loadingArchivedRows, deletingRows]
    )

    // -------------------------------------------------------------------------
    // React Table
    // -------------------------------------------------------------------------

    const {
        getTableProps,
        getTableBodyProps,
        headerGroups,
        rows,
        page,
        prepareRow,
        setGlobalFilter: setTableGlobalFilter,
        state,
        canPreviousPage,
        canNextPage,
        previousPage,
        nextPage,
        pageOptions,
        setPageSize
    } = useTable<IChessQuestion>(
        {
            columns,
            data: visibleData,
            initialState: {
                pageSize: 25
            }
        },
        useGlobalFilter,
        useSortBy,
        usePagination
    )

    // Aplicar el filtro con debounce.
    useEffect(() => {
        setTableGlobalFilter(globalFilter)
    }, [globalFilter, setTableGlobalFilter])

    // -------------------------------------------------------------------------
    // Render
    // -------------------------------------------------------------------------

    return (
        <>
            {/* Controles de búsqueda y filtros */}
            <TableControls>
                <ArchivedFilterLabel>
                    <input
                        type="checkbox"
                        checked={showArchived}
                        onChange={(event) => {
                            setShowArchived(event.target.checked)
                        }}
                    />
                    Mostrar mensajes archivados
                </ArchivedFilterLabel>

                <SearchContainer>
                    <FilterInputLabel htmlFor="filterInput">Busca mensajes:</FilterInputLabel>

                    <input
                        id="filterInput"
                        type="search"
                        value={searchInput}
                        onChange={(event) => {
                            setSearchInput(event.target.value)
                        }}
                        placeholder="Correo, título, mensaje..."
                        aria-label="Buscar preguntas"
                    />
                </SearchContainer>

                <AmountRegistersBox>
                    Total: {data.length} · Mostrando: {rows.length}
                </AmountRegistersBox>
            </TableControls>

            {/* Mensaje cuando no hay resultados */}
            {rows.length === 0 && (
                <EmptyState>{data.length === 0 ? 'No hay preguntas disponibles.' : 'No se han encontrado preguntas con los filtros actuales.'}</EmptyState>
            )}

            {rows.length > 0 && (
                <>
                    {/* ----------------------------------------------------- */}
                    {/* Vista de escritorio                                  */}
                    {/* ----------------------------------------------------- */}

                    <DesktopTableWrapper>
                        <Table striped bordered hover {...getTableProps()}>
                            <thead>
                                {headerGroups.map((headerGroup) => {
                                    const { key: headerGroupKey, ...restHeaderGroupProps } = headerGroup.getHeaderGroupProps()

                                    return (
                                        <tr key={headerGroupKey} {...restHeaderGroupProps}>
                                            {headerGroup.headers.map((column) => {
                                                const { key: columnKey, ...restColumnProps } = column.getHeaderProps(column.getSortByToggleProps())

                                                return (
                                                    <th key={columnKey} {...restColumnProps}>
                                                        {column.render('Header')}

                                                        <span>{column.isSorted ? (column.isSortedDesc ? ' 🔽' : ' 🔼') : ''}</span>
                                                    </th>
                                                )
                                            })}
                                        </tr>
                                    )
                                })}
                            </thead>

                            <tbody {...getTableBodyProps()}>
                                {page.map((row) => {
                                    prepareRow(row)

                                    const { key: rowKey, ...restRowProps } = row.getRowProps()

                                    return (
                                        <tr key={rowKey} {...restRowProps}>
                                            {row.cells.map((cell) => {
                                                const { key: cellKey, ...cellProps } = cell.getCellProps()

                                                return (
                                                    <td key={cellKey} {...cellProps}>
                                                        {cell.render('Cell')}
                                                    </td>
                                                )
                                            })}
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </Table>
                    </DesktopTableWrapper>

                    {/* ----------------------------------------------------- */}
                    {/* Vista móvil                                          */}
                    {/* ----------------------------------------------------- */}

                    <MobileQuestionsList>
                        {page.map((row) => {
                            const question = row.original
                            const id = question.id

                            const isSeenLoading = loadingSeenRows.has(id)

                            const isArchivedLoading = loadingArchivedRows.has(id)

                            const isDeleting = deletingRows.has(id)

                            const isExpanded = expandedMessages.has(id)

                            const formattedDate = new Date(question.date)
                            const validDate = isValid(formattedDate)
                            return (
                                <QuestionCard key={id}>
                                    <QuestionCardHeader>
                                        <MobileCardLabel>Correo</MobileCardLabel>

                                        <QuestionCardEmail>{question.email}</QuestionCardEmail>

                                        <QuestionCardTopic>{question.topic || 'Sin título'}</QuestionCardTopic>

                                        <QuestionCardMeta>
                                            <span>{validDate ? format(formattedDate, 'dd-MM-yyyy - HH:mm') : '-'}</span>

                                            <span>{question.category || 'Sin categoría'}</span>
                                        </QuestionCardMeta>
                                    </QuestionCardHeader>

                                    <QuestionCardMessage>
                                        <MobileCardLabel>Mensaje</MobileCardLabel>

                                        <MessageText $expanded={isExpanded}>{question.message || 'Sin mensaje'}</MessageText>

                                        {question.message.length > 180 && (
                                            <ExpandMessageButton
                                                type="button"
                                                onClick={() => {
                                                    toggleMessage(id)
                                                }}
                                                aria-expanded={isExpanded}
                                            >
                                                {isExpanded ? (
                                                    <>
                                                        Leer menos
                                                        <BsChevronUp />
                                                    </>
                                                ) : (
                                                    <>
                                                        Leer más
                                                        <BsChevronDown />
                                                    </>
                                                )}
                                            </ExpandMessageButton>
                                        )}
                                    </QuestionCardMessage>

                                    <QuestionCardActions>
                                        <Button
                                            variant="info"
                                            onClick={() => {
                                                void changeSeenState(id)
                                            }}
                                            disabled={isSeenLoading || isDeleting}
                                            aria-label={question.seen ? 'Marcar como no visto' : 'Marcar como visto'}
                                            title={question.seen ? 'Marcar como no visto' : 'Marcar como visto'}
                                        >
                                            {isSeenLoading ? (
                                                <Spinner animation="border" size="sm" />
                                            ) : question.seen ? (
                                                <BsEye color="green" size={22} />
                                            ) : (
                                                <BsEyeSlash color="red" size={22} />
                                            )}
                                        </Button>

                                        <Button
                                            variant="secondary"
                                            onClick={() => {
                                                void changeArchivedState(id)
                                            }}
                                            disabled={isArchivedLoading || isDeleting}
                                            aria-label={question.archived ? 'Desarchivar mensaje' : 'Archivar mensaje'}
                                            title={question.archived ? 'Desarchivar mensaje' : 'Archivar mensaje'}
                                        >
                                            {isArchivedLoading ? (
                                                <Spinner animation="border" size="sm" />
                                            ) : question.archived ? (
                                                <BsArchiveFill size={21} />
                                            ) : (
                                                <BsArchive size={21} />
                                            )}
                                        </Button>

                                        <Button
                                            variant="danger"
                                            onClick={() => {
                                                void handleDeleteButton(id)
                                            }}
                                            disabled={isDeleting || isSeenLoading || isArchivedLoading}
                                            aria-label="Borrar pregunta"
                                            title="Borrar pregunta"
                                        >
                                            {isDeleting ? <Spinner animation="border" size="sm" /> : <BsTrash3 size={21} />}
                                        </Button>
                                        <Button
                                            variant="primary"
                                            onClick={() => {
                                                handleReplyByEmail(question)
                                            }}
                                            aria-label={`Contestar por email a ${question.email}`}
                                            title="Contestar por email"
                                        >
                                            <BsEnvelope size={21} />
                                        </Button>
                                    </QuestionCardActions>
                                </QuestionCard>
                            )
                        })}
                    </MobileQuestionsList>

                    {/* ----------------------------------------------------- */}
                    {/* Paginación                                           */}
                    {/* ----------------------------------------------------- */}

                    <PaginationContainer>
                        <div>
                            Página {pageOptions.length === 0 ? 0 : state.pageIndex + 1} de {pageOptions.length}
                        </div>

                        <PaginationButtons>
                            <Button variant="secondary" disabled={!canPreviousPage} onClick={previousPage}>
                                Anterior
                            </Button>

                            <Button variant="secondary" disabled={!canNextPage} onClick={nextPage}>
                                Siguiente
                            </Button>
                        </PaginationButtons>

                        <PageSizeControl>
                            <label htmlFor="pageSize" className="mb-0">
                                Mostrar por página:
                            </label>

                            <select
                                id="pageSize"
                                value={state.pageSize}
                                onChange={(event) => {
                                    setPageSize(Number(event.target.value))
                                }}
                            >
                                {[25, 50, 100].map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                        </PageSizeControl>
                    </PaginationContainer>
                </>
            )}
        </>
    )
}

export default ChessQuestionsTable
