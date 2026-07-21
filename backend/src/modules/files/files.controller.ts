import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  NotFoundException,
  Res,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { Response } from 'express';
import { FilesService } from './files.service';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';
import * as path from 'path';

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Subir un archivo' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.filesService.uploadFile(file);
  }

  @Post('upload/multiple')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Subir múltiples archivos' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 10))
  uploadMultipleFiles(@UploadedFiles() files: Express.Multer.File[]) {
    return this.filesService.uploadMultipleFiles(files);
  }

  @Get(':filename')
  @ApiOperation({ summary: 'Obtener información de archivo' })
  getFileInfo(@Param('filename') filename: string) {
    return this.filesService.getFileInfo(filename);
  }

  @Get(':filename/download')
  @ApiOperation({ summary: 'Descargar archivo' })
  async downloadFile(
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    const filePath = this.filesService.getFilePath(filename);
    res.sendFile(filePath);
  }

  @Delete(':filename')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Eliminar archivo' })
  deleteFile(@Param('filename') filename: string) {
    return this.filesService.deleteFile(filename);
  }
}
