import { useEffect, useMemo, useState, useCallback } from 'react'
import { Column, useTable, useSortBy, useGlobalFilter, useRowSelect, CellProps } from 'react-table'
import { Button, Table, Spinner, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { BsTrash3, BsEye, BsEyeSlash, BsQuestionCircle, BsArchive, BsArchiveFill } from 'react-icons/bs'
import axios from 'axios'
import { format } from 'date-fns'
import { IChessQuestion, IChessQuestionsList } from '../../utility/CustomAxios'
import { CHESS_QUESTION_CHANGE_SEEN_STATE, CHESS_QUESTION_CHANGE_ARCHIVED_STATE, CHESS_QUESTION_DELETE } from '../../resources/server_urls'
import styled from 'styled-components'
import { useAppSelector } from '../../store/hooks'
import { useNotificationContext } from 'components/Common/NotificationContext'
import { NotificationType } from 'components/Common/hooks/useNotification'

const FormattedDateCell = ({ value }: CellProps<IChessQuestion>): React.JSX.Element => {
    if (!value) {
        return <span>-</span>
    }

    const formattedDate = format(new Date(value as string), 'dd-MM-yyyy - HH:mm')
    return <span>{formattedDate}</span>
}

const TableFilterContainer = styled.div`
    display: flex;
    flex-direction: row;
    align-items: baseline;
    padding-bottom: 0.5em;
    flex-wrap: wrap;
    gap: 1em;
`

const AmountRegistersBox = styled.div`
    padding-left: 2em;
`

const FilterInputLabel = styled.label`
    padding-right: 1em;
`

const ArchivedFilterLabel = styled.label`
    display: flex;
    align-items: center;
    gap: 0.5em;
    cursor: pointer;
    margin-bottom: 0;
`

interface ChessQuestionsTableProps {
    data: IChessQuestionsList
}

const ChessQuestionsTable = ({ data: initialData }: ChessQuestionsTableProps): React.JSX.Element => {
    const [data, setData] = useState<IChessQuestion[]>([])
    const [loadingRows, setLoadingRows] = useState<number[]>([])
    const [deletingRows, setDeletingRows] = useState<number[]>([])
    const [showArchived, setShowArchived] = useState<boolean>(false)

    const { showNotification } = useNotificationContext()
    const userJwt = useAppSelector<string | null>((state) => state.users.jwt)

    useEffect(() => {
        setData(initialData.chessQuestionList)
    }, [initialData])

    // Mostrar u ocultar los mensajes archivados
    const visibleData = useMemo(() => (showArchived ? data : data.filter((question) => !question.archived)), [data, showArchived])

    // Eliminar pregunta
    const handleDeleteButton = useCallback(
        (id: number, onDeleteSuccess: (id: number) => void) => {
            axios
                .delete(`${CHESS_QUESTION_DELETE}/${id.toString()}`, {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${userJwt ?? ''}`
                    }
                })
                .then(() => {
                    onDeleteSuccess(id)
                    showNotification('Pregunta eliminada correctamente', NotificationType.Success)
                })
                .catch((error: unknown) => {
                    if (axios.isAxiosError(error)) {
                        showNotification('Hubo un error al eliminar la pregunta: ' + error.message, NotificationType.Error)
                    } else {
                        showNotification('Hubo un error al eliminar la pregunta', NotificationType.Error)
                    }
                })
        },
        [showNotification, userJwt]
    )

    const handleDeleteButtonWrapper = useCallback(
        (id: number) => {
            setDeletingRows((prev) => [...prev, id])

            handleDeleteButton(id, (deletedId) => {
                setData((prevData) => prevData.filter((question) => question.id !== deletedId))
                setDeletingRows((prev) => prev.filter((rowId) => rowId !== id))
            })
        },
        [handleDeleteButton]
    )

    // Cambiar estado visto/no visto
    const changeSeenState = useCallback(
        (id: number) => {
            setLoadingRows((prev) => [...prev, id])

            axios
                .post<IChessQuestion>(
                    CHESS_QUESTION_CHANGE_SEEN_STATE,
                    { id },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${userJwt ?? ''}`
                        }
                    }
                )
                .then((response) => {
                    setData((prevData) => prevData.map((question) => (question.id === id ? response.data : question)))

                    showNotification('Se ha cambiado correctamente.', NotificationType.Success)
                })
                .catch((error: unknown) => {
                    if (axios.isAxiosError(error)) {
                        showNotification('Ha habido un error: ' + error.message, NotificationType.Error)
                    } else {
                        showNotification('Ha habido un error', NotificationType.Error)
                    }
                })
                .finally(() => {
                    setLoadingRows((prev) => prev.filter((rowId) => rowId !== id))
                })
        },
        [showNotification, userJwt]
    )

    // Cambiar estado archivado/no archivado
    const changeArchivedState = useCallback(
        (id: number) => {
            setLoadingRows((prev) => [...prev, id])

            axios
                .post<IChessQuestion>(
                    CHESS_QUESTION_CHANGE_ARCHIVED_STATE,
                    { id },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${userJwt ?? ''}`
                        }
                    }
                )
                .then((response) => {
                    setData((prevData) => prevData.map((question) => (question.id === id ? response.data : question)))

                    showNotification('Se ha cambiado correctamente el estado de archivado.', NotificationType.Success)
                })
                .catch((error: unknown) => {
                    if (axios.isAxiosError(error)) {
                        showNotification('Ha habido un error al archivar: ' + error.message, NotificationType.Error)
                    } else {
                        showNotification('Ha habido un error al archivar', NotificationType.Error)
                    }
                })
                .finally(() => {
                    setLoadingRows((prev) => prev.filter((rowId) => rowId !== id))
                })
        },
        [showNotification, userJwt]
    )

    // Columnas de la tabla
    const columns: Column<IChessQuestion>[] = useMemo(
        () => [
            { Header: 'Correo', accessor: 'email' },
            {
                Header: 'Fecha',
                accessor: 'date',
                Cell: FormattedDateCell
            },
            { Header: 'Categoria', accessor: 'category' },
            { Header: 'Título', accessor: 'topic' },
            { Header: 'Mensaje', accessor: 'message' },
            {
                Header: (
                    <>
                        Visto
                        <OverlayTrigger overlay={<Tooltip id="tooltip-seen">Verde = visto | Rojo / Tachado = no visto</Tooltip>} placement="top">
                            <BsQuestionCircle size={20} color="gray" style={{ marginLeft: '5px', cursor: 'pointer' }} />
                        </OverlayTrigger>
                    </>
                ),
                accessor: 'seen',
                Cell: ({ row }: CellProps<IChessQuestion>) => {
                    const isLoading = loadingRows.includes(row.original.id)

                    let buttonContent

                    if (isLoading) {
                        buttonContent = <Spinner animation="border" size="sm" />
                    } else if (row.original.seen) {
                        buttonContent = <BsEye color="green" size={30} title="Visto" />
                    } else {
                        buttonContent = <BsEyeSlash color="red" size={30} title="No visto" />
                    }

                    return (
                        <div className="d-flex w-100">
                            <Button
                                className="w-100"
                                variant="info"
                                onClick={() => {
                                    changeSeenState(row.original.id)
                                }}
                                disabled={isLoading}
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
                    const isLoading = loadingRows.includes(row.original.id)

                    let buttonContent

                    if (isLoading) {
                        buttonContent = <Spinner animation="border" size="sm" />
                    } else if (row.original.archived) {
                        buttonContent = <BsArchiveFill color="white" size={30} title="Desarchivar mensaje" />
                    } else {
                        buttonContent = <BsArchive color="white" size={30} title="Archivar mensaje" />
                    }

                    return (
                        <div className="d-flex w-100">
                            <Button
                                className="w-100"
                                variant="secondary"
                                onClick={() => {
                                    changeArchivedState(row.original.id)
                                }}
                                disabled={isLoading}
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
                Cell: ({ row }: CellProps<IChessQuestion>) => (
                    <div className="d-flex w-100">
                        <Button
                            className="w-100"
                            variant="danger"
                            onClick={() => {
                                handleDeleteButtonWrapper(row.original.id)
                            }}
                            disabled={deletingRows.includes(row.original.id)}
                        >
                            {deletingRows.includes(row.original.id) ? <Spinner animation="border" size="sm" /> : <BsTrash3 size={30} title="Borrar" />}
                        </Button>
                    </div>
                )
            }
        ],
        [changeSeenState, changeArchivedState, handleDeleteButtonWrapper, loadingRows, deletingRows]
    )

    const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow, setGlobalFilter, state } = useTable(
        { columns, data: visibleData },
        useGlobalFilter,
        useSortBy,
        useRowSelect
    )

    const globalFilterStatus = state.globalFilter as string | number | readonly string[] | undefined

    return (
        <>
            <TableFilterContainer>
                {/* Checkbox para mostrar/ocultar archivados */}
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

                {/* Búsqueda global */}
                <div>
                    <FilterInputLabel htmlFor="filterInput">Busca mensajes:</FilterInputLabel>

                    <input
                        id="filterInput"
                        type="text"
                        value={globalFilterStatus ?? ''}
                        onChange={(event) => {
                            setGlobalFilter(event.target.value)
                        }}
                        aria-label="Buscar empresas"
                    />
                </div>

                {/* Contador */}
                <AmountRegistersBox>
                    Total de mensajes: {data.length} (Mostrando: {rows.length})
                </AmountRegistersBox>
            </TableFilterContainer>

            <Table striped bordered hover responsive {...getTableProps()}>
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
                    {rows.map((row) => {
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
        </>
    )
}

export default ChessQuestionsTable
