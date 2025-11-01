import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { MagazordAPI } from '@/lib/magazord';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Get user's Magazord settings
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        magazordUrl: true,
        magazordUser: true,
        magazordPass: true,
      },
    });

    if (!user?.magazordUrl || !user?.magazordUser || !user?.magazordPass) {
      return NextResponse.json(
        { error: 'Configurações da Magazord não encontradas. Por favor, configure-as em Configurações.' },
        { status: 400 }
      );
    }

    // Initialize Magazord API
    const magazord = new MagazordAPI(
      user.magazordUrl,
      user.magazordUser,
      user.magazordPass
    );

    // Test connection first
    const isConnected = await magazord.testConnection();
    if (!isConnected) {
      return NextResponse.json(
        { error: 'Falha ao conectar com a API da Magazord. Verifique suas credenciais.' },
        { status: 400 }
      );
    }

    // Fetch all products
    const products = await magazord.getAllProducts();

    // Delete existing products for this user
    await prisma.product.deleteMany({
      where: { userId: session.user.id },
    });

    // Insert new products
    const createPromises = products.map(product =>
      prisma.product.create({
        data: {
          id: product.id,
          codigo: product.codigo,
          nome: product.nome,
          modelo: product.modelo,
          acompanha: product.acompanha,
          palavraChave: product.palavraChave,
          tipo: product.tipo,
          marca: product.marca,
          ativo: product.ativo,
          categorias: product.categorias,
          userId: session.user.id,
        },
      })
    );

    await Promise.all(createPromises);

    return NextResponse.json({
      success: true,
      message: `${products.length} produtos sincronizados com sucesso`,
      count: products.length,
    });

  } catch (error: any) {
    console.error('Sync products error:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao sincronizar produtos' },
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
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where = {
      userId: session.user.id,
      ...(search && {
        OR: [
          { nome: { contains: search, mode: 'insensitive' as const } },
          { codigo: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { nome: 'asc' },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produtos' },
      { status: 500 }
    );
  }
}
