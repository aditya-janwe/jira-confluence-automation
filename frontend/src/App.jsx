import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout.jsx';
import { NotFoundPage } from './components/NotFoundPage.jsx';
import { ConfigurationPage } from './features/configuration/ConfigurationPage.jsx';
import { DashboardPage } from './features/dashboard/DashboardPage.jsx';
import { GenerateReportPage } from './features/reports/GenerateReportPage.jsx';
import { ReportReviewPage } from './features/reports/ReportReviewPage.jsx';
import { RefreshHistoryPage } from './features/refresh-history/RefreshHistoryPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="configuration" element={<ConfigurationPage />} />
          <Route path="refresh-history" element={<RefreshHistoryPage />} />
          <Route path="reports/new" element={<GenerateReportPage />} />
          <Route path="reports/review" element={<ReportReviewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
