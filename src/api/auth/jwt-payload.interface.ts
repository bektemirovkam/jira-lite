export type JwtTokenType = 'access' | 'refresh';

export interface JwtPayload {
  readonly sub: string;
  readonly login: string;
  readonly type: JwtTokenType;
}
