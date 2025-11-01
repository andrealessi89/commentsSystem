'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, FolderTree, MessageSquare, Star } from 'lucide-react';

interface Stats {
  products: number;
  categories: number;
  comments: number;
  avgRating: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    products: 0,
    categories: 0,
    comments: 0,
    avgRating: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [productsRes, categoriesRes, commentsRes] = await Promise.all([
        fetch('/api/sync/products?limit=1'),
        fetch('/api/sync/categories'),
        fetch('/api/comments?limit=1000'),
      ]);

      const [productsData, categoriesData, commentsData] = await Promise.all([
        productsRes.json(),
        categoriesRes.json(),
        commentsRes.json(),
      ]);

      const avgRating = commentsData.data?.length > 0
        ? commentsData.data.reduce((sum: number, c: any) => sum + c.rating, 0) / commentsData.data.length
        : 0;

      setStats({
        products: productsData.pagination?.total || 0,
        categories: categoriesData.data?.length || 0,
        comments: commentsData.pagination?.total || 0,
        avgRating: Math.round(avgRating * 10) / 10,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total de Produtos',
      value: stats.products,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Total de Categorias',
      value: stats.categories,
      icon: FolderTree,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Total de Comentários',
      value: stats.comments,
      icon: MessageSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Avaliação Média',
      value: stats.avgRating.toFixed(1),
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Visão geral do seu sistema de comentários
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Primeiros Passos</CardTitle>
            <CardDescription>
              Configure seu sistema em 3 passos simples
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-blue-100 text-blue-600 font-semibold">
                  1
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium">Configure a Magazord</h4>
                <p className="text-sm text-gray-600">
                  Adicione suas credenciais da API Magazord em Configurações
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-green-100 text-green-600 font-semibold">
                  2
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium">Sincronize seus dados</h4>
                <p className="text-sm text-gray-600">
                  Importe produtos e categorias da sua loja
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-purple-100 text-purple-600 font-semibold">
                  3
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium">Crie comentários</h4>
                <p className="text-sm text-gray-600">
                  Adicione comentários para seus produtos ou categorias
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Como usar o Widget</CardTitle>
            <CardDescription>
              Adicione comentários ao seu site
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">1. Adicione o script</h4>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
{`<script src="http://seu-ip:4000/widget/embed.js"
  data-product-sku="SKU_DO_PRODUTO"
  data-container-id="comments-widget">
</script>`}
              </pre>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">2. Crie um container</h4>
              <pre className="bg-gray-100 p-3 rounded text-xs">
{`<div id="comments-widget"></div>`}
              </pre>
            </div>
            <p className="text-sm text-gray-600">
              Os comentários serão carregados automaticamente!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
