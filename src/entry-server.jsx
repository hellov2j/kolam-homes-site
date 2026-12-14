import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import AppRoutes from './App.jsx'
export { pageMeta, allPaths } from './content/routes.js'

export const render = (url) => renderToString(<StaticRouter location={url}><AppRoutes /></StaticRouter>)
