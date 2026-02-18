import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import { ConversationQueryDto, UpdateConversationDto } from './dto/conversations.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('会话管理')
@Controller('conversations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ConversationsController {
  constructor(private conversationsService: ConversationsService) {}

  @Get()
  @ApiOperation({ summary: '获取会话列表' })
  findAll(
    @CurrentUser('id') userId: string,
    @Query() query: ConversationQueryDto,
  ) {
    return this.conversationsService.findAll(userId, query);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取会话统计' })
  getStats(@CurrentUser('id') userId: string) {
    return this.conversationsService.getStats(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取会话详情' })
  findOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.conversationsService.findOne(id, userId);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新会话' })
  update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateConversationDto,
  ) {
    return this.conversationsService.update(id, userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除会话' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.conversationsService.remove(id, userId);
  }
}
