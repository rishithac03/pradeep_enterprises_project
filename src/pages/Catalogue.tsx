import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Product } from '../types';

export default function Catalogue() {
	const [items, setItems] = useState<Product[]>([]);
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState('All');
	const [manufacturer, setManufacturer] = useState('All');
	const [form, setForm] = useState('All');
	const [availability, setAvailability] = useState('All');
	const [currentPage, setCurrentPage] = useState(1);
	const [error, setError] = useState('');
	const { addToCart, notify } = useApp();
	const productsPerPage = 15;

	useEffect(() => {
		api
			.get<Product[]>('/products')
			.then(response => setItems(response.data))
			.catch(() => setError('Could not load the catalogue. Please try again.'));
	}, []);

	const categories = [...new Set(items.map(product => product.category))];
	const manufacturers = [
		'All',
		...new Set(items.map(product => product.manufacturer)),
	];
	const dosageForms = ['All', ...new Set(items.map(product => product.form))];
	const filteredProducts = useMemo(
		() =>
			items.filter(product => {
				const stock = product.batches.reduce(
					(total, batch) => total + batch.quantity,
					0,
				);
				const matchesAvailability =
					availability === 'All' ||
					(availability === 'In stock'
						? stock > 0
						: availability === 'Low stock'
							? stock > 0 && stock <= product.reorderLevel
							: stock === 0);
				const matchesSearch =
					`${product.name} ${product.brand} ${product.composition} ${product.manufacturer}`
						.toLowerCase()
						.includes(query.toLowerCase());

				return (
					matchesSearch &&
					(category === 'All' || product.category === category) &&
					(manufacturer === 'All' ||
						product.manufacturer === manufacturer) &&
					(form === 'All' || product.form === form) &&
					matchesAvailability
				);
			}),
		[items, query, category, manufacturer, form, availability],
	);
	const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
	const paginatedProducts = filteredProducts.slice(
		(currentPage - 1) * productsPerPage,
		currentPage * productsPerPage,
	);

	useEffect(() => {
		setCurrentPage(1);
	}, [query, category, manufacturer, form, availability]);

	useEffect(() => {
		if (currentPage > totalPages && totalPages > 0) {
			setCurrentPage(totalPages);
		}
	}, [currentPage, totalPages]);

	function clearFilters() {
		setQuery('');
		setCategory('All');
		setManufacturer('All');
		setForm('All');
		setAvailability('All');
	}

	function selectCategory(nextCategory: string) {
		setCategory(nextCategory);
		document
			.getElementById('catalogue')
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function addProductToCart(product: Product) {
		addToCart(product);
		notify('Added to cart successfully.');
	}

	return (
		<>
			<div id="catalogue" className="flex items-end justify-between gap-3 mb-4">
				<div>
					<p className="eyebrow">DISTRIBUTOR CATALOGUE</p>
					<h1 className="heading">Explore medicines</h1>
					<p className="muted">
						Search by product, brand, composition, or filter by pharmacy
						inventory details.
					</p>
				</div>
				<span className="pill shrink-0">{filteredProducts.length} products</span>
			</div>

			<div className="catalog-layout">
				<aside className="filter-panel">
					<div className="flex items-center justify-between mb-3">
						<b>Categories</b>
						<button
							type="button"
							onClick={clearFilters}
							className="text-xs font-bold text-teal"
						>
							Clear
						</button>
					</div>
					<div className="filter-options">
						<button
							type="button"
							onClick={() => selectCategory('All')}
							className={category === 'All' ? 'filter-selected' : ''}
						>
							All categories <span>{items.length}</span>
						</button>
						{categories.map(itemCategory => (
							<button
								type="button"
								key={itemCategory}
								onClick={() => selectCategory(itemCategory)}
								className={
									category === itemCategory ? 'filter-selected' : ''
								}
							>
								{itemCategory}
								<span>
									{
										items.filter(
											product => product.category === itemCategory,
										).length
									}
								</span>
							</button>
						))}
					</div>
				</aside>

				<div className="min-w-0">
					<div className="catalog-toolbar">
						<div className="catalog-search">
							<Search
								className="absolute left-3 top-2.5 text-slate-400"
								size={17}
							/>
							<input
								aria-label="Search products"
								className="field !pl-10 !mb-0"
								placeholder="Search name, brand, salt..."
								value={query}
								onChange={event => setQuery(event.target.value)}
							/>
						</div>
						<select
							aria-label="Filter by manufacturer"
							className="field !mb-0"
							value={manufacturer}
							onChange={event => setManufacturer(event.target.value)}
						>
							{manufacturers.map(itemManufacturer => (
								<option key={itemManufacturer} value={itemManufacturer}>
									{itemManufacturer === 'All'
										? 'All manufacturers'
										: itemManufacturer}
								</option>
							))}
						</select>
						<select
							aria-label="Filter by dosage form"
							className="field !mb-0"
							value={form}
							onChange={event => setForm(event.target.value)}
						>
							{dosageForms.map(dosageForm => (
								<option key={dosageForm} value={dosageForm}>
									{dosageForm === 'All' ? 'All dosage forms' : dosageForm}
								</option>
							))}
						</select>
						<select
							aria-label="Filter by stock availability"
							className="field !mb-0"
							value={availability}
							onChange={event => setAvailability(event.target.value)}
						>
							<option value="All">Any availability</option>
							<option value="In stock">In stock</option>
							<option value="Low stock">Low stock</option>
							<option value="Out of stock">Out of stock</option>
						</select>
					</div>

					<p className="text-sm text-slate-500 mb-3">
						Showing <b className="text-ink">{filteredProducts.length}</b>{' '}
						products
					</p>

					{error && <p className="text-red-600 text-sm mb-3">{error}</p>}

					<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 items-stretch">
						{paginatedProducts.map(product => (
							<article className="product-card catalogue-product-card" key={product.id}>
								<Link to={`/product/${product.id}`}>
									<img
										src={product.image}
										alt={`Illustrative product image for ${product.name}`}
										className="product-image"
									/>
									<div className="p-3 catalogue-product-content">
										<div className="catalogue-product-meta flex justify-between gap-2">
											<span className="eyebrow truncate">{product.category}</span>
											{product.prescriptionRequired && (
												<span className="text-[10px] text-amber-700">
													Rx
												</span>
											)}
										</div>
										<h2 className="catalogue-product-name font-bold text-base text-ink mt-2">
											{product.name}
										</h2>
										<p className="catalogue-product-brand text-xs text-slate-500 mt-1">
											{product.brand} · {product.manufacturer}
										</p>
										<p className="catalogue-product-description text-xs text-slate-500 mt-2 line-clamp-2">
											{product.composition} · {product.strength} ·{' '}
											{product.packSize}
										</p>
										<div className="catalogue-product-price mt-3 flex items-end justify-between gap-2">
											<div className="whitespace-nowrap">
												<b className="text-lg text-ink">
													₹{product.price}
												</b>
												<span className="line-through text-xs text-slate-400 ml-1">
													₹{product.mrp}
												</span>
											</div>
											<span className="text-[11px] text-teal font-bold">
												Details →
											</span>
										</div>
									</div>
								</Link>
								<div className="catalogue-product-actions px-3 pb-3">
									<button
										className="secondary w-full"
										onClick={() => addProductToCart(product)}
									>
										<ShoppingCart size={15} /> Add to cart
									</button>
								</div>
							</article>
						))}
					</div>

					{totalPages > 1 && (
						<nav
							className="flex flex-wrap justify-center items-center gap-2 mt-6"
							aria-label="Catalogue pages"
						>
							<button
								type="button"
								className="secondary"
								disabled={currentPage === 1}
								onClick={() => setCurrentPage(page => page - 1)}
							>
								Previous
							</button>
							{Array.from({ length: totalPages }, (_, index) => index + 1).map(
								page => (
									<button
										key={page}
										type="button"
										className={page === currentPage ? 'primary' : 'secondary'}
										aria-current={page === currentPage ? 'page' : undefined}
										aria-label={`Page ${page}`}
										onClick={() => setCurrentPage(page)}
									>
										{page}
									</button>
								),
							)}
							<button
								type="button"
								className="secondary"
								disabled={currentPage === totalPages}
								onClick={() => setCurrentPage(page => page + 1)}
							>
								Next
							</button>
						</nav>
					)}

					{!error && !filteredProducts.length && (
						<div className="empty mt-3">
							No products match these filters. Try changing your search.
						</div>
					)}
				</div>
			</div>
		</>
	);
}
