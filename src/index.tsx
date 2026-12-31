import { createRoot } from 'react-dom/client'
import App from './App'
import store from './store/store'
import { setupAxiosInterceptors } from './utility/axiosInterceptors'

// Activamos los interceptores antes de montar la aplicación.
setupAxiosInterceptors(store.dispatch, () => store.getState().users.jwt)

const rootElement = document.getElementById('root')

if (rootElement) {
    const root = createRoot(rootElement)
    root.render(<App />)
}
