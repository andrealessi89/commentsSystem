import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const commentSchema = z.object({
  authorName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  text: z.string().min(10, 'Comentário deve ter pelo menos 10 caracteres'),
  rating: z.number().min(1).max(5),
  city: z.string().optional(),
  state: z.string().optional(),
  photo: z.string().optional(),
  productId: z.number().optional(),
  categoryId: z.number().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Validate input
    const validation = commentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Must have either productId or categoryId, not both
    if ((!data.productId && !data.categoryId) || (data.productId && data.categoryId)) {
      return NextResponse.json(
        { error: 'Deve ser associado a um produto OU uma categoria' },
        { status: 400 }
      );
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        authorName: data.authorName,
        text: data.text,
        rating: data.rating,
        city: data.city,
        state: data.state,
        photo: data.photo,
        productId: data.productId,
        categoryId: data.categoryId,
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Comentário criado com sucesso',
      data: comment,
    }, { status: 201 });

  } catch (error: any) {
    console.error('Create comment error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar comentário' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get('productId');
    const categoryId = searchParams.get('categoryId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = {
      userId: session.user.id,
    };

    if (productId) {
      where.productId = parseInt(productId);
    } else if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: { nome: true, codigo: true },
          },
          category: {
            select: { nome: true },
          },
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('Get comments error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar comentários' },
      { status: 500 }
    );
  }
}
