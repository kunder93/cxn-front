import axios from 'axios'
import { useCallback, useEffect, useState } from 'react'

import { GET_ALL_USERS_URL } from 'resources/server_urls'
import { useAppSelector } from 'store/hooks'
import { UserData } from 'store/types/userTypes'

interface UsersAxiosValue {
    usersList: UserData[]
}

export const useGetAllUsers = () => {
    const [users, setUsers] = useState<UserData[]>([])
    const [loadedUsers, setLoadedUsers] = useState(false)
    const [loadingUsers, setLoadingUsers] = useState(false)
    const [loadUsersError, setLoadUsersError] = useState(false)

    const userJwt = useAppSelector<string>((state) => state.users.jwt)

    const refreshUsers = useCallback(async (): Promise<void> => {
        if (!userJwt) {
            setUsers([])
            setLoadedUsers(true)
            setLoadUsersError(false)
            return
        }

        setLoadingUsers(true)
        setLoadUsersError(false)

        try {
            const response = await axios.get<UsersAxiosValue>(GET_ALL_USERS_URL, {
                headers: {
                    Authorization: `Bearer ${userJwt}`
                }
            })

            setUsers(response.data.usersList)
        } catch (error: unknown) {
            console.error('Error fetching users:', error)
            setLoadUsersError(true)
        } finally {
            setLoadedUsers(true)
            setLoadingUsers(false)
        }
    }, [userJwt])

    useEffect(() => {
        void refreshUsers()
    }, [refreshUsers])

    return {
        users,
        loadedUsers,
        loadingUsers,
        loadUsersError,
        refreshUsers
    }
}
