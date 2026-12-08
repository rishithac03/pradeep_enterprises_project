import { ReactNode, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
	Bell,
	LayoutDashboard,
	LogOut,
	Package,
	ShoppingBag,
	ShoppingCart,
	Activity,
	Mail,
	Boxes,
	FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Product } from '../types';

export default function Layout({ children }: { children: ReactNode }) {
	const { user, logout, cart } = useApp();
	const nav = useNavigate(), loc = useLocation();
	const admin = user?.role === 'admin';
	const [alertCount, setAlertCount] = useState(0);

	useEffect(() => {
		if (admin)
			api
				.get('/products')
				.then(r => {
					const products: Product[] = r.data;
					const exp = products.reduce(
						(n, p) =>
							n +
							p.batches.filter(
								b =>
									Math.ceil(
										(new Date(b.expiryDate).getTime() - Date.now()) /
											86400000,
									) <= 90,
							).length,
						0,
					);
					const low = products.filter(
						p =>
							p.batches.reduce((s, b) => s + b.quantity, 0) <=
							p.reorderLevel,
					).length;
					setAlertCount(exp + low);
				})
				.catch(() => setAlertCount(0));
	}, [admin]);

	return (
		<div className="min-h-screen bg-mist">
			<header className="bg-white border-b border-slate-100">
				<div className="page-gutter py-3 flex items-center justify-between">
					<Link to="/" className="font-extrabold text-xl tracking-tight text-ink">
						＋ Pradeep<span className="text-teal">Enterprises</span>
					</Link>
					<div className="flex items-center gap-4 text-sm">
						<span className="hidden sm:block text-slate-500">
							{user?.name} · {user?.role}
						</span>
						{!admin && (
							<Link to="/cart" className="relative p-2 text-ink">
								<ShoppingCart size={20} />
								<span className="absolute -top-1 -right-1 bg-teal text-white rounded-full text-[10px] px-1.5">
									{cart.reduce((s, x) => s + x.quantity, 0)}
								</span>
							</Link>
						)}
						<button
							onClick={() => {
								logout();
								nav('/');
							}}
							className="flex gap-2 items-center text-slate-600 hover:text-teal"
						>
							<LogOut size={17} /> Logout
						</button>
					</div>
				</div>
			</header>
			<div className="page-gutter py-5">
				<div className="flex flex-wrap gap-2 mb-4">
					{(admin
						? [
								['/admin', 'Dashboard', LayoutDashboard],
								['/admin/products', 'Products', Boxes],
								['/admin/orders', 'Orders', ShoppingBag],
								['/admin/quotations', 'Quotations', FileText],
								['/admin/notifications', 'Notifications', Bell],
								// ['/contact', 'Contact', Mail],
							]
						: [
								['/catalogue', 'Catalogue', Package],
								['/my-orders', 'My Orders', Activity],
								['/cart', 'Cart', ShoppingCart],
								// ['/contact', 'Contact', Mail],
							]
					).map(([url, label, Icon]: any) => (
						<Link
							key={url}
							to={url}
							className={`navlink ${loc.pathname === url ? 'navlink-active' : ''}`}
						>
							<Icon size={16} />
							{label}
							{admin &&
								url === '/admin/notifications' &&
								alertCount > 0 && (
									<span className="ml-1 rounded-full bg-rose-500 text-white text-[10px] min-w-5 h-5 px-1 grid place-items-center">
										{alertCount}
									</span>
								)}
						</Link>
					))}
				</div>
				{children}
			</div>
		</div>
	);
}
