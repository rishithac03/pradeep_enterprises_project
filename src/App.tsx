import { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Cart from './pages/Cart';
import Catalogue from './pages/Catalogue';
import Contact from './pages/Contact';
import Landing from './pages/Landing';
import Login from './pages/Login';
import ProductDetail from './pages/ProductDetail';
import {
	AdminDashboard,
	AdminOrders,
	AdminProducts,
	AdminQuotations,
	MyOrders,
	Notifications,
} from './pages/Admin';

function Guard({
	children,
	role,
}: {
	children: ReactNode;
	role?: 'admin' | 'customer';
}) {
	const { user } = useApp();

	if (!user) {
		return <Navigate to="/login" replace />;
	}

	if (role && user.role !== role) {
		return (
			<Navigate to={user.role === 'admin' ? '/admin' : '/catalogue'} replace />
		);
	}

	return <Layout>{children}</Layout>;
}

function AppRoutes() {
	const { user } = useApp();
	const roleHome = user?.role === 'admin' ? '/admin' : '/catalogue';

	return (
		<Routes>
			<Route
				path="/"
				element={user ? <Navigate to={roleHome} replace /> : <Landing />}
			/>
			<Route
				path="/login"
				element={user ? <Navigate to={roleHome} replace /> : <Login />}
			/>
			<Route path="/contact" element={<Contact />} />
			<Route
				path="/admin"
				element={
					<Guard role="admin">
						<AdminDashboard />
					</Guard>
				}
			/>
			<Route
				path="/admin/notifications"
				element={
					<Guard role="admin">
						<Notifications />
					</Guard>
				}
			/>
			<Route
				path="/admin/products"
				element={
					<Guard role="admin">
						<AdminProducts />
					</Guard>
				}
			/>
			<Route
				path="/admin/orders"
				element={
					<Guard role="admin">
						<AdminOrders />
					</Guard>
				}
			/>
			<Route
				path="/admin/quotations"
				element={
					<Guard role="admin">
						<AdminQuotations />
					</Guard>
				}
			/>
			<Route
				path="/catalogue"
				element={
					<Guard role="customer">
						<Catalogue />
					</Guard>
				}
			/>
			<Route path="/product/:id" element={<ProductDetail />} />
			<Route
				path="/cart"
				element={
					<Guard role="customer">
						<Cart />
					</Guard>
				}
			/>
			<Route
				path="/my-orders"
				element={
					<Guard role="customer">
						<MyOrders />
					</Guard>
				}
			/>
			<Route
				path="*"
				element={<Navigate to={user ? roleHome : '/'} replace />}
			/>
		</Routes>
	);
}

function AppToast() {
	const { notification } = useApp();

	if (!notification) {
		return null;
	}

	return (
		<div className="app-toast" role="status" aria-live="polite">
			<CheckCircle2 size={19} />
			{notification}
		</div>
	);
}

export default function App() {
	return (
		<AppProvider>
			<BrowserRouter>
				<AppRoutes />
			</BrowserRouter>
			<AppToast />
		</AppProvider>
	);
}
