import { BottomNav } from './components/BottomNav';
import { SheetHost } from './components/Sheet';
import { Toast } from './components/Toast';
import { useUI } from './store/ui';
import { HomeScreen } from './screens/HomeScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { WalletsScreen } from './features/wallets/WalletsScreen';
import { DebtsScreen } from './features/debts/DebtsScreen';

const SCREENS = {
  home: HomeScreen,
  wallets: WalletsScreen,
  debts: DebtsScreen,
  summary: SummaryScreen,
  settings: SettingsScreen,
};

export default function App() {
  const tab = useUI((s) => s.tab);
  const Screen = SCREENS[tab];
  return (
    <>
      <main className="app"><Screen /></main>
      <BottomNav />
      <SheetHost />
      <Toast />
    </>
  );
}
