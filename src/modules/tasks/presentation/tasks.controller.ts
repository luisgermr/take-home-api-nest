import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateTask,
  DeleteTask,
  GetTask,
  ListTasks,
  UpdateTask,
} from '../application/task.use-cases.js';
import {
  CreateTaskDto,
  PaginationQueryDto,
  TaskPageDto,
  TaskResponseDto,
  UpdateTaskDto,
} from './task.dto.js';

@ApiTags('tasks')
@Controller({ path: 'tasks', version: '1' })
export class TasksController {
  constructor(
    private readonly createTask: CreateTask,
    private readonly listTasks: ListTasks,
    private readonly getTask: GetTask,
    private readonly updateTask: UpdateTask,
    private readonly deleteTask: DeleteTask,
  ) {}

  @Post()
  @ApiCreatedResponse({ type: TaskResponseDto })
  create(@Body() dto: CreateTaskDto): Promise<TaskResponseDto> {
    return this.createTask.execute(dto);
  }

  @Get()
  @ApiOkResponse({ type: TaskPageDto })
  async list(@Query() query: PaginationQueryDto): Promise<TaskPageDto> {
    const page = await this.listTasks.execute(query.limit, query.offset);
    return { ...page, limit: query.limit, offset: query.offset };
  }

  @Get(':id')
  @ApiOkResponse({ type: TaskResponseDto })
  @ApiNotFoundResponse()
  get(@Param('id', ParseUUIDPipe) id: string): Promise<TaskResponseDto> {
    return this.getTask.execute(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: TaskResponseDto })
  @ApiNotFoundResponse()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    return this.updateTask.execute(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.deleteTask.execute(id);
  }
}
