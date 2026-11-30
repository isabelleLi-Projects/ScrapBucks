import { Module, Post } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostController } from "./controller/post.controller";
import { RecyclingLocationsController } from './controller/calRecycle.controller';
import { RecyclingLocationsService } from './services/recyclingLocation.service';
import { AuthController } from './controller/auth.controller';
import { AuthService } from './services/auth.service';
import { PostExpirationService } from './services/post-expiration.service';
import { UserController } from './controller/users.controller';
import { PickupRequestsController } from './controller/pickup-request.controller';
@Module({
  imports: [],
  controllers: [AppController, PostController, RecyclingLocationsController, AuthController, UserController, PickupRequestsController],
  providers: [AppService, RecyclingLocationsService, AuthService, PostExpirationService],
})
export class AppModule {}