import type { RouteRecord } from "vite-react-ssg";
import LandingPage from "./features/landing/LandingPage";
import LoginPage from "./features/auth/LoginPage";
import SignupPage from "./features/auth/SignupPage";
import AuthLayout from "./components/layout/AuthLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import DashboardPage from "./features/dashboard/DashboardPage";
import TransactionsPage from "./features/transactions/TransactionsPage";
import AccountsPage from "./features/accounts/AccountsPage";
import TransferPage from "./features/transfer/TransferPage";
import AppLayout from "./components/layout/AppLayout";
import RootLayout from "./components/layout/RootLayout";
import JobApplyPage from "./features/job-apply/JobApplyPage";
import { StatementPage } from "./features/statements/StatementPage";
import ProfilePage from "./features/profile/ProfilePage";
import AuthCallbackPage from "./features/auth/AuthCallbackPage";

export const routes: RouteRecord[] = [
    { 
        element: <RootLayout />, children: [
            { path: "/landing",  element: <LandingPage />},
            { path: "/", element: <LandingPage />},
            { path: "/oauth/callback", element: <AuthCallbackPage /> },
            {
            element: <AuthLayout />,
            children: [
                { path: "/login", element: <LoginPage />},
                { path: "signup", element: <SignupPage />}
            ]
        },
        { element: <ProtectedRoute />, children: [
        { 
            element: <AppLayout />, children: [
                { path: '/dashboard', element: <DashboardPage /> },
                { path: '/statements', element: <StatementPage /> },
                { path: '/transfers', element: <TransferPage /> },
                { path: '/transactions', element: <TransactionsPage /> },
                { path: '/accounts', element: <AccountsPage /> },
                { path: '/job-apply', element: <JobApplyPage />},
                { path: '/profile', element: <ProfilePage />}
            ]
        }
        ]}
    ]},
    
];