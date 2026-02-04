import { Injectable } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { Express } from 'express';

@Injectable()
export class S3Service {
  private client: S3Client;

  private BUCKET = 'notes';

  constructor() {
    this.client = new S3Client({
      region: 'us-east-1',
      endpoint: 'http://localhost:4566',
      forcePathStyle: true,
      credentials: {
        accessKeyId: 'test',
        secretAccessKey: 'test',
      },
    });
  }

  async uploadFile(
    id: string,
    file: Express.Multer.File,
  ): Promise<string | undefined> {
    if (!file || !('buffer' in file)) {
      return undefined;
    }
    const command = new PutObjectCommand({
      Bucket: this.BUCKET,
      Key: id,
      Body: file.buffer,
      ContentType: file.mimetype,
      Metadata: {
        originalname: file.originalname,
      },
    });

    await this.client.send(command);

    return id;
  }

  async removeFile(id: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.BUCKET,
      Key: id,
    });

    await this.client.send(command);
  }

  async getFile(id: string): Promise<{
    buffer: Buffer;
    mimetype?: string;
    originalname?: string;
  } | null> {
    // Implementar se necessário
    const command = new GetObjectCommand({
      Bucket: this.BUCKET,
      Key: id,
    });
    const result = await this.client.send(command);

    if (result.Body) {
      const chunks: Buffer[] = [];
      for await (const chunk of result.Body as AsyncIterable<
        Buffer | Uint8Array
      >) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      return {
        buffer: Buffer.concat(chunks) as Express.Multer.File['buffer'],
        mimetype: result.ContentType,
        originalname: result.Metadata?.originalname,
      };
    }

    return null;
  }
}
