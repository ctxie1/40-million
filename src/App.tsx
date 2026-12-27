/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { RoleLoginScreen } from './screens/RoleLoginScreen';
import { AliasSetupScreen } from './screens/AliasSetupScreen';
import { StudentHomeScreen } from './screens/StudentHomeScreen';
import { AnxietyInsightsScreen } from './screens/AnxietyInsightsScreen';
import { SelMatchingScreen } from './screens/SelMatchingScreen';
import { TaskBoardScreen } from './screens/TaskBoardScreen';
import { MicroCheckinScreen } from './screens/MicroCheckinScreen';
import { GroupCalendarScreen } from './screens/GroupCalendarScreen';
import { AnonymousChatScreen } from './screens/AnonymousChatScreen';
import { AnonymousHelpScreen } from './screens/AnonymousHelpScreen';
import { MidtermSurveyScreen } from './screens/MidtermSurveyScreen';
import { GroupReviewScreen } from './screens/GroupReviewScreen';
import { TeacherDashboardScreen } from './screens/TeacherDashboardScreen';
import { TeacherGroupsScreen } from './screens/TeacherGroupsScreen';
import { TeacherPublishScreen } from './screens/TeacherPublishScreen';
import { ReceivedScreen } from './screens/ReceivedScreen';

const AppRouter: React.FC = () => {
  const { currentScreen } = useApp();

  switch (currentScreen) {
    case 'role-login':
      return <RoleLoginScreen />;
    case 'alias-setup':
      return <AliasSetupScreen />;
    case 'student-home':
      return <StudentHomeScreen />;
    case 'anxiety-insights':
      return <AnxietyInsightsScreen />;
    case 'sel-matching':
      return <SelMatchingScreen />;
    case 'task-board':
      return <TaskBoardScreen />;
    case 'micro-checkin':
      return <MicroCheckinScreen />;
    case 'group-calendar':
      return <GroupCalendarScreen />;
    case 'anonymous-chat':
      return <AnonymousChatScreen />;
    case 'anonymous-help':
      return <AnonymousHelpScreen />;
    case 'midterm-survey':
      return <MidtermSurveyScreen />;
    case 'group-review':
      return <GroupReviewScreen />;
    case 'teacher-dashboard':
      return <TeacherDashboardScreen />;
    case 'teacher-groups':
      return <TeacherGroupsScreen />;
    case 'teacher-publish':
      return <TeacherPublishScreen />;
    case 'received':
      return <ReceivedScreen />;
    default:
      return <RoleLoginScreen />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
