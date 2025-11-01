import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const commentId = params.id;

    // Check if comment belongs to user
    const existingComment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        userId: session.user.id,
      },
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: 'Comentário não encontrado' },
        { status: 404 }
      );
    }

    // Update comment
    const comment = await prisma.comment.update({
      where: { id: commentId },
      data: {
        authorName: body.authorName,
        text: body.text,
        rating: body.rating,
        city: body.city,
        state: body.state,
        photo: body.photo,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Comentário atualizado com sucesso',
      data: comment,
    });

  } catch (error) {
    console.error('Update comment error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar comentário' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const commentId = params.id;

    // Check if comment belongs to user
    const existingComment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        userId: session.user.id,
      },
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: 'Comentário não encontrado' },
        { status: 404 }
      );
    }

    // Delete comment
    await prisma.comment.delete({
      where: { id: commentId },
    });

    return NextResponse.json({
      success: true,
      message: 'Comentário excluído com sucesso',
    });

  } catch (error) {
    console.error('Delete comment error:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir comentário' },
      { status: 500 }
    );
  }
}
