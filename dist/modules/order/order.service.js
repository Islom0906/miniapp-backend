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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("./schemas/order.schema");
const product_schema_1 = require("../product/schemas/product.schema");
const tenant_schema_1 = require("../tenant/schemas/tenant.schema");
const client_schema_1 = require("../client/schemas/client.schema");
const counter_schema_1 = require("./schemas/counter.schema");
const telegram_service_1 = require("../telegram/telegram.service");
let OrderService = class OrderService {
    constructor(orderModel, productModel, tenantModel, clientModel, counterModel, telegramService) {
        this.orderModel = orderModel;
        this.productModel = productModel;
        this.tenantModel = tenantModel;
        this.clientModel = clientModel;
        this.counterModel = counterModel;
        this.telegramService = telegramService;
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
        let totalPrice = 0;
        const orderItemsToSave = [];
        const itemsDetailsForNotification = [];
        for (const item of items) {
            const product = await this.productModel.findById(item.productId).exec();
            if (!product) {
                throw new common_1.NotFoundException(`Product with ID "${item.productId}" not found`);
            }
            if (product.tenantId.toString() !== tenantId) {
                throw new common_1.BadRequestException(`Product ${product._id} does not belong to tenant ${tenantId}`);
            }
            const itemTotalPrice = product.price * item.quantity;
            totalPrice += itemTotalPrice;
            orderItemsToSave.push({
                productId: new mongoose_2.Types.ObjectId(item.productId),
                quantity: item.quantity,
                price: product.price,
            });
            itemsDetailsForNotification.push({
                title: product.title,
                quantity: item.quantity,
                price: product.price,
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
        });
        const savedOrder = await order.save();
        client.ordersCount += 1;
        client.totalSpent += totalPrice;
        await client.save();
        if (tenant.ownerChatId && tenant.botToken) {
            const itemsDescription = itemsDetailsForNotification
                .map((item, index) => `${index + 1}. <b>${item.title}</b> x ${item.quantity} - $${item.price * item.quantity}`)
                .join('\n');
            const notificationText = `🛍️ <b>Yangi Buyurtma! (New Order!)</b>\n` +
                `----------------------------------------\n` +
                `<b>Buyurtma ID:</b> #${orderId} (<code>${savedOrder._id}</code>)\n` +
                `<b>Do'kon:</b> ${tenant.name}\n` +
                `<b>Mijoz:</b> ${client.fullName || 'Mijoz'} (${client.phone || 'Noma\'lum'})\n` +
                `<b>Jami summa:</b> $${totalPrice}\n\n` +
                `<b>Mahsulotlar:</b>\n${itemsDescription}\n\n` +
                `<b>Holati:</b> ${order_schema_1.OrderStatus.NEW}`;
            await this.telegramService.sendOrderNotification(tenant.botToken, tenant.ownerChatId, notificationText);
        }
        return savedOrder;
    }
    async updateStatus(id, updateOrderStatusDto) {
        const order = await this.orderModel.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: { status: updateOrderStatusDto.status } }, { new: true }).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order with ID "${id}" not found`);
        }
        const tenant = await this.tenantModel.findById(order.tenantId).exec();
        if (tenant && tenant.ownerChatId && tenant.botToken) {
            const statusText = `🔔 <b>Buyurtma Holati O'zgardi (Order Status Updated)</b>\n` +
                `----------------------------------------\n` +
                `<b>Buyurtma ID:</b> <code>${order._id}</code>\n` +
                `<b>Yangi holat:</b> <b>${order.status}</b>`;
            await this.telegramService.sendOrderNotification(tenant.botToken, tenant.ownerChatId, statusText);
        }
        return order;
    }
    async findOne(id) {
        const order = await this.orderModel.findOne({ _id: id, isDeleted: { $ne: true } })
            .populate('clientId')
            .populate('items.productId')
            .populate({
            path: 'items.productId',
            populate: { path: 'imageIds', model: 'File' }
        })
            .exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order with ID "${id}" not found`);
        }
        return order;
    }
    async findAllByTenant(tenantId) {
        return this.orderModel.find({ tenantId: new mongoose_2.Types.ObjectId(tenantId), isDeleted: { $ne: true } })
            .populate('clientId')
            .populate('items.productId')
            .populate({
            path: 'items.productId',
            populate: { path: 'imageIds', model: 'File' }
        })
            .exec();
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(tenant_schema_1.Tenant.name)),
    __param(3, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(4, (0, mongoose_1.InjectModel)(counter_schema_1.Counter.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        telegram_service_1.TelegramService])
], OrderService);
//# sourceMappingURL=order.service.js.map