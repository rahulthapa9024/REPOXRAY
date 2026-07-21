import { SignUp } from '@clerk/clerk-react';

function SignupPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12">
            <SignUp
                routing="hash"
                fallbackRedirectUrl="/home"
                appearance={{
                    variables: {
                        colorPrimary: '#22d3ee',
                        colorBackground: '#0f172a',
                        colorText: '#f8fafc',
                        colorTextSecondary: '#94a3b8',
                        colorInputBackground: '#020617',
                        colorInputText: '#f8fafc',
                        borderRadius: '0.75rem'
                    },
                    elements: {
                        card: 'border border-slate-800 bg-slate-900 shadow-2xl shadow-cyan-950/30',
                        headerTitle: 'text-white',
                        headerSubtitle: 'text-slate-400',
                        formFieldLabel: 'text-slate-300',
                        formButtonPrimary: 'bg-cyan-400 text-slate-950 hover:bg-cyan-300',
                        footerActionLink: 'text-cyan-400 hover:text-cyan-300'
                    }
                }}
            />
        </main>
    );
}

export default SignupPage;
