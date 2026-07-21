declare module '@nestjs/bull' {
  export { DynamicModule } from '@nestjs/common';
  export const BullModule: {
    forRoot(config: any): DynamicModule;
    forRootAsync(options: any): DynamicModule;
    registerQueue(...options: any[]): DynamicModule;
    registerQueueAsync(...options: any[]): DynamicModule;
  };
  export const InjectQueue: (name?: string) => ParameterDecorator;
  export const Process: (jobName?: string) => MethodDecorator;
  export const Processor: (queueName: string) => ClassDecorator;
}

declare module 'rxjs' {
  export { Observable } from 'rxjs/internal/Observable';
  export { Subject } from 'rxjs/internal/Subject';
}

declare module 'rxjs/operators' {
  export function map<T, R>(project: (value: T, index: number) => R): (source: any) => any;
  export function tap<T>(next?: (value: T) => void): (source: any) => any;
  export function switchMap<T, R>(project: (value: T, index: number) => any): (source: any) => any;
  export function catchError<T>(selector: (error: any, caught: any) => any): (source: any) => any;
  export function first(): (source: any) => any;
  export function last(): (source: any) => any;
  export function filter<T>(predicate: (value: T, index: number) => boolean): (source: any) => any;
  export function mergeMap<T, R>(project: (value: T, index: number) => any): (source: any) => any;
  export function takeUntil<T>(notifier: any): (source: any) => any;
}
