import App from './App.jsx';
import { VantaBackground } from './components/VantaBackground.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

export function RootApp() {
  return (
    <>
      <VantaBackground />
      <AuthProvider>
        <App />
      </AuthProvider>
    </>
  );
}
