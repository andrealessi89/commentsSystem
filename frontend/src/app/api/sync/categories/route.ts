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

    // Fetch all categories
    const categories = await magazord.getAllCategories();

    // Delete existing categories for this user
    await prisma.category.deleteMany({
      where: { userId: session.user.id },
    });

    // Insert new categories
    const createPromises = categories.map(category =>
      prisma.category.create({
        data: {
          id: category.id,
          nome: category.nome,
          pai: category.pai,
          userId: session.user.id,
        },
      })
    );

    await Promise.all(createPromises);

    return NextResponse.json({
      success: true,
      message: `${categories.length} categorias sincronizadas com sucesso`,
      count: categories.length,
    });

  } catch (error: any) {
    console.error('Sync categories error:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao sincronizar categorias' },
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

    const where = {
      userId: session.user.id,
      ...(search && {
        nome: { contains: search, mode: 'insensitive' as const },
      }),
    };

    const categories = await prisma.category.findMany({
      where,
      orderBy: { nome: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: categories,
    });

  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar categorias' },
      { status: 500 }
    );
  }
}
