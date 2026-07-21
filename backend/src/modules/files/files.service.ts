import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private uploadDir: string;

  constructor(private configService: ConfigService) {
    this.uploadDir = this.configService.get('UPLOAD_DIR', './uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<{
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
  }> {
    if (!file) throw new BadRequestException('No se proporcionó archivo');

    const id = uuidv4();
    const ext = path.extname(file.originalname);
    const filename = `${id}${ext}`;
    const filePath = path.join(this.uploadDir, filename);

    fs.writeFileSync(filePath, file.buffer);

    return {
      id,
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${filename}`,
    };
  }

  async uploadMultipleFiles(files: Express.Multer.File[]): Promise<Array<{
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
  }>> {
    const results = [];
    for (const file of files) {
      results.push(await this.uploadFile(file));
    }
    return results;
  }

  async getFileInfo(filename: string): Promise<{
    exists: boolean;
    size: number;
    lastModified: Date;
  }> {
    const filePath = path.join(this.uploadDir, filename);
    if (!fs.existsSync(filePath)) {
      return { exists: false, size: 0, lastModified: new Date() };
    }
    const stats = fs.statSync(filePath);
    return {
      exists: true,
      size: stats.size,
      lastModified: stats.mtime,
    };
  }

  async deleteFile(filename: string): Promise<void> {
    const filePath = path.join(this.uploadDir, filename);
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('Archivo no encontrado');
    }
    fs.unlinkSync(filePath);
  }

  getFilePath(filename: string): string {
    return path.join(this.uploadDir, filename);
  }
}
