import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { CreateArticleImageDto } from "./dto/create-article-image.dto";
import { UpdateArticleImageDto } from "./dto/update-article-image.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { ArticleImage } from "./entities/article-image.entity";
import { Article } from "../article/entities/article.entity";
import { Repository } from "typeorm";

@Injectable()
export class ArticleImagesService {
  private readonly max_images: number = 10;
  constructor(
    @InjectRepository(ArticleImage) private articleImageRepository: Repository<ArticleImage>,
    @InjectRepository(Article) private articleRepository: Repository<Article>,
  ) {}
  async create(createArticleImageDto: CreateArticleImageDto, files: Express.Multer.File[]) {
    try {
      const foundArticle = await this.articleRepository.find({
      where: { id: createArticleImageDto.articleId },
    });

    if (!foundArticle) throw new NotFoundException(" article not found");

    let foundImages = await this.articleImageRepository.find({
      where: { article: { id: createArticleImageDto.articleId } },
    });

    if (foundImages.length + files.length > this.max_images) throw new BadRequestException("limit reached");

    let sortOrder: number = foundImages.length + 1;
    const result: ArticleImage[] = [];
    for (const file of files) {
      const createdImage = await this.articleImageRepository.create({
        url: `http://localhost:4001/uploads/${file.filename}`,
        sortOrder,
        article: { id: createArticleImageDto.articleId },
      });
      sortOrder++;
      result.push(await this.articleImageRepository.save(createdImage));
    }

    return result;
    } catch (error) {
      throw new InternalServerErrorException(error.message)
    }
  }

  findAll() {
    return `This action returns all articleImages`;
  }

  findOne(id: number) {
    return `This action returns a #${id} articleImage`;
  }

  update(id: number, updateArticleImageDto: UpdateArticleImageDto) {
    return `This action updates a #${id} articleImage`;
  }

  remove(id: number) {
    return `This action removes a #${id} articleImage`;
  }
}
