import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { getCache, setCache } from '../lib/redis';

const router = Router();

// Middleware to validate domain
function validateDomain(req: Request, res: Response, next: Function) {
  const referer = req.get('referer') || req.get('origin');

  if (!referer) {
    // Allow requests without referer for testing
    if (process.env.NODE_ENV === 'development') {
      return next();
    }
    return res.status(403).json({ error: 'Invalid request source' });
  }

  next();
}

interface CommentResponse {
  id: string;
  authorName: string;
  text: string;
  rating: number;
  city: string | null;
  state: string | null;
  photo: string | null;
  createdAt: string;
}

// GET /api/comments/:productId
// Returns comments for a product (specific comments + category comments)
router.get('/:productId', validateDomain, async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const productIdNum = parseInt(productId);

    if (isNaN(productIdNum)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    // Check cache first
    const cacheKey = `comments:product:${productId}`;
    const cached = await getCache<CommentResponse[]>(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true,
      });
    }

    // Find product to get its categories
    const product = await prisma.product.findFirst({
      where: { id: productIdNum },
      select: { categorias: true, userId: true },
    });

    if (!product) {
      return res.json({
        success: true,
        data: [],
      });
    }

    // Get specific product comments
    const productComments = await prisma.comment.findMany({
      where: {
        productId: productIdNum,
        userId: product.userId,
      },
      select: {
        id: true,
        authorName: true,
        text: true,
        rating: true,
        city: true,
        state: true,
        photo: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // If there are specific comments, return only those (priority)
    if (productComments.length > 0) {
      const response = productComments.map(c => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
      }));

      await setCache(cacheKey, response);

      return res.json({
        success: true,
        data: response,
        source: 'product',
      });
    }

    // Otherwise, get category comments
    const categoryComments = await prisma.comment.findMany({
      where: {
        categoryId: {
          in: product.categorias,
        },
        userId: product.userId,
      },
      select: {
        id: true,
        authorName: true,
        text: true,
        rating: true,
        city: true,
        state: true,
        photo: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const response = categoryComments.map(c => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    }));

    await setCache(cacheKey, response);

    return res.json({
      success: true,
      data: response,
      source: 'category',
    });

  } catch (error) {
    console.error('Error fetching comments:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/comments/sku/:sku
// Returns comments by product SKU/codigo
router.get('/sku/:sku', validateDomain, async (req: Request, res: Response) => {
  try {
    const { sku } = req.params;

    // Check cache first
    const cacheKey = `comments:sku:${sku}`;
    const cached = await getCache<CommentResponse[]>(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true,
      });
    }

    // Find product by SKU
    const product = await prisma.product.findFirst({
      where: { codigo: sku },
      select: { id: true, categorias: true, userId: true },
    });

    if (!product) {
      return res.json({
        success: true,
        data: [],
      });
    }

    // Get specific product comments
    const productComments = await prisma.comment.findMany({
      where: {
        productId: product.id,
        userId: product.userId,
      },
      select: {
        id: true,
        authorName: true,
        text: true,
        rating: true,
        city: true,
        state: true,
        photo: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // If there are specific comments, return only those (priority)
    if (productComments.length > 0) {
      const response = productComments.map(c => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
      }));

      await setCache(cacheKey, response);

      return res.json({
        success: true,
        data: response,
        source: 'product',
      });
    }

    // Otherwise, get category comments
    const categoryComments = await prisma.comment.findMany({
      where: {
        categoryId: {
          in: product.categorias,
        },
        userId: product.userId,
      },
      select: {
        id: true,
        authorName: true,
        text: true,
        rating: true,
        city: true,
        state: true,
        photo: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const response = categoryComments.map(c => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    }));

    await setCache(cacheKey, response);

    return res.json({
      success: true,
      data: response,
      source: 'category',
    });

  } catch (error) {
    console.error('Error fetching comments by SKU:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
