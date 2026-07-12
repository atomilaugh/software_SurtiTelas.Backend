import { NotFoundError } from '../../../../shared/domain/errors';
import type {
  CreateProductInput,
  ProductFilters,
  ProductRepository,
  UpdateProductInput,
} from '../../domain/repositories/ProductRepository';

export class CreateProduct {
  constructor(private readonly repo: ProductRepository) {}
  execute(input: CreateProductInput) {
    return this.repo.create(input);
  }
}

export class GetProducts {
  constructor(private readonly repo: ProductRepository) {}
  execute(filters?: ProductFilters) {
    return this.repo.list(filters);
  }
}

export class GetProductByRef {
  constructor(private readonly repo: ProductRepository) {}
  async execute(ref: string) {
    const product = await this.repo.getByRef(ref);
    if (!product) throw new NotFoundError('Producto no encontrado');
    return product;
  }
}

export class UpdateProduct {
  constructor(private readonly repo: ProductRepository) {}
  execute(ref: string, changes: UpdateProductInput) {
    return this.repo.update(ref, changes);
  }
}

export class DeleteProduct {
  constructor(private readonly repo: ProductRepository) {}
  execute(ref: string) {
    return this.repo.delete(ref);
  }
}

export class PublishProduct {
  constructor(private readonly repo: ProductRepository) {}
  async execute(ref: string) {
    const product = await this.repo.getByRef(ref);
    if (!product) throw new NotFoundError('Producto no encontrado');
    const published = product.publish();
    return this.repo.update(ref, { publicado: published.publicado, estado: published.estado });
  }
}

export class UnpublishProduct {
  constructor(private readonly repo: ProductRepository) {}
  async execute(ref: string) {
    const product = await this.repo.getByRef(ref);
    if (!product) throw new NotFoundError('Producto no encontrado');
    const unpublished = product.unpublish();
    return this.repo.update(ref, { publicado: unpublished.publicado, estado: unpublished.estado });
  }
}
