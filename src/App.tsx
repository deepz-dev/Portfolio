import { BrowserRouter } from 'react-router-dom';
import { SoundProvider } from '@/hooks/useSound';
import { ThemeProvider } from '@/hooks/useTheme';
import { AppRoutes } from '@/routes';

export interface AppProps {
  className?: string;
}

export function App({ className }: AppProps) {
  return (
    <ThemeProvider>
      <SoundProvider>
        <BrowserRouter>
          <AppRoutes className={className} />
        </BrowserRouter>
      </SoundProvider>
    </ThemeProvider>
  );
}

export default App;
