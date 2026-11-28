
import LoginForm from "../../components/auth/LoginForm";

export default function LoginPage() {
    return (
        <main className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-12 col-md-6 col-lg-4">

                    <div className="app-card login-card">
                        <div className="text-center mb-4">
                            <h1>MyJamJar</h1>
                            <p>Sign in to your workspace</p>
                        </div>

                        <LoginForm />
                    </div>

                </div>
            </div>
        </main>
    );
}
