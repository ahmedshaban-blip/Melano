import { Link } from 'react-router-dom'

export function LoginHeader() {
    return (
        <header className="login-header">
            <Link className="login-logo" to="/">
                MELANO
            </Link>
        </header>
    )
}
