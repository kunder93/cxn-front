/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

declare module '*.css' {
    const content: { [className: string]: string }
    export default content
}

interface ImportMetaEnv {
    readonly VITE_LICHESS_CLIENT_ID?: string
    readonly VITE_LICHESS_REDIRECT_URI: string
    readonly VITE_API_URL: string
    // Añade aquí el resto de variables VITE_* que uses en el proyecto
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
