import 'reflect-metadata';
import { Controller, Get, Module, Query } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { validName } from 'zen-garden-banner/profile.mjs';
@Controller() class C { @Get('health') h(){return 'ok';} @Get('api/garden') g(@Query('u') u:string){return {ok:validName(u)};} }
@Module({imports:[ThrottlerModule.forRoot([{ttl:60000,limit:60}])],controllers:[C],providers:[{provide:APP_GUARD,useClass:ThrottlerGuard}]}) class M {}
const app=await NestFactory.create(M,new FastifyAdapter(),{logger:['error']}); await app.listen(4825,'127.0.0.1'); console.log('up',Math.round(performance.now()),'ms');
