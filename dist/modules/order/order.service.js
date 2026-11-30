"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var OrderService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = exports.OrderStatusLabelsUz = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("./schemas/order.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const counter_schema_1 = require("./schemas/counter.schema");
const telegram_service_1 = require("../telegram/telegram.service");
const tenant_service_1 = require("../tenant/tenant.service");
const basket_service_1 = require("../basket/basket.service");
exports.OrderStatusLabelsUz = {
    [order_schema_1.OrderStatus.NEW]: { text: 'Yangi', emoji: '🟡' },
    [order_schema_1.OrderStatus.CONFIRMED]: { text: 'Tasdiqlandi', emoji: '✅' },
    [order_schema_1.OrderStatus.SHIPPING]: { text: "Yetkazilmoqda (Yo'lda)", emoji: '🚚' },
    [order_schema_1.OrderStatus.DELIVERED]: { text: 'Yetkazib berildi', emoji: '🎁' },
    [order_schema_1.OrderStatus.COMPLETED]: { text: 'Yakunlandi', emoji: '🎉' },
    [order_schema_1.OrderStatus.CANCELLED]: { text: 'Bekor qilindi', emoji: '❌' },
};
let OrderService = OrderService_1 = class OrderService {
    constructor(orderModel, productModel, tenantModel, clientModel, counterModel, telegramService, tenantService, basketService) {
        this.orderModel = orderModel;
        this.productModel = productModel;
        this.tenantModel = tenantModel;
        this.clientModel = clientModel;
        this.counterModel = counterModel;
        this.telegramService = telegramService;
        this.tenantService = tenantService;
        this.basketService = basketService;
        this.logger = new common_1.Logger(OrderService_1.name);
    }
    async create(createOrderDto) {
        const { tenantId, clientId, items } = createOrderDto;
        const tenant = await this.tenantModel.findById(tenantId).exec();
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID "${tenantId}" not found`);
        }
        const client = await this.clientModel.findOne({ _id: clientId, tenantId, isBlocked: { $ne: true } }).exec();
        if (!client) {
            throw new common_1.NotFoundException(`Client with ID "${clientId}" not found or is blocked`);
        }
        if (items.length === 0) {
            throw new common_1.BadRequestException('Order items cannot be empty');
        }
        const rate = await this.tenantService.getActiveRate(tenantId);
        let totalPrice = 0;
        const orderItemsToSave = [];
        const itemsDetailsForNotification = [];
        const deductedItems = [];
        for (const item of items) {
            const product = await this.productModel.findById(item.productId).exec();
            if (!product) {
                throw new common_1.NotFoundException(`Product with ID "${item.productId}" not found`);
            }
            if (product.tenantId.toString() !== tenantId) {
                throw new common_1.BadRequestException(`Product ${product._id} does not belong to tenant ${tenantId}`);
            }
            let basePrice = product.price;
            let discountPrice = product.discount_price;
            let costPrice = product.cost_price || 0;
            let variantTitle = '';
            let variantAttributes = undefined;
            if (item.variantId) {
                const variant = product.variants?.find(v => v._id.toString() === item.variantId);
                if (!variant) {
                    throw new common_1.NotFoundException(`Mahsulot varianti topilmadi: ${item.variantId}`);
                }
                if (variant.inStock === false) {
                    throw new common_1.BadRequestException(`"${product.title}" mahsulot varianti omborda qolmagan`);
                }
                if (product.hasVariantPricing) {
                    basePrice = variant.price ?? product.price;
                    discountPrice = variant.discount_price ?? product.discount_price;
                    costPrice = variant.cost_price ?? product.cost_price ?? 0;
                }
                variantAttributes = variant.attributes;
                if (variant.attributes) {
                    const attrs = [];
                    for (const [key, value] of variant.attributes.entries()) {
                        attrs.push(`${key}: ${value}`);
                    }
                    if (attrs.length > 0) {
                        variantTitle = ` (${attrs.join(', ')})`;
                    }
                }
            }
            else {
                if (product.inStock === false) {
                    throw new common_1.BadRequestException(`"${product.title}" mahsuloti omborda qolmagan`);
                }
            }
            if (item.variantId) {
                const updateRes = await this.productModel.updateOne({
                    _id: product._id,
                    tenantId: new mongoose_2.Types.ObjectId(tenantId),
                    'variants._id': new mongoose_2.Types.ObjectId(item.variantId),
                    'variants.stockCount': { $gte: item.quantity },
                }, { $inc: { 'variants.$.stockCount': -item.quantity } });
                if (updateRes.matchedCount === 0 || updateRes.modifiedCount === 0) {
                    await this.rollbackStock(tenantId, deductedItems);
                    throw new common_1.BadRequestException(`"${product.title}" mahsulot varianti omborda yetarli emas yoki tugagan`);
                }
                deductedItems.push({
                    productId: product._id,
                    variantId: new mongoose_2.Types.ObjectId(item.variantId),
                    quantity: item.quantity,
                });
            }
            else {
                const updateRes = await this.productModel.updateOne({
                    _id: product._id,
                    tenantId: new mongoose_2.Types.ObjectId(tenantId),
                    stockCount: { $gte: item.quantity },
                }, { $inc: { stockCount: -item.quantity } });
                if (updateRes.matchedCount === 0 || updateRes.modifiedCount === 0) {
                    await this.rollbackStock(tenantId, deductedItems);
                    throw new common_1.BadRequestException(`"${product.title}" mahsuloti omborda yetarli emas yoki tugagan`);
                }
                deductedItems.push({
                    productId: product._id,
                    quantity: item.quantity,
                });
            }
            const activeProductPrice = (discountPrice && discountPrice > 0 ? discountPrice : basePrice);
            const productPrice = activeProductPrice * rate;
            const productCostPrice = costPrice * rate;
            const itemTotalPrice = productPrice * item.quantity;
            totalPrice += itemTotalPrice;
            orderItemsToSave.push({
                productId: new mongoose_2.Types.ObjectId(item.productId),
                variantId: item.variantId ? new mongoose_2.Types.ObjectId(item.variantId) : undefined,
                variantAttributes,
                quantity: item.quantity,
                price: productPrice,
                cost_price: productCostPrice,
                status: order_schema_1.OrderItemStatus.PENDING,
            });
            itemsDetailsForNotification.push({
                title: `${product.title}${variantTitle}`,
                quantity: item.quantity,
                price: productPrice,
            });
        }
        const counter = await this.counterModel.findOneAndUpdate({ _id: new mongoose_2.Types.ObjectId(tenantId) }, { $inc: { seq: 1 } }, { new: true, upsert: true }).exec();
        const orderId = counter.seq;
        const order = new this.orderModel({
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            clientId: new mongoose_2.Types.ObjectId(clientId),
            items: orderItemsToSave,
            totalPrice,
            orderId,
            status: order_schema_1.OrderStatus.NEW,
            address: createOrderDto.address,
            lat: createOrderDto.lat,
            lng: createOrderDto.lng,
            deliveryType: createOrderDto.deliveryType || order_schema_1.DeliveryType.DELIVERY,
            comment: createOrderDto.comment,
        });
        const savedOrder = await order.save();
        client.ordersCount += 1;
        client.totalSpent += totalPrice;
        if (createOrderDto.address) {
            client.address = createOrderDto.address;
        }
        if (createOrderDto.lat !== undefined) {
            client.lat = createOrderDto.lat;
        }
        if (createOrderDto.lng !== undefined) {
            client.lng = createOrderDto.lng;
        }
        await client.save();
        if (tenant.botToken && tenant.telegramGroupId) {
            const itemsDescription = itemsDetailsForNotification
                .map((item, index) => `${index + 1}. <b>${item.title}</b> x ${item.quantity} - $${item.price * item.quantity}`)
                .join('\n');
            let locationText = '';
            if (createOrderDto.address) {
                locationText += `<b>Manzil:</b> ${createOrderDto.address}\n`;
            }
            if (createOrderDto.lat && createOrderDto.lng) {
                locationText += `<b>Geolokatsiya:</b> <a href="https://www.google.com/maps?q=${createOrderDto.lat},${createOrderDto.lng}">Xaritada ko'rish 📍</a>\n`;
            }
            const deliveryTypeText = createOrderDto.deliveryType === order_schema_1.DeliveryType.PICKUP
                ? 'O\'zi olib ketish (Pickup) 🏃‍♂️'
                : 'Yetkazib berish (Delivery) 🚗';
            let commentText = '';
            if (createOrderDto.comment) {
                commentText = `<b>Mijoz izohi:</b> <i>${createOrderDto.comment}</i>\n`;
            }
            const notificationText = `🛍️ <b>Yangi Buyurtma!</b>\n` +
                `----------------------------------------\n` +
                `<b>Buyurtma ID:</b> #${orderId}\n` +
                `<b>Do'kon:</b> ${tenant.name}\n` +
                `<b>Mijoz:</b> ${client.fullName || 'Mijoz'} (${client.phone || 'Noma\'lum'})\n` +
                `<b>Yetkazib berish:</b> ${deliveryTypeText}\n` +
                locationText +
                commentText +
                `<b>Jami summa:</b> ${totalPrice.toLocaleString('ru-RU')} sum\n\n` +
                `<b>Mahsulotlar:</b>\n${itemsDescription}\n\n` +
                `<b>Holati:</b> 🟡 <b>${exports.OrderStatusLabelsUz[order_schema_1.OrderStatus.NEW].text}</b>`;
            try {
                await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, notificationText);
            }
            catch (err) {
                this.logger.error(`Failed to send new order notification to telegram group ${tenant.telegramGroupId}:`, err);
            }
        }
        return savedOrder;
    }
    async rollbackStock(tenantId, items) {
        for (const it of items) {
            if (it.variantId) {
                await this.productModel.updateOne({
                    _id: it.productId,
                    tenantId: new mongoose_2.Types.ObjectId(tenantId),
                    'variants._id': it.variantId,
                }, { $inc: { 'variants.$.stockCount': it.quantity } });
            }
            else {
                await this.productModel.updateOne({ _id: it.productId, tenantId: new mongoose_2.Types.ObjectId(tenantId) }, { $inc: { stockCount: it.quantity } });
            }
        }
    }
    async updateStatus(id, updateOrderStatusDto) {
        const updateData = { status: updateOrderStatusDto.status };
        if (updateOrderStatusDto.deliveryLink !== undefined) {
            updateData.deliveryLink = updateOrderStatusDto.deliveryLink;
        }
        const order = await this.orderModel.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: updateData }, { new: true }).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order with ID "${id}" not found`);
        }
        const tenant = await this.tenantModel.findById(order.tenantId).exec();
        if (tenant && tenant.botToken) {
            try {
                const populatedOrder = await this.orderModel.findById(order._id)
                    .populate('clientId')
                    .populate('items.productId')
                    .exec();
                if (populatedOrder) {
                    const client = populatedOrder.clientId;
                    const clientName = client ? (client.fullName || 'Mijoz') : 'Mijoz';
                    const clientPhone = client ? (client.phone || 'Noma\'lum') : 'Noma\'lum';
                    let itemsDescription = '';
                    if (Array.isArray(populatedOrder.items)) {
                        itemsDescription = populatedOrder.items
                            .map((item, index) => {
                            const product = item.productId;
                            const pTitle = product ? (product.title || 'Mahsulot') : 'Mahsulot';
                            const price = item.price || (product ? product.price : 0);
                            return `${index + 1}. ${pTitle} — ${item.quantity} x ${price?.toLocaleString('ru-RU')} sum = ${((price || 0) * item.quantity).toLocaleString('ru-RU')} sum`;
                        })
                            .join('\n');
                    }
                    const statusInfo = exports.OrderStatusLabelsUz[order.status] || { text: order.status, emoji: '🔄' };
                    if (tenant.telegramGroupId) {
                        let groupStatusText = `${statusInfo.emoji} <b>Buyurtma Holati Yangilandi!</b>\n` +
                            `----------------------------------------\n` +
                            `<b>Buyurtma ID:</b> #${populatedOrder.orderId || populatedOrder._id}\n` +
                            `<b>Yangi holat:</b> <b>${statusInfo.text}</b>\n` +
                            `<b>Mijoz:</b> ${clientName} (${clientPhone})\n` +
                            (populatedOrder.address ? `<b>Manzil:</b> ${populatedOrder.address}\n` : '') +
                            `<b>Jami summa:</b> ${populatedOrder.totalPrice?.toLocaleString('ru-RU')} sum\n\n` +
                            (itemsDescription ? `<b>Mahsulotlar:</b>\n${itemsDescription}\n` : '');
                        if (order.deliveryLink) {
                            groupStatusText += `\n<b>Kuryer/Kuzatish havolasi:</b> <a href="${order.deliveryLink}">Kuzatish (Track)</a>`;
                        }
                        await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, groupStatusText);
                    }
                    if (client && client.telegramId) {
                        let clientStatusText = `📦 <b>Buyurtmangiz holati yangilandi!</b>\n` +
                            `----------------------------------------\n` +
                            `<b>Buyurtma ID:</b> #${populatedOrder.orderId || populatedOrder._id}\n` +
                            `<b>Do'kon:</b> ${tenant.name}\n` +
                            `<b>Yangi holat:</b> ${statusInfo.emoji} <b>${statusInfo.text}</b>\n` +
                            (populatedOrder.address ? `<b>Manzil:</b> ${populatedOrder.address}\n` : '') +
                            `<b>Jami summa:</b> ${populatedOrder.totalPrice?.toLocaleString('ru-RU')} sum\n\n` +
                            (itemsDescription ? `<b>Mahsulotlar:</b>\n${itemsDescription}\n\n` : '') +
                            (order.deliveryLink ? `<b>Kuryer/Kuzatish:</b> <a href="${order.deliveryLink}">Buyurtmani kuzatish 📍</a>\n\n` : '') +
                            `<i>Xaridingiz uchun rahmat!</i>`;
                        await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, clientStatusText);
                    }
                }
            }
            catch (err) {
                this.logger.error(`Failed to send order status notification for tenant ${tenant._id}:`, err);
            }
        }
        return order;
    }
    async findOne(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.NotFoundException(`Order with ID "${id}" not found`);
        }
        const orders = await this.orderModel.aggregate([
            {
                $match: {
                    _id: new mongoose_2.Types.ObjectId(id),
                    isDeleted: { $ne: true },
                },
            },
            {
                $lookup: {
                    from: 'clients',
                    localField: 'clientId',
                    foreignField: '_id',
                    as: 'clientId',
                },
            },
            {
                $unwind: { path: '$clientId', preserveNullAndEmptyArrays: true },
            },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.productId',
                    foreignField: '_id',
                    as: 'productsData',
                    pipeline: [
                        {
                            $lookup: {
                                from: 'files',
                                localField: 'imageIds',
                                foreignField: '_id',
                                as: 'imageIds',
                                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
                            },
                        },
                    ],
                },
            },
        ]).exec();
        if (!orders || orders.length === 0) {
            throw new common_1.NotFoundException(`Order with ID "${id}" not found`);
        }
        const order = orders[0];
        if (order.items && order.productsData) {
            const prodMap = new Map(order.productsData.map((p) => [p._id.toString(), p]));
            order.items = order.items.map((item) => {
                const prod = prodMap.get(item.productId?.toString());
                return {
                    ...item,
                    productId: prod || item.productId,
                };
            });
            delete order.productsData;
        }
        return order;
    }
    async findAllByTenant(tenantId, status) {
        if (!mongoose_2.Types.ObjectId.isValid(tenantId)) {
            throw new common_1.BadRequestException('Invalid tenant ID');
        }
        const matchQuery = {
            tenantId: new mongoose_2.Types.ObjectId(tenantId),
            isDeleted: { $ne: true },
        };
        if (status) {
            matchQuery.status = status;
        }
        const orders = await this.orderModel.aggregate([
            { $match: matchQuery },
            { $sort: { createdAt: -1 } },
            {
                $lookup: {
                    from: 'clients',
                    localField: 'clientId',
                    foreignField: '_id',
                    as: 'clientId',
                },
            },
            {
                $unwind: { path: '$clientId', preserveNullAndEmptyArrays: true },
            },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.productId',
                    foreignField: '_id',
                    as: 'productsData',
                    pipeline: [
                        {
                            $lookup: {
                                from: 'files',
                                localField: 'imageIds',
                                foreignField: '_id',
                                as: 'imageIds',
                                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
                            },
                        },
                    ],
                },
            },
        ]).exec();
        return orders.map((order) => {
            if (order.items && order.productsData) {
                const prodMap = new Map(order.productsData.map((p) => [p._id.toString(), p]));
                order.items = order.items.map((item) => {
                    const prod = prodMap.get(item.productId?.toString());
                    return {
                        ...item,
                        productId: prod || item.productId,
                    };
                });
                delete order.productsData;
            }
            return order;
        });
    }
    async findAllByClient(clientId, filters) {
        if (!mongoose_2.Types.ObjectId.isValid(clientId)) {
            throw new common_1.BadRequestException('Invalid client ID');
        }
        const matchQuery = {
            clientId: new mongoose_2.Types.ObjectId(clientId),
            isDeleted: { $ne: true },
        };
        if (filters.tenantId) {
            if (!mongoose_2.Types.ObjectId.isValid(filters.tenantId)) {
                throw new common_1.BadRequestException('Invalid tenant ID');
            }
            matchQuery.tenantId = new mongoose_2.Types.ObjectId(filters.tenantId);
        }
        if (filters.status) {
            matchQuery.status = filters.status;
        }
        const orders = await this.orderModel.aggregate([
            { $match: matchQuery },
            { $sort: { createdAt: -1 } },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.productId',
                    foreignField: '_id',
                    as: 'productsData',
                    pipeline: [
                        {
                            $lookup: {
                                from: 'files',
                                localField: 'imageIds',
                                foreignField: '_id',
                                as: 'imageIds',
                                pipeline: [{ $project: { url: 1, name: 1, storedName: 1 } }],
                            },
                        },
                    ],
                },
            },
        ]).exec();
        return orders.map((order) => {
            if (order.items && order.productsData) {
                const prodMap = new Map(order.productsData.map((p) => [p._id.toString(), p]));
                order.items = order.items.map((item) => {
                    const prod = prodMap.get(item.productId?.toString());
                    return {
                        ...item,
                        productId: prod || item.productId,
                    };
                });
                delete order.productsData;
            }
            return order;
        });
    }
    async cancelOrder(orderId, clientId) {
        if (!mongoose_2.Types.ObjectId.isValid(orderId)) {
            throw new common_1.BadRequestException('Invalid order ID');
        }
        if (!mongoose_2.Types.ObjectId.isValid(clientId)) {
            throw new common_1.BadRequestException('Invalid client ID');
        }
        const order = await this.orderModel.findOne({
            _id: orderId,
            clientId: new mongoose_2.Types.ObjectId(clientId),
            isDeleted: { $ne: true }
        }).exec();
        if (!order) {
            throw new common_1.NotFoundException('Buyurtma topilmadi');
        }
        if (order.status !== order_schema_1.OrderStatus.NEW && order.status !== order_schema_1.OrderStatus.CONFIRMED) {
            throw new common_1.BadRequestException('Ushbu holatdagi buyurtmani bekor qilib bo\'lmaydi');
        }
        order.status = order_schema_1.OrderStatus.CANCELLED;
        const savedOrder = await order.save();
        const tenant = await this.tenantModel.findById(order.tenantId).exec();
        if (tenant && tenant.botToken) {
            const client = await this.clientModel.findById(clientId).exec();
            const clientName = client ? (client.fullName || 'Mijoz') : 'Mijoz';
            if (tenant.telegramGroupId) {
                const groupStatusText = `⚠️ <b>Buyurtma bekor qilindi (Mijoz tomonidan)</b>\n` +
                    `----------------------------------------\n` +
                    `<b>Buyurtma ID:</b> <code>#${order.orderId || order._id}</code>\n` +
                    `<b>Mijoz:</b> <code>${clientName}</code>\n` +
                    `<b>Holati:</b> ❌ <b>Bekor qilindi</b>\n` +
                    `<b>Jami summa:</b> ${order.totalPrice?.toLocaleString('ru-RU')} sum`;
                try {
                    await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, groupStatusText);
                }
                catch (err) {
                    this.logger.error(`Failed to send cancel order notification to group ${tenant.telegramGroupId}:`, err);
                }
            }
            if (client && client.telegramId) {
                const clientStatusText = `❌ <b>Buyurtmangiz bekor qilindi</b>\n` +
                    `----------------------------------------\n` +
                    `<b>Buyurtma ID:</b> #${order.orderId || order._id}\n` +
                    `<b>Do'kon:</b> ${tenant.name}\n` +
                    `<b>Holati:</b> ❌ <b>Bekor qilindi</b>\n` +
                    `<b>Jami summa:</b> ${order.totalPrice?.toLocaleString('ru-RU')} sum`;
                try {
                    await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, clientStatusText);
                }
                catch (err) {
                    this.logger.error(`Failed to send cancel notification to client ${client.telegramId}:`, err);
                }
            }
        }
        return this.orderModel.findById(savedOrder._id)
            .populate('items.productId')
            .populate({
            path: 'items.productId',
            populate: { path: 'imageIds', model: 'File' }
        })
            .exec();
    }
    async updateOrderItemStatus(orderId, productId, status) {
        if (!mongoose_2.Types.ObjectId.isValid(orderId)) {
            throw new common_1.BadRequestException('Invalid order ID');
        }
        if (!mongoose_2.Types.ObjectId.isValid(productId)) {
            throw new common_1.BadRequestException('Invalid product ID');
        }
        const order = await this.orderModel.findOne({ _id: orderId, isDeleted: { $ne: true } }).exec();
        if (!order) {
            throw new common_1.NotFoundException('Buyurtma topilmadi');
        }
        const itemIndex = order.items.findIndex(item => item.productId.toString() === productId);
        if (itemIndex === -1) {
            throw new common_1.BadRequestException('Ushbu mahsulot buyurtma tarkibida topilmadi');
        }
        const oldStatus = order.items[itemIndex].status;
        order.items[itemIndex].status = status;
        let newTotalPrice = 0;
        for (const item of order.items) {
            if (item.status !== order_schema_1.OrderItemStatus.CANCELLED) {
                newTotalPrice += (item.price || 0) * (item.quantity || 0);
            }
        }
        order.totalPrice = newTotalPrice;
        const allCancelled = order.items.every(item => item.status === order_schema_1.OrderItemStatus.CANCELLED);
        if (allCancelled) {
            order.status = order_schema_1.OrderStatus.CANCELLED;
        }
        const savedOrder = await order.save();
        const populatedOrder = await this.orderModel.findById(savedOrder._id)
            .populate('items.productId')
            .populate({
            path: 'items.productId',
            populate: { path: 'imageIds', model: 'File' }
        })
            .exec();
        if (oldStatus !== status) {
            const product = await this.productModel.findById(productId).exec();
            const productTitle = product ? product.title : 'Mahsulot';
            const tenant = await this.tenantModel.findById(order.tenantId).exec();
            if (tenant && tenant.botToken) {
                const client = await this.clientModel.findById(order.clientId).exec();
                if (client && client.telegramId) {
                    let statusTextUz = '';
                    if (status === order_schema_1.OrderItemStatus.CONFIRMED) {
                        statusTextUz = `✅ Tasdiqlandi (CONFIRMED)`;
                    }
                    else if (status === order_schema_1.OrderItemStatus.CANCELLED) {
                        statusTextUz = `❌ Bekor qilindi (CANCELLED)`;
                    }
                    else {
                        statusTextUz = `⏳ Kutilmoqda (PENDING)`;
                    }
                    let messageText = `⚠️ <b>Buyurtmangiz tarkibi yangilandi (Order Update)</b>\n` +
                        `----------------------------------------\n` +
                        `<b>Buyurtma ID:</b> <code>#${order.orderId}</code>\n` +
                        `<b>Mahsulot:</b> <i>${productTitle}</i>\n` +
                        `<b>Yangi holati:</b> ${statusTextUz}\n` +
                        `<b>Yangi umumiy summa:</b> <b>${order.totalPrice.toLocaleString('ru-RU')} sum</b>\n`;
                    if (order.status === order_schema_1.OrderStatus.CANCELLED) {
                        messageText += `\n❌ Barcha mahsulotlar bekor qilinganligi sababli buyurtma to'liq <b>Bekor qilindi (CANCELLED)</b>.`;
                    }
                    try {
                        await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, messageText);
                    }
                    catch (err) {
                    }
                }
            }
        }
        return populatedOrder;
    }
    async cancelOrderItem(orderId, productId, clientId) {
        if (!mongoose_2.Types.ObjectId.isValid(orderId)) {
            throw new common_1.BadRequestException('Invalid order ID');
        }
        if (!mongoose_2.Types.ObjectId.isValid(productId)) {
            throw new common_1.BadRequestException('Invalid product ID');
        }
        if (!mongoose_2.Types.ObjectId.isValid(clientId)) {
            throw new common_1.BadRequestException('Invalid client ID');
        }
        const order = await this.orderModel.findOne({
            _id: orderId,
            clientId: new mongoose_2.Types.ObjectId(clientId),
            isDeleted: { $ne: true }
        }).exec();
        if (!order) {
            throw new common_1.NotFoundException('Buyurtma topilmadi');
        }
        if (order.status !== order_schema_1.OrderStatus.NEW && order.status !== order_schema_1.OrderStatus.CONFIRMED) {
            throw new common_1.BadRequestException('Ushbu holatdagi buyurtma tovarlarini bekor qilib bo\'lmaydi');
        }
        const itemIndex = order.items.findIndex(item => item.productId.toString() === productId);
        if (itemIndex === -1) {
            throw new common_1.BadRequestException('Ushbu mahsulot buyurtma tarkibida topilmadi');
        }
        if (order.items[itemIndex].status === order_schema_1.OrderItemStatus.CANCELLED) {
            throw new common_1.BadRequestException('Ushbu mahsulot allaqachon bekor qilingan');
        }
        order.items[itemIndex].status = order_schema_1.OrderItemStatus.CANCELLED;
        let newTotalPrice = 0;
        for (const item of order.items) {
            if (item.status !== order_schema_1.OrderItemStatus.CANCELLED) {
                newTotalPrice += (item.price || 0) * (item.quantity || 0);
            }
        }
        order.totalPrice = newTotalPrice;
        const allCancelled = order.items.every(item => item.status === order_schema_1.OrderItemStatus.CANCELLED);
        if (allCancelled) {
            order.status = order_schema_1.OrderStatus.CANCELLED;
        }
        const savedOrder = await order.save();
        const tenant = await this.tenantModel.findById(order.tenantId).exec();
        if (tenant && tenant.botToken) {
            const client = await this.clientModel.findById(clientId).exec();
            const clientName = client ? (client.fullName || 'Mijoz') : 'Mijoz';
            const product = await this.productModel.findById(productId).exec();
            const productTitle = product ? (product.title || 'Mahsulot') : 'Mahsulot';
            if (tenant.telegramGroupId) {
                const groupStatusText = `⚠️ <b>Buyurtma tarkibi bekor qilindi (Mijoz tomonidan)</b>\n` +
                    `----------------------------------------\n` +
                    `<b>Buyurtma ID:</b> <code>#${order.orderId || order._id}</code>\n` +
                    `<b>Mijoz:</b> <code>${clientName}</code>\n` +
                    `<b>O'chirilgan tovar:</b> <code>${productTitle}</code>\n` +
                    `<b>Yangi umumiy summa:</b> <b>${order.totalPrice?.toLocaleString('ru-RU')} sum</b>`;
                try {
                    await this.telegramService.sendOrderNotification(tenant.botToken, tenant.telegramGroupId, groupStatusText);
                }
                catch (err) {
                    this.logger.error(`Failed to send cancel order item notification to group ${tenant.telegramGroupId}:`, err);
                }
            }
            if (client && client.telegramId) {
                const clientStatusText = `⚠️ <b>Buyurtmangizdagi tovar bekor qilindi</b>\n` +
                    `----------------------------------------\n` +
                    `<b>Buyurtma ID:</b> #${order.orderId || order._id}\n` +
                    `<b>Do'kon:</b> ${tenant.name}\n` +
                    `<b>O'chirilgan tovar:</b> ${productTitle}\n` +
                    `<b>Yangi umumiy summa:</b> <b>${order.totalPrice?.toLocaleString('ru-RU')} sum</b>`;
                try {
                    await this.telegramService.sendOrderNotification(tenant.botToken, client.telegramId, clientStatusText);
                }
                catch (err) {
                    this.logger.error(`Failed to send cancel item notification to client ${client.telegramId}:`, err);
                }
            }
        }
        return this.orderModel.findById(savedOrder._id)
            .populate('items.productId')
            .populate({
            path: 'items.productId',
            populate: { path: 'imageIds', model: 'File' }
        })
            .exec();
    }
    async createFromBasket(clientId, tenantId, dto) {
        const basket = await this.basketService.getOrCreateBasket(clientId, tenantId);
        if (!basket || basket.items.length === 0) {
            throw new common_1.BadRequestException('Savat bo\'sh. Bo\'sh savat bilan buyurtma berib bo\'lmaydi.');
        }
        const orderItems = basket.items.map(item => ({
            productId: item.productId._id ? item.productId._id.toString() : item.productId.toString(),
            variantId: item.variantId?.toString(),
            quantity: item.quantity,
        }));
        const createOrderDto = {
            tenantId,
            clientId,
            items: orderItems,
            address: dto.address,
            lat: dto.lat,
            lng: dto.lng,
            deliveryType: dto.deliveryType,
            comment: dto.comment,
        };
        const savedOrder = await this.create(createOrderDto);
        await this.basketService.clearBasket(clientId);
        return savedOrder;
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = OrderService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __param(3, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(4, (0, mongoose_1.InjectModel)(counter_schema_1.Counter.name)),
    __param(6, (0, common_1.Inject)((0, common_1.forwardRef)(() => tenant_service_1.TenantService))),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        telegram_service_1.TelegramService,
        tenant_service_1.TenantService,
        basket_service_1.BasketService])
], OrderService);
//# sourceMappingURL=order.service.js.map