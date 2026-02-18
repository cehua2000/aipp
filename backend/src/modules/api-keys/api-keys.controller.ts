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
import { ApiKeysService } from './api-keys.service';
import {
  CreateApiKeyDto,
  UpdateApiKeyDto,
  ApiKeyQueryDto,
} from './dto/api-keys.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('API密钥管理')
@Controller('api-keys')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ApiKeysController {
  constructor(private apiKeysService: ApiKeysService) {}

  @Get()
  @ApiOperation({ summary: '获取API密钥列表' })
  findAll(
    @CurrentUser('id') userId: string,
    @Query() query: ApiKeyQueryDto,
  ) {
    return this.apiKeysService.findAll(userId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取API密钥详情' })
  findOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.apiKeysService.findOne(id, userId);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: '获取API密钥使用统计' })
  getStats(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.apiKeysService.getUsageStats(id, userId);
  }

  @Post()
  @ApiOperation({ summary: '创建API密钥' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateApiKeyDto) {
    return this.apiKeysService.create(userId, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新API密钥' })
  update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateApiKeyDto,
  ) {
    return this.apiKeysService.update(id, userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除API密钥' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.apiKeysService.remove(id, userId);
  }
}
