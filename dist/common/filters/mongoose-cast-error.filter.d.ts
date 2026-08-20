import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { Error } from 'mongoose';
export declare class MongooseCastErrorFilter implements ExceptionFilter {
    catch(exception: Error.CastError, host: ArgumentsHost): void;
}
