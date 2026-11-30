import { useSandbox } from '../context/SandboxContext';
import { Dxpbk1900HomePage } from './Dxpbk1900HomePage';
import { Dxpbk2123HomePage } from './Dxpbk2123HomePage';

/** Route `/`: renders the homepage for the selected Feature scope. */
export function HomePage() {
  const { featureScope } = useSandbox();
  return featureScope === 'DXPBK-1900' ? <Dxpbk1900HomePage /> : <Dxpbk2123HomePage />;
}
