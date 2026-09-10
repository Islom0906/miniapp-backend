import { ClientSubscriptionService } from './client-subscription.service';
import { UpdateSubscriptionDto } from './dto/subscribe.dto';
import { ClientDocument } from './schemas/client.schema';
export declare class ClientSubscriptionController {
    private readonly subscriptionService;
    constructor(subscriptionService: ClientSubscriptionService);
    getSubscription(client: ClientDocument): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client-subscription.schema").ClientSubscription, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client-subscription.schema").ClientSubscription & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateSubscription(client: ClientDocument, dto: UpdateSubscriptionDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client-subscription.schema").ClientSubscription, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client-subscription.schema").ClientSubscription & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    deleteSubscription(client: ClientDocument): Promise<void>;
}
