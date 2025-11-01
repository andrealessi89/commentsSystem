import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const settingsSchema = z.object({
  name: z.string().min(2).optional(),
  siteUrl: z.string().url().optional().or(z.literal('')),
  magazordUrl: z.string().url().optional().or(z.literal('')),
  magazordUser: z.string().optional(),
  magazordPass: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        siteUrl: true,
        magazordUrl: true,
        magazordUser: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: user,
    });

  } catch (error) {
    console.error('Get settings error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar configurações' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();

    const validation = settingsSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const data = validation.data;

    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.siteUrl !== undefined) updateData.siteUrl = data.siteUrl || null;
    if (data.magazordUrl !== undefined) updateData.magazordUrl = data.magazordUrl || null;
    if (data.magazordUser !== undefined) updateData.magazordUser = data.magazordUser || null;
    if (data.magazordPass !== undefined) updateData.magazordPass = data.magazordPass || null;

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        name: true,
        email: true,
        siteUrl: true,
        magazordUrl: true,
        magazordUser: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Configurações atualizadas com sucesso',
      data: user,
    });

  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar configurações' },
      { status: 500 }
    );
  }
}
