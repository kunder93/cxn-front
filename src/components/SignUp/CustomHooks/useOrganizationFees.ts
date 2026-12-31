import { useEffect, useState } from 'react'
import axios from 'axios'

import { ORGANIZATION_FEES_URL } from 'resources/server_urls'
import { OrganizationFees } from 'store/types/organizationTypes'

const ERROR_MESSAGE = 'No se pudieron cargar las cuotas de la asociación.'

const useOrganizationFees = () => {
    const [fees, setFees] = useState<OrganizationFees | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        const fetchFees = async (): Promise<void> => {
            try {
                const response = await axios.get<OrganizationFees>(ORGANIZATION_FEES_URL, { signal: controller.signal })

                setFees(response.data)
            } catch (error: unknown) {
                if (axios.isCancel(error)) {
                    return
                }

                setError(ERROR_MESSAGE)
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        void fetchFees()

        return () => {
            controller.abort()
        }
    }, [])

    return {
        fees,
        isLoading,
        error
    }
}

export default useOrganizationFees
