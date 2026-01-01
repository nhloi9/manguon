import HomePage from '../pages/HomePage/HomePage';
import OrderPage from '../pages/OrderPage/OrderPage';
import ProductsPage from '../pages/ProductsPage/ProductsPage';
import NotFoundPage from '../pages/NotFoundPage/NotFoundPage';
import ProductDetailsPage from '../pages/ProductsPage/ProductDetailsPage';
import AdminPage from '../pages/AdminPage/AdminPage';
import MyOrderPage from '../pages/MyOder';
import PaymentPage from '../pages/PaymentPage/PaymentPage';
import OrderSucess from '../pages/OrderSuccess';
import DetailsOrderPage from '../pages/DetailsOrderPage/DetailsOrderPage';
import Review from '../pages/Review';
import Knowledge from '../pages/Knowledge';
import Fix from '../pages/Fix';
import Guarantee from '../pages/Guarantee';
import PaymentCallback from '../pages/PaymentCallback';

export const routes = [
	{
		path: '/',
		element: HomePage,
		isShowHeader: true,
	},
	{
		path: '/knowledge',
		element: Knowledge,
		isShowHeader: true,
	},
	{
		path: '/fix',
		element: Fix,
		isShowHeader: true,
	},
	{
		path: '/guarantee',
		element: Guarantee,
		isShowHeader: true,
	},
	{path: '/payment', element: PaymentPage, isShowHeader: true},
	{
		path: '/my-order',
		element: MyOrderPage,
		isShowHeader: true,
	},
	{path: '/orderSuccess', element: OrderSucess, isShowHeader: true},
	{path: '/payment-callback', element: PaymentCallback},
	{
		path: '/order',
		element: OrderPage,
		isShowHeader: true,
	},
	{
		path: '/products/:page',
		element: ProductsPage,
		isShowHeader: true,
	},
	{
		path: '/products',
		element: ProductsPage,
		isShowHeader: true,
	},

	{
		path: '/product-details/:id',
		element: ProductDetailsPage,
		isShowHeader: true,
	},
	{
		path: '/admin',
		element: AdminPage,
		isShowHeader: false,
		isPrivated: true,
	},
	{
		path: '/details-order/:id',
		element: DetailsOrderPage,
		isShowHeader: true,
	},
	{
		path: '/review/:id',
		element: Review,
		isShowHeader: true,
	},
	{
		path: '*',
		element: NotFoundPage,
	},
];
