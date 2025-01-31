import './globals.css'
import { PrimeReactProvider } from 'primereact/api';
import "primereact/resources/themes/md-light-indigo/theme.css";
import 'primeicons/primeicons.css';

export const metadata = {
  title: 'Portal de Vendas da Fast Drywall & Steelframe',
  description: 'Portal de Vendas da Fast Drywall & Steelframe integrado com o SAP B1 da empresa',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <body>
        <PrimeReactProvider>
          {children}
        </PrimeReactProvider>
      </body>
    </html>
  )
}
