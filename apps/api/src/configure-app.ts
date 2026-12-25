import { type INestApplication, UnprocessableEntityException, ValidationPipe } from '@nestjs/common'

/** Settings shared by the running app and its tests. */
export function configureApp<T extends INestApplication>(app: T): T {
  app.setGlobalPrefix('api')
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      // One plain message per field, which the form shows beside that field.
      exceptionFactory: (problems) =>
        new UnprocessableEntityException({
          message: 'Some fields need attention.',
          errors: Object.fromEntries(
            problems.map((p) => [
              p.property,
              Object.values(p.constraints ?? {})[0] ?? 'Not valid.',
            ]),
          ),
        }),
    }),
  )
  return app
}
