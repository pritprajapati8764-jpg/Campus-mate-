import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AIChatComposerBar, AIChatScreen, useAIChatController } from './screens/AIChatScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { OwnerAuthScreen } from './screens/OwnerAuthScreen';
import { OwnerConsoleScreen } from './screens/OwnerConsoleScreen';
import { PlansScreen } from './screens/PlansScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StudentAuthScreen } from './screens/StudentAuthScreen';
import { StudyExamHubScreen } from './screens/StudyExamHubScreen';
import { StudyPlannerScreen } from './screens/StudyPlannerScreen';
import { SubjectVaultScreen } from './screens/SubjectVaultScreen';
import { UploadBreakdownScreen } from './screens/UploadBreakdownScreen';

function AppContent() {
  const { screen } = useApp();
  const chatCtrl = useAIChatController();

  const isAuthScreen = screen === 'auth' || screen === 'owner-auth';
  const isOwnerConsole = screen === 'owner-admin';

  return (
    <AppShell
      hideChrome={isAuthScreen}
      hideBottomNav={isOwnerConsole}
      headerVariant={isOwnerConsole ? 'owner' : 'student'}
      subtitleOverride={screen === 'settings' ? 'Settings & Export' : undefined}
      extraBottomPadding={screen === 'ask-ai'}
      bottomSlot={
        screen === 'ask-ai' ? (
          <AIChatComposerBar
            composerInput={chatCtrl.composerInput}
            setComposerInput={chatCtrl.setComposerInput}
            sending={chatCtrl.sending}
            onSendMessage={chatCtrl.sendMessage}
          />
        ) : undefined
      }
    >
      {screen === 'home' && <HomeDashboardScreen />}
      {screen === 'upload' && <UploadBreakdownScreen />}
      {screen === 'ask-ai' && (
        <AIChatScreen
          composerInput={chatCtrl.composerInput}
          setComposerInput={chatCtrl.setComposerInput}
          sending={chatCtrl.sending}
          errorMsg={chatCtrl.errorMsg}
          onSendMessage={chatCtrl.sendMessage}
        />
      )}
      {screen === 'subjects' && <SubjectVaultScreen />}
      {screen === 'study-tools' && <StudyExamHubScreen />}
      {screen === 'planner' && <StudyPlannerScreen />}
      {screen === 'plans' && <PlansScreen />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'auth' && <StudentAuthScreen />}
      {screen === 'owner-auth' && <OwnerAuthScreen />}
      {screen === 'owner-admin' && <OwnerConsoleScreen />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
