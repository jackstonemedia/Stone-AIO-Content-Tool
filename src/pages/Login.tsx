import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, isFirebaseInitialized } from '../firebase';
import { useAppContext } from '../context/AppContext';

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!isFirebaseInitialized) {
      setError("Firebase is not configured. Please use Demo Mode.");
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Email is already in use. Please sign in instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password.');
      } else if (err.code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.') {
        setError('Invalid Firebase API Key. Please check your FIREBASE_CONFIG secret.');
      } else {
        setError('Failed to authenticate. Please try again.');
      }
      
      // For demo purposes if firebase is not configured
      if (err.code === 'auth/configuration-not-found' || err.code === 'auth/internal-error') {
         setError('Firebase not configured. (This is expected in preview if secrets are missing)');
      }
    } finally {
      setLoading(false);
    }
  };

  const isMockConfig = !isFirebaseInitialized || (auth as any)?.app?.options?.apiKey === "AIzaSyD-MOCK-API-KEY";
  const { loginAsDemo } = useAppContext();

  const handleDemoLogin = () => {
    loginAsDemo();
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0D1117] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#161B22] border border-[#30363D] rounded-lg p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🪨</div>
          <h1 className="text-2xl font-bold text-[#E6EDF3]">Stone AIO</h1>
          <p className="text-[#8B949E]">Your Brand. Always On.</p>
        </div>

        {isMockConfig && (
           <div className="bg-[#D29922]/10 border border-[#D29922] text-[#D29922] px-4 py-2 rounded mb-6 text-sm">
             <p className="font-bold mb-1">⚠️ Configuration Missing</p>
             <p className="mb-2">Firebase is not configured. You cannot sign in with real credentials.</p>
             <button 
               onClick={handleDemoLogin}
               className="bg-[#D29922] text-[#0D1117] font-bold py-1 px-3 rounded text-xs hover:bg-[#b0801b] transition-colors w-full"
             >
               Continue in Demo Mode
             </button>
           </div>
        )}

        {error && (
          <div className="bg-[#F85149]/10 border border-[#F85149] text-[#F85149] px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:outline-none focus:border-[#4CC9F0]"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:outline-none focus:border-[#4CC9F0]"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] font-bold py-2 px-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[#8B949E] text-sm">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="text-[#4CC9F0] hover:underline font-medium"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
