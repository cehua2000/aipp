import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ModelsService } from './models.service';
import {
  CreateModelDto,
  UpdateModelDto,
  ModelQueryDto,
} from './dto/models.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('模型管理')
@Controller('models')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ModelsController {
  constructor(private modelsService: ModelsService) {}

  @Get()
  @ApiOperation({ summary: '获取模型列表' })
  findAll(@Query() query: ModelQueryDto) {
    return this.modelsService.findAll(query);
  }

  @Get('providers')
  @ApiOperation({ summary: '获取模型供应商列表' })
  getProviders() {
    return this.modelsService.getProviders();
  }

  @Get('active')
  @ApiOperation({ summary: '获取可用模型列表' })
  getActiveModels() {
    return this.modelsService.getActiveModels();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取模型详情' })
  findOne(@Param('id') id: string) {
    return this.modelsService.findOne(id);
  }

  @Get(':id/health')
  @ApiOperation({ summary: '检查模型健康状态' })
  checkHealth(@Param('id') id: string) {
    return this.modelsService.checkHealth(id);
  }

  @Post()
  @ApiOperation({ summary: '创建模型' })
  create(@Body() dto: CreateModelDto) {
    return this.modelsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新模型' })
  update(@Param('id') id: string, @Body() dto: UpdateModelDto) {
    return this.modelsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模型' })
  remove(@Param('id') id: string) {
    return this.modelsService.remove(id);
  }
}
