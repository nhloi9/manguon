const mongoose = require('mongoose');

const OrderRepo = require('../repository/orderRepo');
const ProductRepo = require('../repository/productRepo');
const UserRepo = require('../repository/userRepo');

const Mail = require('../mail/OrderMail');

const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// --Admin--
const getAllOrders = async (req, res, next) => {
	try {
		const orders = await OrderRepo.getAllOrders({});
		return res.status(200).json({message: 'All Orders', data: orders});
	} catch (error) {
		next(error);
	}
};

const getDetailOrder = async (req, res, next) => {
	try {
		const orderId = req.params.id;
		const order = await OrderRepo.findOrder({_id: orderId});
		if (!order) {
			return res.status(400).json({message: 'Order not found'});
		}
		return res.status(200).json({data: order});
	} catch (error) {
		next(error);
	}
};
const updateOrder = async (req, res, next) => {
	try {
		const orderId = req.params.id;
		const order = await OrderRepo.updateOrder(orderId, req.body.status);
		if (!order) {
			return res.status(400).json({message: 'Order not found'});
		}
		return res.status(200).json({message: 'Update Order', data: order});
	} catch (error) {
		next(error);
	}
};

// --User
const createOrder = async (req, res, next) => {
	const session = await mongoose.startSession();
	try {
		session.startTransaction();
		const order = await OrderRepo.createOrder(
			{
				...req.body,
				userId: req.payload._id,
				fullName: req.payload.fullName,
			},
			session
		);
		if (!order) {
			return res.status(400).json({message: 'Order not found'});
		}
		await UserRepo.increaseOrderNumber(req.payload._id, 1, session);

		const listProductNames = order.orderItem.map((item) => item.name);
		for (let item of order.orderItem) {
			await ProductRepo.updateAmountProduct(
				item.product,
				-item.amount,
				session
			);
			await ProductRepo.updateSoldProduct(item.product, item.amount, session);
		}

		await session.commitTransaction();

		void Mail.sendEmailOrderProduct({
			fullName: req.payload.fullName,
			email: req.payload.email,
			orderItem: order.orderItem,
			totalPrice: order.totalPrice,
		}).catch((err) => console.log(err));

		return res.status(200).json({message: 'Order success', data: order});
	} catch (error) {
		await session.abortTransaction();
		res.statusCode = 400;
		res.json({
			message: error.message,
		});
		next(error);
	} finally {
		await session.endSession();
	}
};

const getAllOrderUser = async (req, res, next) => {
	try {
		const userId = req.payload.id;
		const order = await OrderRepo.getAllOrders({userId});
		if (!order) {
			return res.status(400).json({message: 'Order not found'});
		}
		return res.status(200).json({message: 'All Orders', data: order});
	} catch (error) {
		next(error);
	}
};
const cancelOrder = async (req, res, next) => {
	try {
		const orderId = req.params.id;
		const order = await OrderRepo.findOrder({_id: orderId});
		if (!order) {
			return res.status(400).json({message: 'Order not found'});
		}
		if (order.status !== 'pending') {
			return res.status(400).json({message: 'cannot cancel this order'});
		}
		const cancelOrder = await OrderRepo.cancelOrder(orderId);
		return res.status(200).json({message: 'Cancel Order', data: cancelOrder});
	} catch (error) {
		next(error);
	}
};

const createCheckoutSession = async (req, res, next) => {
	try {
		const session = await stripe.checkout.sessions.create({
			payment_method_types: ['card'],
			mode: 'payment',
			line_items: [
				{
					price_data: {
						currency: 'vnd',
						product_data: {
							name: 'Tổng tiền',
						},
						unit_amount: req.body.totalPrice,
					},
					quantity: 1,
				},
			],
			metadata: {
				order_payload: JSON.stringify(req.body),
			},
			success_url: `${process.env.CLIENT_URL}/payment-callback?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: `${process.env.CLIENT_URL}`,
		});

		res.json({url: session.url});
	} catch (err) {
		res.status(500).json({error: err.message});
	}
};

const paymentSuccess = async (req, res, next) => {
	const session = await mongoose.startSession();

	let paymentIntentId;
	try {
		session.startTransaction();
		const {sessionId} = req.body;

		const existed = await OrderRepo.findOrder({stripeSessionId: sessionId});
		if (existed) {
			return res
				.status(200)
				.json({message: 'Order already processed', data: existed});
		}

		const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);

		paymentIntentId = stripeSession.payment_intent;

		const payload = JSON.parse(stripeSession.metadata.order_payload);

		const order = await OrderRepo.createOrder(
			{
				...payload,
				stripeSessionId: sessionId,
			},
			session
		);
		if (!order) {
			return res.status(400).json({message: 'Order not found'});
		}

		const listProductNames = order.orderItem.map((item) => item.name);
		for (let item of order.orderItem) {
			await ProductRepo.updateAmountProduct(
				item.product,
				-item.amount,
				session
			);
			await ProductRepo.updateSoldProduct(item.product, item.amount, session);
		}

		await UserRepo.increaseOrderNumber(req.payload._id, 1, session);
		await session.commitTransaction();

		void Mail.sendEmailOrderProduct({
			fullName: req.payload.fullName,
			email: req.payload.email,
			orderItem: order.orderItem,
			totalPrice: order.totalPrice,
		}).catch((err) => console.log(err));

		return res.status(200).json({message: 'Order success', data: order});
	} catch (error) {
		if (paymentIntentId)
			await stripe.refunds
				.create({
					payment_intent: paymentIntentId,
				})
				.catch((err) => console.log(err));
		await session.abortTransaction();
		res.statusCode = 400;
		res.json({
			message: error.message,
		});
		next(error);
	} finally {
		await session.endSession();
	}
};
module.exports = {
	createOrder,
	updateOrder,
	getAllOrders,
	getAllOrderUser,
	getDetailOrder,
	cancelOrder,
	createCheckoutSession,
	paymentSuccess,
};
