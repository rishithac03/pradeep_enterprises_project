import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
	ArrowLeft,
	ArrowRight,
	BadgeCheck,
	Building2,
	ClipboardList,
	MapPin,
	Minus,
	PackageCheck,
	Plus,
	ShieldCheck,
	ShoppingBag,
	Trash2,
	Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Order, Product } from '../types';

type PaymentMethod = 'Cash on delivery' | 'Bank transfer';

const currency = new Intl.NumberFormat('en-IN', {
	style: 'currency',
	currency: 'INR',
	maximumFractionDigits: 2,
});

export default function Cart() {
	const { cart, setQty, removeFromCart, clearCart, user, notify } = useApp();
	const [address, setAddress] = useState('');
	const [paymentMethod, setPaymentMethod] =
		useState<PaymentMethod>('Cash on delivery');
	const [message, setMessage] = useState('');
	const [error, setError] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [quantityDrafts, setQuantityDrafts] = useState<Record<string, string>>({});
	const navigate = useNavigate();
	const subtotal = cart.reduce(
		(sum, item) => sum + item.quantity * item.product.price,
		0,
	);
	const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);

	async function submitCheckout(
		event: FormEvent<HTMLFormElement> | undefined,
		type: 'order' | 'quotation',
	) {
		event?.preventDefault();
		setMessage('');
		setError(false);

		if (!cart.length) {
			setError(true);
			setMessage('Add products to your cart before continuing.');
			return;
		}

		if (!user) {
			setError(true);
			setMessage('Please sign in before continuing.');
			return;
		}

		if (!address.trim()) {
			setError(true);
			setMessage('Enter a delivery address before continuing.');
			return;
		}

		setSubmitting(true);

		try {
			const freshProducts =
				type === 'order'
					? await Promise.all(
							cart.map(item =>
								api.get<Product>(`/products/${item.product.id}`),
							),
						)
					: [];

			if (type === 'order') {
				for (let index = 0; index < cart.length; index += 1) {
					const product = freshProducts[index].data;
					const available = product.batches.reduce(
						(sum, batch) => sum + batch.quantity,
						0,
					);

					if (available < cart[index].quantity) {
						throw new Error(
							`Insufficient stock for ${cart[index].product.name}. Available: ${available}`,
						);
					}
				}
			}

			const order: Order = {
				id: `${type === 'order' ? 'ORD' : 'QUO'}${Date.now()}`,
				customerId: user.id,
				customerName: user.name,
				customerEmail: user.email,
				customerPhone: user.phone,
				businessName: user.businessName,
				items: cart.map(item => ({
					productId: item.product.id,
					name: item.product.name,
					quantity: item.quantity,
					price: item.product.price,
				})),
				total: subtotal,
				status: type === 'order' ? 'Placed' : 'Quotation requested',
				createdAt: new Date().toISOString(),
				deliveryAddress: address.trim(),
				...(type === 'order' ? { paymentMethod } : {}),
				type,
			};

			if (type === 'order') {
				for (let index = 0; index < cart.length; index += 1) {
					const product = freshProducts[index].data;
					let remaining = cart[index].quantity;
					const batches = [...product.batches]
						.sort((first, second) =>
							first.expiryDate.localeCompare(second.expiryDate),
						)
						.map(batch => {
							const quantityToRemove = Math.min(batch.quantity, remaining);
							remaining -= quantityToRemove;

							return {
								...batch,
								quantity: batch.quantity - quantityToRemove,
							};
						});

					await api.patch(`/products/${product.id}`, { batches });
				}
			}

			await api.post('/orders', order);
			clearCart();
			notify(
				type === 'order'
					? 'Order placed successfully.'
					: 'Quotation request sent successfully.',
			);
			navigate('/my-orders');
		} catch (submitError) {
			setError(true);
			setMessage(
				submitError instanceof Error
					? submitError.message
					: 'Could not complete your request. Please try again.',
			);
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<div className="checkout-page">
			<div className="checkout-heading">
				<div>
					<p className="eyebrow">YOUR ORDER</p>
					<h1 className="heading">Shopping cart</h1>
					<p className="muted">
						Review your items, delivery details, and preferred payment method.
					</p>
				</div>
				<div className="checkout-stepper" aria-label="Checkout steps">
					<span className="checkout-step-active"><ShoppingBag size={15} /> Cart</span>
					<span className="checkout-step-line" />
					<span><MapPin size={15} /> Delivery</span>
					<span className="checkout-step-line" />
					<span><BadgeCheck size={15} /> Review</span>
				</div>
			</div>

			{!cart.length ? (
				<section className="checkout-empty">
					<div><ShoppingBag size={27} /></div>
					<h2>Your cart is waiting for products</h2>
					<p>Browse the catalogue and add items to start an order.</p>
					<Link to="/catalogue" className="primary">
						Browse catalogue <ArrowRight size={16} />
					</Link>
				</section>
			) : (
				<form
					className="checkout-layout"
					onSubmit={event => submitCheckout(event, 'order')}
				>
					<div className="checkout-main">
						<section className="checkout-section">
							<div className="checkout-section-heading">
								<div className="checkout-section-icon"><ShoppingBag size={18} /></div>
								<div>
									<h2>Order items</h2>
									<p>{cart.length} products · {totalUnits} units</p>
								</div>
							</div>

							<div className="checkout-items">
								{cart.map(item => (
									<article className="checkout-item" key={item.product.id}>
										<Link
											to={`/product/${item.product.id}`}
											className="checkout-item-image"
										>
											<img
												src={item.product.image}
												alt={`Illustrative product image for ${item.product.name}`}
											/>
										</Link>
										<div className="checkout-item-info">
											<span className="checkout-item-category">
												{item.product.category}
											</span>
											<Link
												to={`/product/${item.product.id}`}
												className="checkout-item-name"
											>
												{item.product.name}
											</Link>
											<p>{item.product.brand} · {item.product.packSize}</p>
											<div className="checkout-quantity" aria-label={`Quantity for ${item.product.name}`}>
												<button
													type="button"
													aria-label={`Decrease quantity by 50 for ${item.product.name}`}
													onClick={() => {
														setQuantityDrafts(drafts => {
															const next = { ...drafts };
															delete next[item.product.id];
															return next;
														});
														setQty(item.product.id, Math.max(1, item.quantity - 50));
													}}
													disabled={item.quantity <= 1}
												>
													<Minus size={13} />
												</button>
												<input
													type="number"
													min="1"
													step="1"
													inputMode="numeric"
													aria-label={`Enter quantity for ${item.product.name}`}
													value={quantityDrafts[item.product.id] ?? item.quantity}
													onChange={event => {
														const value = event.target.value;
														setQuantityDrafts(drafts => ({
															...drafts,
															[item.product.id]: value,
														}));
														if (/^[1-9]\d*$/.test(value)) {
															setQty(item.product.id, Number(value));
														}
													}}
													onBlur={() => {
														const value = quantityDrafts[item.product.id];
														if (value === undefined) return;
														if (/^[1-9]\d*$/.test(value)) {
															setQty(item.product.id, Number(value));
														}
														setQuantityDrafts(drafts => {
															const next = { ...drafts };
															delete next[item.product.id];
															return next;
														});
													}}
												/>
												<button
													type="button"
													aria-label={`Increase quantity by 50 for ${item.product.name}`}
													onClick={() => {
														setQuantityDrafts(drafts => {
															const next = { ...drafts };
															delete next[item.product.id];
															return next;
														});
														setQty(item.product.id, item.quantity + 50);
													}}
												>
													<Plus size={13} />
												</button>
											</div>
										</div>
										<div className="checkout-item-price">
											<b>{currency.format(item.quantity * item.product.price)}</b>
											<span>{currency.format(item.product.price)} / unit</span>
											<button
												type="button"
												className="checkout-remove"
												onClick={() => removeFromCart(item.product.id)}
											>
												<Trash2 size={14} /> Remove
											</button>
										</div>
									</article>
								))}
							</div>
						</section>

						<section className="checkout-section">
							<div className="checkout-section-heading">
								<div className="checkout-section-icon"><MapPin size={18} /></div>
								<div>
									<h2>Delivery address</h2>
									<p>Where should we deliver your order?</p>
								</div>
							</div>
							<div className="checkout-address-card">
								<div className="checkout-address-customer">
									<div className="checkout-customer-avatar">
										{user?.name?.slice(0, 1).toUpperCase() || 'U'}
									</div>
									<div>
										<b>{user?.businessName || user?.name}</b>
										<span>{user?.name}{user?.phone ? ` · ${user.phone}` : ''}</span>
									</div>
								</div>
								<label className="field-label" htmlFor="delivery-address">
									Full delivery address <span className="text-red-500">*</span>
								</label>
								<textarea
									id="delivery-address"
									className="field !mb-0"
									rows={3}
									required
									value={address}
									onChange={event => setAddress(event.target.value)}
									placeholder="Building, street, area, city, state, PIN code"
								/>
							</div>
						</section>

						<section className="checkout-section">
							<div className="checkout-section-heading">
								<div className="checkout-section-icon"><Building2 size={18} /></div>
								<div>
									<h2>Payment method</h2>
									<p>Choose how you would like to pay for this order.</p>
								</div>
							</div>
							<div className="checkout-payment-options">
								{([
									{
										method: 'Cash on delivery' as const,
										title: 'Cash on delivery',
										description: 'Pay when your order is delivered.',
										icon: Truck,
									},
									{
										method: 'Bank transfer' as const,
										title: 'Bank transfer',
										description: 'Our team will share payment details after confirmation.',
										icon: Building2,
									},
								]).map(option => {
									const Icon = option.icon;
									return (
										<label
											key={option.method}
											className={`checkout-payment-option ${paymentMethod === option.method ? 'selected' : ''}`}
										>
											<input
												type="radio"
												name="payment-method"
												value={option.method}
												checked={paymentMethod === option.method}
												onChange={() => setPaymentMethod(option.method)}
											/>
											<span className="checkout-payment-icon"><Icon size={18} /></span>
											<span className="checkout-payment-copy">
												<b>{option.title}</b>
												<small>{option.description}</small>
											</span>
											<span className="checkout-radio" />
										</label>
									);
								})}
							</div>
							<p className="checkout-payment-disclaimer">
								<ShieldCheck size={15} />
								Online card/UPI payments are not enabled in this demo.
							</p>
						</section>
					</div>

					<aside className="checkout-summary">
						<div className="checkout-summary-title">
							<ClipboardList size={18} />
							<h2>Order summary</h2>
						</div>
						<div className="checkout-summary-count">
							<span>Items ({totalUnits})</span>
							<b>{currency.format(subtotal)}</b>
						</div>
						<div className="checkout-summary-row">
							<span>Delivery</span>
							<b className="checkout-free">To be confirmed</b>
						</div>
						<div className="checkout-summary-row">
							<span>Taxes</span>
							<span>As applicable</span>
						</div>
						<div className="checkout-summary-total">
							<span>Subtotal</span>
							<b>{currency.format(subtotal)}</b>
						</div>
						<p className="checkout-summary-note">
							Delivery charges and applicable taxes will be confirmed by our
							team. No extra charges are added here.
						</p>
						{message && (
							<p className={error ? 'checkout-feedback error' : 'checkout-feedback'} role={error ? 'alert' : 'status'}>
								{message}
							</p>
						)}
						<button
							type="submit"
							className="primary checkout-submit"
							disabled={submitting}
						>
							{submitting ? 'Placing order…' : 'Place order'}
							<ArrowRight size={16} />
						</button>
						<button
							type="button"
							className="checkout-quote-button"
							disabled={submitting}
							onClick={event => {
								event.preventDefault();
								void submitCheckout(undefined, 'quotation');
							}}
						>
							{submitting ? 'Sending request…' : 'Request a quotation'}
						</button>
						<p className="checkout-stock-note">
							<PackageCheck size={15} />
							{paymentMethod === 'Bank transfer'
								? 'Payment instructions will be provided after order confirmation.'
								: 'Stock is checked again when you place the order.'}
						</p>
						<Link to="/catalogue" className="checkout-continue">
							<ArrowLeft size={14} /> Continue shopping
						</Link>
					</aside>
				</form>
			)}
		</div>
	);
}
