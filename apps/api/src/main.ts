import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module.js'
import { configureApp } from './configure-app.js'

const app = configureApp(await NestFactory.create(AppModule))

const document = new DocumentBuilder()
  .setTitle('Crate API')
  .setDescription('A record collection: list, add, change, delete and restore.')
  .build()
SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, document))

app.enableShutdownHooks()
await app.listen(process.env.PORT ?? 4000)
