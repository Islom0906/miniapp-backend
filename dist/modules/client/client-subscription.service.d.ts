import { Model } from 'mongoose';
import { ClientSubscriptionDocument } from './schemas/client-subscription.schema';
import { UpdateSubscriptionDto } from './dto/subscribe.dto';
export declare class ClientSubscriptionService {
    private readonly subscriptionModel;
    constructor(subscriptionModel: Model<ClientSubscriptionDocument>);
    getSubscription(tenantId: string, clientId: string): Promise<ClientSubscriptionDocument>;
    updateSubscription(tenantId: string, clientId: string, dto: UpdateSubscriptionDto): Promise<ClientSubscriptionDocument>;
    deleteSubscription(tenantId: string, clientId: string): Promise<void>;
    getMatchingSubscriptions(tenantId: string, product: any): Promise<ClientSubscriptionDocument[]>;
}
