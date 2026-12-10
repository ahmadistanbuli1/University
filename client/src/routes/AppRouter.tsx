import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout.js';
import { AffairsLayout } from '../layouts/AffairsLayout.js';
import { FacultyLayout } from '../layouts/FacultyLayout.js';
import { ExamOfficerLayout } from '../layouts/ExamOfficerLayout.js';
import { LibrarianLayout } from '../layouts/LibrarianLayout.js';
import { ManagerLayout } from '../layouts/ManagerLayout.js';
import { PublicLayout } from '../layouts/PublicLayout.js';
import { StudentLayout } from '../layouts/StudentLayout.js';
import { AdminAppealsPage } from '../pages/AdminAppealsPage.js';
import { AdminDashboardPage } from '../pages/AdminDashboardPage.js';
import { AdminLogsPage } from '../pages/AdminLogsPage.js';
import { AdminNewsPage } from '../pages/AdminNewsPage.js';
import { AdminTestimonialsPage } from '../pages/AdminTestimonialsPage.js';
import { AdminUsersPage } from '../pages/AdminUsersPage.js';
import { AffairsClearancePage } from '../pages/AffairsClearancePage.js';
import { AffairsNewsPage } from '../pages/AffairsNewsPage.js';
import { AffairsStudentsPage } from '../pages/AffairsStudentsPage.js';
import { AffairsTuitionPage } from '../pages/AffairsTuitionPage.js';
import { AffairsAnnualPromotionPage } from '../pages/AffairsAnnualPromotionPage.js';
import { AffairsPasswordResetsPage } from '../pages/AffairsPasswordResetsPage.js';
import { AffairsDashboardPage } from '../pages/AffairsDashboardPage.js';
import { AffairsTranscriptsPage } from '../pages/AffairsTranscriptsPage.js';
import { FacultyAnalyticsPage } from '../pages/FacultyAnalyticsPage.js';
import { FacultyClassesPage } from '../pages/FacultyClassesPage.js';
import { FacultyDashboardPage } from '../pages/FacultyDashboardPage.js';
import { ActivityLogPage } from '../pages/ActivityLogPage.js';
import { FacultyGradesPage } from '../pages/FacultyGradesPage.js';
import { HomePage } from '../pages/HomePage.js';
import { LibrarianBooksPage } from '../pages/LibrarianBooksPage.js';
import { LibrarianDashboardPage } from '../pages/LibrarianDashboardPage.js';
import { LibraryPage } from '../pages/LibraryPage.js';
import { LoginPage } from '../pages/LoginPage.js';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.js';
import { ResetPasswordPage } from '../pages/ResetPasswordPage.js';
import { AdminCurriculumPage } from '../pages/AdminCurriculumPage.js';
import { AdminManagerRequestsPage } from '../pages/AdminManagerRequestsPage.js';
import { ManagerCurriculumPage } from '../pages/ManagerCurriculumPage.js';
import { ManagerDashboardPage } from '../pages/ManagerDashboardPage.js';
import { ManagerNewsPage } from '../pages/ManagerNewsPage.js';
import { MyNewsPage } from '../pages/MyNewsPage.js';
import { ManagerRequestsPage } from '../pages/ManagerRequestsPage.js';
import { ManagerStudentsPage } from '../pages/ManagerStudentsPage.js';
import { NewsPage } from '../pages/NewsPage.js';
import { NewsTimelinePage } from '../pages/NewsTimelinePage.js';
import { NewsDetailPage } from '../pages/NewsDetailPage.js';
import { StudentAppealsPage } from '../pages/StudentAppealsPage.js';
import { StudentClearancePage } from '../pages/StudentClearancePage.js';
import { StudentCoursesPage } from '../pages/StudentCoursesPage.js';
import { StudentDashboardPage } from '../pages/StudentDashboardPage.js';
import { StudentGradesPage } from '../pages/StudentGradesPage.js';
import { StudentStudyPlanPage } from '../pages/StudentStudyPlanPage.js';
import { ExamOfficerDashboardPage } from '../pages/ExamOfficerDashboardPage.js';
import { ExamOfficerGradesPage } from '../pages/ExamOfficerGradesPage.js';
import { ExamOfficerStudentsPage } from '../pages/ExamOfficerStudentsPage.js';
import { ExamOfficerStudentGradesPage } from '../pages/ExamOfficerStudentGradesPage.js';
import { ExamOfficerTranscriptsPage } from '../pages/ExamOfficerTranscriptsPage.js';
import { StudentTranscriptsPage } from '../pages/StudentTranscriptsPage.js';
import { StudentTuitionPage } from '../pages/StudentTuitionPage.js';
import { StudentPaymentPage } from '../pages/StudentPaymentPage.js';
import { StudentDiscountsPage } from '../pages/StudentDiscountsPage.js';
import { StudentSecurityPage } from '../pages/StudentSecurityPage.js';
import { StudentFavoriteBooksPage } from '../pages/StudentFavoriteBooksPage.js';
import { StudentLibraryPage } from '../pages/StudentLibraryPage.js';
import { AdminDiscountsPage } from '../pages/AdminDiscountsPage.js';
import { AdminFinancialSettingsPage } from '../pages/AdminFinancialSettingsPage.js';
import { ProtectedRoute } from './ProtectedRoute.js';
import { RoleRoute } from './RoleRoute.js';
import { ErrorPage } from '../pages/ErrorPage.js';

function NewsDetailRoute({ backTo = '/news' }: { backTo?: string }) {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to={backTo} replace />;
  return <NewsDetailPage id={id} backTo={backTo} />;
}

export function AppRouter() {
  return (
    <Routes>
      {/* Full-screen error pages — no public/dashboard chrome */}
      <Route path="/error/:code" element={<ErrorPage />} />
      <Route path="/error" element={<ErrorPage code={500} />} />

      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailRoute />} />
        <Route path="/library" element={<LibraryPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          path="/student"
          element={
            <RoleRoute allowedRoles={['STUDENT', 'FACULTY']}>
              <StudentLayout />
            </RoleRoute>
          }
        >
          <Route index element={<StudentDashboardPage />} />
          <Route path="courses" element={<StudentCoursesPage />} />
          <Route path="grades" element={<StudentGradesPage />} />
          <Route path="study-plan" element={<StudentStudyPlanPage />} />
          <Route path="appeals" element={<StudentAppealsPage />} />
          <Route path="transcripts" element={<StudentTranscriptsPage />} />
          <Route path="clearances" element={<StudentClearancePage />} />
          <Route path="tuition" element={<StudentTuitionPage />} />
          <Route path="pay/:installmentId" element={<StudentPaymentPage />} />
          <Route path="discounts" element={<StudentDiscountsPage />} />
          <Route path="library" element={<StudentLibraryPage />} />
          <Route path="favorites" element={<StudentFavoriteBooksPage />} />
          <Route path="news" element={<NewsTimelinePage basePath="/student/news" />} />
          <Route path="news/:id" element={<NewsDetailRoute backTo="/student/news" />} />
          <Route path="security" element={<StudentSecurityPage />} />
          <Route path="security/reset-request" element={<StudentSecurityPage />} />
        </Route>

        <Route
          path="/faculty"
          element={
            <RoleRoute allowedRoles={['FACULTY']}>
              <FacultyLayout />
            </RoleRoute>
          }
        >
          <Route index element={<FacultyDashboardPage />} />
          <Route path="classes" element={<FacultyClassesPage />} />
          <Route path="grades" element={<FacultyGradesPage />} />
          <Route path="analytics" element={<FacultyAnalyticsPage />} />
          <Route path="activity" element={<ActivityLogPage />} />
          <Route path="news" element={<NewsTimelinePage basePath="/faculty/news" />} />
          <Route path="news/:id" element={<NewsDetailRoute backTo="/faculty/news" />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <AdminLayout />
            </RoleRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="students" element={<AffairsStudentsPage />} />
          <Route path="news" element={<AdminNewsPage />} />
          <Route path="mynews" element={<MyNewsPage variant="admin" createPath="/admin/news" />} />
          <Route path="appeals" element={<AdminAppealsPage />} />
          <Route path="discounts" element={<AdminDiscountsPage />} />
          <Route path="financial-settings" element={<AdminFinancialSettingsPage />} />
          <Route path="transcripts" element={<AffairsTranscriptsPage />} />
          <Route path="logs" element={<AdminLogsPage />} />
          <Route path="curriculum" element={<AdminCurriculumPage />} />
          <Route path="manager-requests" element={<AdminManagerRequestsPage />} />
          <Route path="testimonials" element={<AdminTestimonialsPage />} />
        </Route>

        <Route
          path="/affairs"
          element={
            <RoleRoute allowedRoles={['AFFAIRS']}>
              <AffairsLayout />
            </RoleRoute>
          }
        >
          <Route index element={<AffairsDashboardPage />} />
          <Route path="students" element={<AffairsStudentsPage />} />
          <Route path="tuition" element={<AffairsTuitionPage />} />
          <Route path="annual-promotion" element={<AffairsAnnualPromotionPage />} />
          <Route path="password-resets" element={<AffairsPasswordResetsPage />} />
          <Route path="transcripts" element={<AffairsTranscriptsPage />} />
          <Route path="clearances" element={<AffairsClearancePage />} />
          <Route path="news" element={<AffairsNewsPage />} />
          <Route path="mynews" element={<MyNewsPage variant="affairs" createPath="/affairs/news" />} />
          <Route path="activity" element={<ActivityLogPage />} />
        </Route>

        <Route
          path="/manager"
          element={
            <RoleRoute allowedRoles={['MANAGER']}>
              <ManagerLayout />
            </RoleRoute>
          }
        >
          <Route index element={<ManagerDashboardPage />} />
          <Route path="news" element={<ManagerNewsPage />} />
          <Route path="mynews" element={<MyNewsPage variant="manager" createPath="/manager/news" />} />
          <Route path="curriculum" element={<ManagerCurriculumPage />} />
          <Route path="students" element={<ManagerStudentsPage />} />
          <Route path="requests" element={<ManagerRequestsPage />} />
        </Route>

        <Route
          path="/librarian"
          element={
            <RoleRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianLayout />
            </RoleRoute>
          }
        >
          <Route index element={<LibrarianDashboardPage />} />
          <Route path="books" element={<LibrarianBooksPage />} />
          <Route path="news" element={<NewsTimelinePage basePath="/librarian/news" />} />
          <Route path="news/:id" element={<NewsDetailRoute backTo="/librarian/news" />} />
        </Route>

        <Route
          path="/exam-officer"
          element={
            <RoleRoute allowedRoles={['EXAM_OFFICER', 'ADMIN']}>
              <ExamOfficerLayout />
            </RoleRoute>
          }
        >
          <Route index element={<ExamOfficerDashboardPage />} />
          <Route path="transcripts" element={<ExamOfficerTranscriptsPage />} />
          <Route path="grades" element={<ExamOfficerGradesPage />} />
          <Route path="students" element={<ExamOfficerStudentsPage />} />
          <Route path="students/:studentId/grades" element={<ExamOfficerStudentGradesPage />} />
          <Route path="news" element={<NewsTimelinePage basePath="/exam-officer/news" />} />
          <Route path="news/:id" element={<NewsDetailRoute backTo="/exam-officer/news" />} />
        </Route>
      </Route>

      <Route path="*" element={<ErrorPage code={404} />} />
    </Routes>
  );
}
