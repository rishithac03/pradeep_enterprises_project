import {
	createContext,
	useContext,
	useEffect,
	useState,
	ReactNode,
} from 'react';
import { api } from '../services/api';
import { CartItem, Product, User } from '../types';

interface ContextValue {
	user: User | null;
	cart: CartItem[];
	notification: string;
	notificationKey: number;
	login: (email: string, password: string) => Promise<User>;
	logout: () => void;
	addToCart: (product: Product, quantity?: number) => void;
	replaceCart: (items: CartItem[]) => void;
	notify: (message: string) => void;
	setQty: (id: string, quantity: number) => void;
	removeFromCart: (id: string) => void;
	clearCart: () => void;
}

const C = createContext<ContextValue>(null!);

export function AppProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(() => {
		const storedUser = localStorage.getItem('demoUser');
		return storedUser ? JSON.parse(storedUser) : null;
	});
	const [cart, setCart] = useState<CartItem[]>([]);
	const [notification, setNotification] = useState('');
	const [notificationKey, setNotificationKey] = useState(0);

	useEffect(() => {
		if (!notificationKey) {
			return;
		}

		const timeout = window.setTimeout(() => setNotification(''), 3000);
		return () => window.clearTimeout(timeout);
	}, [notificationKey]);

	useEffect(() => {
		if (user) {
			localStorage.setItem('demoUser', JSON.stringify(user));
		} else {
			localStorage.removeItem('demoUser');
		}
	}, [user]);

	async function login(email: string, password: string): Promise<User> {
		const { data } = await api.get(
			`/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
		);

		if (!data.length) {
			throw new Error('Invalid email or password');
		}

		const { password: _, ...safe } = data[0];
		setUser(safe);
		return safe;
	}

	function addToCart(product: Product, quantity = 1) {
		setCart((oldCart) => {
			const found = oldCart.find((item) => item.product.id === product.id);

			return found
				? oldCart.map((item) =>
						item.product.id === product.id
							? { ...item, quantity: item.quantity + quantity }
							: item,
					)
				: [...oldCart, { product, quantity }];
		});
	}

	function notify(message: string) {
		setNotification(message);
		setNotificationKey(key => key + 1);
	}

	return (
		<C.Provider
			value={{
				user,
				cart,
				notification,
				notificationKey,
				login,
				logout: () => {
					setUser(null);
					setCart([]);
				},
				addToCart,
				replaceCart: items => setCart(items),
				notify,
				setQty: (id, quantity) =>
					setCart((oldCart) =>
						oldCart.map((item) =>
							item.product.id === id
								? { ...item, quantity: Math.max(1, quantity) }
								: item,
						),
					),
				removeFromCart: (id) =>
					setCart((oldCart) =>
						oldCart.filter((item) => item.product.id !== id),
					),
				clearCart: () => setCart([]),
			}}
		>
			{children}
		</C.Provider>
	);
}

export const useApp = () => useContext(C);
