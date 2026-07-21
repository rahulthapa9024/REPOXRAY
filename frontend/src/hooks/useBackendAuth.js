import { useEffect, useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function useBackendAuth({ isLoaded, isSignedIn, getToken, user }) {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isLoaded) return;

        if (!isSignedIn) {
            setStatus('signed-out');
            setError('');
            return;
        }

        let cancelled = false;

        async function authenticateWithBackend() {
            try {
                const token = await getToken();
                const headers = token ? { Authorization: `Bearer ${token}` } : {};
                const checkResponse = await fetch(`${apiUrl}/api/auth/check`, { headers });
                const checkData = await checkResponse.json();

                if (!checkData.authenticated) {
                    throw new Error('Backend could not verify the Clerk session. Add CLERK_SECRET_KEY to backend/.env.');
                }

                const email = user?.primaryEmailAddress?.emailAddress;
                if (!email) {
                    throw new Error('Your Clerk account does not have a primary email address.');
                }

                const syncResponse = await fetch(`${apiUrl}/api/auth/sync-user`, {
                    method: 'POST',
                    headers: { ...headers, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        imageUrl: user.imageUrl
                    })
                });

                if (!syncResponse.ok) {
                    throw new Error('Unable to save your user account.');
                }

                if (!cancelled) {
                    setStatus('authenticated');
                    setError('');
                }
            } catch (authError) {
                if (!cancelled) {
                    setStatus('error');
                    setError(authError.message || 'Unable to verify your session.');
                }
            }
        }

        authenticateWithBackend();
        return () => { cancelled = true; };
    }, [getToken, isLoaded, isSignedIn, user]);

    return {
        isBackendAuthenticated: status === 'authenticated',
        isLoading: status === 'loading',
        error
    };
}
