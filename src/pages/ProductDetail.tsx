import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Product } from '../types';

export default function ProductDetail() {
	const { id } = useParams();
	const [product, setProduct] = useState<Product | null>(null);
	const [quantity, setQuantity] = useState(1);
	const { addToCart, user, notify } = useApp();
	const navigate = useNavigate();

	useEffect(() => {
		api
			.get<Product>(`/products/${id}`)
			.then(response => setProduct(response.data))
			.catch(() => setProduct(null));
	}, [id]);

	if (!product) {
		return (
			<div className="max-w-5xl mx-auto p-8">
				<Link to="/" className="text-teal">
					← Back to catalogue
				</Link>
				<p className="mt-8">Product not found.</p>
			</div>
		);
	}

	const currentProduct = product;
	const stock = currentProduct.batches.reduce(
		(sum, batch) => sum + batch.quantity,
		0,
	);
	const productDetails: [string, string][] = [
		['Composition', currentProduct.composition],
		['Strength', currentProduct.strength],
		['Dosage form', currentProduct.form],
		['Pack size', currentProduct.packSize],
		['Manufacturer', currentProduct.manufacturer],
		['Availability', `${stock} units`],
		[
			'Prescription',
			currentProduct.prescriptionRequired ? 'Required' : 'Not required',
		],
		['Product ID', currentProduct.id],
	];

	function addProductToCart() {
		if (!user) {
			navigate('/login', {
				state: { addProductId: currentProduct.id, addQuantity: quantity },
			});
			return;
		}

		addToCart(currentProduct, quantity);
		notify('Added to cart successfully.');
		navigate('/cart');
	}

	return (
		<div className="page-gutter py-5">
			<Link
				to={user ? '/catalogue' : '/#catalogue'}
				className="text-teal text-sm font-semibold flex items-center gap-2"
			>
				<ArrowLeft size={15} /> Back to catalogue
			</Link>

			<div className="grid md:grid-cols-2 gap-8 mt-5 bg-white border border-slate-100 rounded-3xl p-6 md:p-8">
				<div>
					<img
						src={currentProduct.image}
						alt={`Illustrative product image for ${currentProduct.name}`}
						className="w-full h-80 md:h-[430px] object-cover rounded-2xl bg-mist"
					/>
					<div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
						<ShieldCheck size={15} className="text-teal" />
						Product information for catalogue demonstration
					</div>
				</div>

				<div>
					<span className="eyebrow">{product.category}</span>
					<h1 className="heading mt-2">{product.name}</h1>
					<p className="text-slate-500 mt-2">
						{product.brand} · {product.manufacturer}
					</p>
					<div className="my-5">
						<b className="text-3xl text-ink">₹{product.price}</b>
						<span className="line-through text-slate-400 ml-3">
							₹{product.mrp}
						</span>
						<span className="text-xs text-slate-500 ml-2">
							per {product.packSize}
						</span>
					</div>
					<p className="text-slate-600 leading-7">{product.description}</p>

					<div className="grid grid-cols-2 gap-3 my-6">
						{productDetails.map(([label, value]) => (
							<div className="detail-cell" key={label}>
								<small>{label}</small>
								<b>{value}</b>
							</div>
						))}
					</div>

					<div className="flex gap-3">
						<input
							aria-label="Quantity"
							className="field !w-24 !mb-0"
							type="number"
							min="1"
							max={stock}
							value={quantity}
							onChange={event =>
								setQuantity(
									Math.max(
										1,
										Math.min(stock, Number(event.target.value)),
									),
								)
							}
						/>
						<button
							className="primary flex-1"
							disabled={stock === 0 || quantity > stock}
							onClick={addProductToCart}
						>
							<ShoppingCart size={17} />
							{user ? 'Add to cart' : 'Login to add to cart'}
						</button>
					</div>

					{product.prescriptionRequired && (
						<p className="text-xs text-amber-700 mt-3">
							Prescription-required item: applicable prescription checks are
							outside this demo.
						</p>
					)}
				</div>
			</div>

			{user?.role === 'admin' && (
				<section className="mt-6 bg-white border border-slate-100 rounded-2xl p-6">
					<div className="flex items-center justify-between mb-4">
						<div>
							<p className="eyebrow">INVENTORY TRACEABILITY</p>
							<h2 className="font-bold text-ink text-xl mt-1">
								Batch information
							</h2>
						</div>
						<span className="pill">{product.batches.length} batches</span>
					</div>
					<p className="text-sm text-slate-500 mb-4">
						Review manufacturing, expiry, and stock quantities for each batch.
					</p>
					<div className="overflow-x-auto">
						<table>
							<thead>
								<tr>
									<th>Batch number</th>
									<th>Manufacturing date</th>
									<th>Expiry date</th>
									<th>Quantity</th>
								</tr>
							</thead>
							<tbody>
								{product.batches.map(batch => (
									<tr key={batch.batchNo}>
										<td>{batch.batchNo}</td>
										<td>{batch.mfgDate}</td>
										<td>{batch.expiryDate}</td>
										<td>{batch.quantity}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</section>
			)}
		</div>
	);
}
