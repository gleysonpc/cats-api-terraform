import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import awsLambdaFastify from '@fastify/aws-lambda';
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
  Context,
  Handler,
} from 'aws-lambda';

type LambdaHandler = Handler<APIGatewayProxyEventV2, APIGatewayProxyResultV2>;

/** @fastify/aws-lambda uses inject (no TCP); `decorateRequest: false` trims per-request decoration. */
function buildProxy(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();
  return awsLambdaFastify<APIGatewayProxyEventV2, APIGatewayProxyResultV2>(
    fastify,
    { decorateRequest: false },
  );
}

type ProxyFn = ReturnType<typeof buildProxy>;

let proxy: ProxyFn | undefined;

async function bootstrap(): Promise<ProxyFn> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
  );
  app.setGlobalPrefix('api');
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return buildProxy(app);
}

export const handler: LambdaHandler = async (
  event: APIGatewayProxyEventV2,
  context: Context,
) => {
  if (proxy === undefined) {
    proxy = await bootstrap();
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return proxy(event, context);
};
