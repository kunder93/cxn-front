import React, { useMemo, useState, useCallback, useEffect } from 'react'
import { Column, CellProps, useTable, useSortBy, useGlobalFilter, useRowSelect } from 'react-table'
import { Button, Form, Table } from 'react-bootstrap'
import { BsGear, BsInfoCircle, BsPersonGear, BsFillTrash3Fill } from 'react-icons/bs'
import { IoIosWarning } from 'react-icons/io'
import styled from 'styled-components'
import ChangeKindMemberModal from './ChangeKindMember/ChangeKindMemberModal'
import ChangeMemberRolesModal from './ChangeMemberRole/ChangeMemberRolesModal'
import DeleteMemberModal from './ChangeMemberRole/DeleteMemberModal'
import MemberModalProfileInfo from './ModalProfileInfo/MemberModalProfileInfo'
import UnsubscribeInfoModal from './UnsubscribeInfoModal'
import WarningAceptUserModal from './WarningAceptUserModal'
import { KindMember, UserProfile, UserRole } from 'store/types/userTypes'

import { renderKindMember, renderUserRoles } from '../../utility/userUtilities'

const TableFilterContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 1rem;

    @media (min-width: 768px) {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
    }
`

const SearchGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;

    @media (min-width: 768px) {
        flex-direction: row;
        align-items: center;
        max-width: 420px;
    }
`

const FilterInputLabel = styled.label`
    font-weight: 600;
    margin: 0;
    white-space: nowrap;
`

const AmountRegistersBox = styled.div`
    font-size: 0.9rem;
    color: #555;
`

const DesktopTableWrapper = styled.div`
    display: none;

    @media (min-width: 768px) {
        display: block;
    }
`

const MobileCardsList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;

    @media (min-width: 768px) {
        display: none;
    }
`

const MemberMobileCard = styled.div`
    background: #fff;
    border: 1px solid #dee2e6;
    border-radius: 10px;
    padding: 14px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
    display: flex;
    flex-direction: column;
    gap: 10px;
`

const CardHeaderRow = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 8px;
`

const MemberFullName = styled.div`
    font-weight: 700;
    font-size: 1.05rem;
    color: #212529;
    line-height: 1.25;
`

const MemberDniBadge = styled.span`
    font-size: 0.8rem;
    font-weight: 600;
    color: #495057;
    background: #f1f3f5;
    padding: 3px 8px;
    border-radius: 6px;
    white-space: nowrap;
`

const CardInfoGrid = styled.div`
    display: grid;
    grid-template-columns: 1fr;
    gap: 6px;
    font-size: 0.92rem;
`

const InfoRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
`

const InfoLabel = styled.span`
    color: #6c757d;
    font-weight: 600;
`

const InfoValue = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    text-align: right;
`

const RoleCell = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
`

const ActionButtonsContainer = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 4px;

    @media (min-width: 768px) {
        justify-content: center;
        padding-top: 0;
    }

    button {
        min-width: 38px;
        min-height: 38px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }
`

const WarningCandidateIcon = styled(IoIosWarning)`
    color: orange;
    min-width: 20px;
    min-height: 20px;
`

const WarningUnsubscribeIcon = styled(IoIosWarning)`
    color: red;
    min-width: 20px;
    min-height: 20px;
`

const ActionButtons: React.FC<{
    member: UserProfile
    onInfoClick: (member: UserProfile) => void
    onEditKindClick: (member: UserProfile) => void
    onEditRoleClick: (member: UserProfile) => void
    onDeleteButtonClickHandler: (member: UserProfile) => void
}> = ({ member, onInfoClick, onEditKindClick, onEditRoleClick, onDeleteButtonClickHandler }) => (
    <ActionButtonsContainer>
        <Button
            variant="info"
            size="sm"
            onClick={() => {
                onInfoClick(member)
            }}
            aria-label="Datos completos"
            title="Información"
        >
            <BsInfoCircle />
        </Button>
        <Button
            variant="info"
            size="sm"
            onClick={() => {
                onEditKindClick(member)
            }}
            aria-label="Modificar el estado del socio"
            title="Editar estado"
        >
            <BsPersonGear />
        </Button>
        <Button
            variant="info"
            size="sm"
            onClick={() => {
                onEditRoleClick(member)
            }}
            aria-label="Modificar rol del socio"
            title="Editar roles"
        >
            <BsGear />
        </Button>
        <Button
            variant="danger"
            size="sm"
            onClick={() => {
                onDeleteButtonClickHandler(member)
            }}
            aria-label="Eliminar socio"
            title="Eliminar socio"
        >
            <BsFillTrash3Fill />
        </Button>
    </ActionButtonsContainer>
)

interface Props {
    usersData: UserProfile[]
}

const MembersManagerTable = ({ usersData }: Props): React.JSX.Element => {
    const [data, setData] = useState<UserProfile[]>(usersData)
    const [memberInfoModal, setMemberInfoModal] = useState(false)
    const [changeKindMemberModal, setChangeKindMemberModal] = useState(false)
    const [changeMemberRoleModal, setChangeMemberRoleModal] = useState(false)
    const [deleteMemberModal, setDeleteMemberModal] = useState(false)
    const [selectedRow, setSelectedRow] = useState<UserProfile | undefined>()
    const [unsubscribeInfoModal, setUnsubscribeInfoModal] = useState(false)
    const [warningModalVisible, setWarningModalVisible] = useState(false)
    const [warningRowData, setWarningRowData] = useState<UserProfile | null>(null)

    useEffect(() => {
        setData(usersData)
    }, [usersData])

    const openUnsubscribeInfoModal = useCallback((member: UserProfile) => {
        setSelectedRow(member)
        setUnsubscribeInfoModal(true)
    }, [])

    const openWarningModal = useCallback((member: UserProfile) => {
        setSelectedRow(member)
        setWarningRowData(member)
        setWarningModalVisible(true)
    }, [])

    const updateKindMember = useCallback(
        (newKindMember: KindMember) => {
            if (!selectedRow) return
            setData((prevData) => prevData.map((user) => (user.email === selectedRow.email ? { ...user, kindMember: newKindMember } : user)))
            setSelectedRow((prev) => (prev ? { ...prev, kindMember: newKindMember } : prev))
        },
        [selectedRow]
    )

    const updateMemberRoles = useCallback(
        (newUserRoles: UserRole[]) => {
            if (!selectedRow) return
            setData((prevData) => prevData.map((user) => (user.email === selectedRow.email ? { ...user, userRoles: newUserRoles } : user)))
            setSelectedRow((prev) => (prev ? { ...prev, userRoles: newUserRoles } : prev))
        },
        [selectedRow]
    )

    const deleteRow = useCallback((email: string) => {
        setData((prevData) => prevData.filter((user) => user.email !== email))
        setDeleteMemberModal(false)
    }, [])

    const renderRolesWithWarning = useCallback(
        (member: UserProfile): React.JSX.Element => (
            <RoleCell>
                <div>{renderUserRoles(member.userRoles)}</div>
                {member.userRoles.length === 1 && member.userRoles[0] === UserRole.SOCIO_CANDIDATO && (
                    <Button
                        variant="link"
                        onClick={() => {
                            openWarningModal(member)
                        }}
                        style={{ padding: 0, border: 'none', background: 'none' }}
                        aria-label="Aceptar como socio"
                    >
                        <WarningCandidateIcon size={24} title="Candidato a socio" />
                    </Button>
                )}
            </RoleCell>
        ),
        [openWarningModal]
    )

    const renderStatusWithWarning = useCallback(
        (member: UserProfile): React.JSX.Element => (
            <RoleCell>
                <span>{renderKindMember(member.kindMember)}</span>
                {member.unsubscribeDate && (
                    <Button
                        variant="link"
                        onClick={() => {
                            openUnsubscribeInfoModal(member)
                        }}
                        style={{ padding: 0, border: 'none', background: 'none' }}
                        aria-label="Información del proceso de baja"
                    >
                        <WarningUnsubscribeIcon size={24} title="Información del proceso de baja" />
                    </Button>
                )}
            </RoleCell>
        ),
        [openUnsubscribeInfoModal]
    )
    const columns: Column<UserProfile>[] = useMemo(
        () => [
            { Header: 'D.N.I.', accessor: 'dni' },
            { Header: 'Nombre', accessor: 'name' },
            { Header: 'Apellidos', accessor: (d) => `${d.firstSurname} ${d.secondSurname}` },
            {
                Header: 'Rol del socio',
                accessor: 'userRoles',
                Cell: ({ row }: CellProps<UserProfile>) => renderRolesWithWarning(row.original)
            },
            {
                Header: 'Estado',
                id: 'kindMemberStatus',
                accessor: (d) => renderKindMember(d.kindMember),
                Cell: ({ row }: CellProps<UserProfile>) => renderStatusWithWarning(row.original)
            }
        ],
        [renderRolesWithWarning, renderStatusWithWarning]
    )

    const infoButtonClickHandler = useCallback((member: UserProfile) => {
        setSelectedRow(member)
        setMemberInfoModal(true)
    }, [])

    const editKindMemberButtonClickHandler = useCallback((member: UserProfile) => {
        setSelectedRow(member)
        setChangeKindMemberModal(true)
    }, [])

    const editMemberRoleButtonClickHandler = useCallback((member: UserProfile) => {
        setSelectedRow(member)
        setChangeMemberRoleModal(true)
    }, [])

    const deleteMemberButtonClickHandler = useCallback((member: UserProfile) => {
        setSelectedRow(member)
        setDeleteMemberModal(true)
    }, [])

    const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow, preGlobalFilteredRows, setGlobalFilter, state } = useTable<UserProfile>(
        { columns, data },
        useGlobalFilter,
        useSortBy,
        useRowSelect,
        (hooks) => {
            hooks.visibleColumns.push((cols) => [
                ...cols,
                {
                    id: 'selection',
                    Header: <>GESTIONAR</>,
                    Cell: ({ row }) => (
                        <ActionButtons
                            member={row.original}
                            onInfoClick={infoButtonClickHandler}
                            onEditKindClick={editKindMemberButtonClickHandler}
                            onEditRoleClick={editMemberRoleButtonClickHandler}
                            onDeleteButtonClickHandler={deleteMemberButtonClickHandler}
                        />
                    )
                }
            ])
        }
    )

    const globalFilterStatus = state.globalFilter as string | number | string[] | undefined

    return (
        <>
            <TableFilterContainer>
                <SearchGroup>
                    <FilterInputLabel htmlFor="filterInput">Busca socios:</FilterInputLabel>
                    <Form.Control
                        id="filterInput"
                        type="text"
                        size="sm"
                        placeholder="Nombre, apellidos, DNI..."
                        value={globalFilterStatus ?? ''}
                        onChange={(event) => {
                            setGlobalFilter(event.target.value)
                        }}
                        aria-label="Buscar socios"
                    />
                </SearchGroup>
                <AmountRegistersBox>
                    Total de registros: {preGlobalFilteredRows.length} (Mostrando: {rows.length})
                </AmountRegistersBox>
            </TableFilterContainer>

            {/* Vista móvil (< 768px): tarjetas apiladas sin scroll horizontal */}
            <MobileCardsList>
                {rows.map((row) => {
                    prepareRow(row)
                    const member = row.original
                    return (
                        <MemberMobileCard key={member.email || member.dni}>
                            <CardHeaderRow>
                                <MemberFullName>
                                    {member.name} {member.firstSurname} {member.secondSurname}
                                </MemberFullName>
                                <MemberDniBadge>{member.dni}</MemberDniBadge>
                            </CardHeaderRow>

                            <CardInfoGrid>
                                <InfoRow>
                                    <InfoLabel>Rol:</InfoLabel>
                                    <InfoValue>{renderRolesWithWarning(member)}</InfoValue>
                                </InfoRow>
                                <InfoRow>
                                    <InfoLabel>Estado:</InfoLabel>
                                    <InfoValue>{renderStatusWithWarning(member)}</InfoValue>
                                </InfoRow>
                            </CardInfoGrid>

                            <ActionButtons
                                member={member}
                                onInfoClick={infoButtonClickHandler}
                                onEditKindClick={editKindMemberButtonClickHandler}
                                onEditRoleClick={editMemberRoleButtonClickHandler}
                                onDeleteButtonClickHandler={deleteMemberButtonClickHandler}
                            />
                        </MemberMobileCard>
                    )
                })}
            </MobileCardsList>

            {/* Vista escritorio (>= 768px): tabla clásica */}
            <DesktopTableWrapper>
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
                                                <span>
                                                    {(() => {
                                                        if (!column.isSorted) return ''
                                                        return column.isSortedDesc ? ' 🔽' : ' 🔼'
                                                    })()}
                                                </span>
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
                            const { key: rowKey, ...rowProps } = row.getRowProps()
                            return (
                                <tr key={rowKey} {...rowProps}>
                                    {row.cells.map((cell, cellIndex) => {
                                        const { key: cellKey, ...cellProps } = cell.getCellProps()
                                        return (
                                            <td key={cellKey || cellIndex} {...cellProps}>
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

            {selectedRow && (
                <>
                    <MemberModalProfileInfo
                        show={memberInfoModal}
                        onHide={() => {
                            setMemberInfoModal(false)
                        }}
                        row={selectedRow}
                    />
                    <ChangeKindMemberModal
                        show={changeKindMemberModal}
                        updateKindMember={updateKindMember}
                        onHide={() => {
                            setChangeKindMemberModal(false)
                        }}
                        memberFirstSurname={selectedRow.firstSurname}
                        memberSecondSurname={selectedRow.secondSurname}
                        memberEmail={selectedRow.email}
                        memberName={selectedRow.name}
                        kindMember={selectedRow.kindMember}
                        aria-label="Modal de cambio de estado de socio"
                    />
                    <ChangeMemberRolesModal
                        show={changeMemberRoleModal}
                        updateMemberRoles={updateMemberRoles}
                        onHide={() => {
                            setChangeMemberRoleModal(false)
                        }}
                        memberFirstSurname={selectedRow.firstSurname}
                        memberSecondSurname={selectedRow.secondSurname}
                        memberEmail={selectedRow.email}
                        memberName={selectedRow.name}
                        memberRoles={selectedRow.userRoles}
                        aria-label="Modal de cambio de roles de socio"
                    />
                    <DeleteMemberModal
                        show={deleteMemberModal}
                        updateMemberRoles={updateMemberRoles}
                        onHide={() => {
                            setDeleteMemberModal(false)
                        }}
                        memberFirstSurname={selectedRow.firstSurname}
                        memberSecondSurname={selectedRow.secondSurname}
                        memberEmail={selectedRow.email}
                        memberName={selectedRow.name}
                        memberRoles={selectedRow.userRoles}
                        aria-label="Modal para borrar definitivamente un socio."
                        onDeleteSuccess={deleteRow}
                    />
                </>
            )}
            {warningModalVisible && (
                <WarningAceptUserModal
                    updateMemberRoles={updateMemberRoles}
                    show={warningModalVisible}
                    onHide={() => {
                        setWarningModalVisible(false)
                    }}
                    rowData={warningRowData}
                />
            )}
            {unsubscribeInfoModal && selectedRow && (
                <UnsubscribeInfoModal
                    show={unsubscribeInfoModal}
                    onHide={() => {
                        setUnsubscribeInfoModal(false)
                    }}
                    rowData={selectedRow}
                />
            )}
        </>
    )
}

export default MembersManagerTable
