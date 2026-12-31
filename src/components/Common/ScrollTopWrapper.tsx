import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

interface ScrollTopWrapperProps {
    children: ReactNode
}

const ScrollTopWrapper = ({ children }: ScrollTopWrapperProps): React.JSX.Element => {
    const { pathname } = useLocation()

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant'
        })
    }, [pathname])

    return <>{children}</>
}

export default ScrollTopWrapper
