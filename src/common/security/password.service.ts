import { Injectable } from '@nestjs/common';
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

@Injectable()
export class PasswordService {
  private readonly keyLength = 64;

  public async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString('base64url');
    const derivedKey = (await scrypt(password, salt, this.keyLength)) as Buffer;

    return `scrypt:${salt}:${derivedKey.toString('base64url')}`;
  }

  public async verify(
    password: string,
    storedPassword: string,
  ): Promise<boolean> {
    if (!this.isHashed(storedPassword)) {
      return this.comparePlainText(password, storedPassword);
    }

    const [, salt, hash] = storedPassword.split(':');

    if (!salt || !hash) {
      return false;
    }

    const derivedKey = (await scrypt(password, salt, this.keyLength)) as Buffer;
    const storedKey = Buffer.from(hash, 'base64url');

    if (storedKey.length !== derivedKey.length) {
      return false;
    }

    return timingSafeEqual(storedKey, derivedKey);
  }

  public isHashed(password: string): boolean {
    return password.startsWith('scrypt:');
  }

  private comparePlainText(password: string, storedPassword: string): boolean {
    const passwordBuffer = Buffer.from(password);
    const storedPasswordBuffer = Buffer.from(storedPassword);

    if (passwordBuffer.length !== storedPasswordBuffer.length) {
      return false;
    }

    return timingSafeEqual(passwordBuffer, storedPasswordBuffer);
  }
}
