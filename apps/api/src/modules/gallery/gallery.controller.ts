import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiBearerAuth,
  ApiQuery,
  ApiResponse,
} from "@nestjs/swagger";
import { JwtGuard } from "../auth/jwt.guard";
import { SubscriptionGuard } from "../payment/subscription.guard";
import { GalleryService } from "./gallery.service";

@ApiTags("Gallery")
@ApiBearerAuth()
@UseGuards(JwtGuard, SubscriptionGuard)
@Controller("gallery")
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Post("upload")
  @ApiOperation({ summary: "Upload new media file to user's gallery vault" })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: "File uploaded successfully" })
  @ApiResponse({ status: 400, description: "Unsupported file format or size limits exceeded" })
  @ApiResponse({ status: 409, description: "Duplicate media already exists" })
  @UseInterceptors(FileInterceptor("file"))
  async upload(
    @UploadedFile() file: any,
    @Req() req: any
  ) {
    const userId = req.user.id;
    return this.galleryService.uploadFile(userId, file);
  }

  @Get()
  @ApiOperation({ summary: "Retrieve paginated media files from gallery" })
  @ApiQuery({ name: "page", required: false, example: 1 })
  @ApiQuery({ name: "limit", required: false, example: 10 })
  @ApiQuery({ name: "search", required: false })
  @ApiQuery({ name: "type", required: false, enum: ["image", "video"] })
  @ApiQuery({ name: "status", required: false, enum: ["ACTIVE", "PROCESSING", "FAILED"] })
  async findAll(
    @Query("page") page = 1,
    @Query("limit") limit = 10,
    @Query("search") search?: string,
    @Query("type") type?: string,
    @Query("status") status?: string,
    @Req() req?: any
  ) {
    const userId = req.user.id;
    return this.galleryService.findAll(userId, {
      page: Number(page),
      limit: Number(limit),
      search,
      type,
      status,
    });
  }

  @Get("usage")
  @ApiOperation({ summary: "Get current and remaining storage quota bytes" })
  async getUsage(@Req() req: any) {
    const userId = req.user.id;
    return this.galleryService.getUsage(userId);
  }

  @Get("selectable")
  @ApiOperation({ summary: "Get selectable items whitelisted for step scheduling wizard" })
  @ApiQuery({ name: "type", required: false, enum: ["image", "video"] })
  async getSelectable(
    @Query("type") type?: "image" | "video",
    @Req() req?: any
  ) {
    const userId = req.user.id;
    return this.galleryService.getSelectable(userId, type);
  }

  @Get(":id")
  @ApiOperation({ summary: "Retrieve individual media item file details" })
  async findOne(@Param("id") id: string, @Req() req: any) {
    const userId = req.user.id;
    return this.galleryService.findOne(userId, id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Soft delete media item from gallery" })
  async remove(@Param("id") id: string, @Req() req: any) {
    const userId = req.user.id;
    return this.galleryService.softDelete(userId, id);
  }
}
